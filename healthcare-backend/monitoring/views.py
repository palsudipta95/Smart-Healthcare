from datetime import timedelta

from django.db import connection, transaction
from django.db.models import Avg, Case, IntegerField, Max, Min, When
from django.db.models.functions import TruncDay, TruncHour
from django.http import Http404
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .alerts import evaluate_vital, reevaluate_all
from .auth import DeviceKeyAuthentication, IsAdminOrReadOnly, IsDevice
from .models import DEVICE_ONLINE_WINDOW, Alert, Device, Patient, Threshold, User, Vital
from .serializers import (
    AlertSerializer,
    DeviceAssignSerializer,
    DeviceCreateSerializer,
    DeviceSerializer,
    LoginSerializer,
    PatientSerializer,
    ThresholdSerializer,
    UserSerializer,
    VitalIngestSerializer,
    VitalSerializer,
)


def open_unacknowledged_alerts():
    return Alert.objects.filter(resolved_at__isnull=True, acknowledged=False)


# ---- health -----------------------------------------------------------------

class HealthView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(responses={200: dict})
    def get(self, request):
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        return Response({"status": "ok"})


# ---- auth -------------------------------------------------------------------

class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(request=LoginSerializer, responses={200: dict})
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(email__iexact=serializer.validated_data["email"]).first()
        if not (user and user.is_active
                and user.check_password(serializer.validated_data["password"])):
            return Response({"detail": "Invalid email or password."},
                            status=status.HTTP_401_UNAUTHORIZED)
        refresh = RefreshToken.for_user(user)
        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": UserSerializer(user).data,
        })


class MeView(APIView):
    @extend_schema(responses=UserSerializer)
    def get(self, request):
        return Response(UserSerializer(request.user).data)


# ---- patients ---------------------------------------------------------------

class PatientListCreateView(generics.ListCreateAPIView):
    queryset = Patient.objects.order_by("id")
    serializer_class = PatientSerializer


class PatientDetailView(generics.RetrieveAPIView):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer


# ---- vitals -----------------------------------------------------------------

METRICS = ["heart_rate", "spo2", "systolic", "diastolic", "temperature"]
RANGES = {
    "24h": (timedelta(hours=24), TruncHour),
    "7d": (timedelta(days=7), TruncDay),
    "30d": (timedelta(days=30), TruncDay),
}


class VitalIngestView(APIView):
    authentication_classes = [DeviceKeyAuthentication]
    permission_classes = [IsDevice]

    @extend_schema(request=VitalIngestSerializer, responses={201: VitalSerializer})
    @transaction.atomic
    def post(self, request):
        device = request.auth
        if device.patient is None:
            return Response({"detail": "Device is not assigned to a patient."},
                            status=status.HTTP_400_BAD_REQUEST)
        serializer = VitalIngestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = dict(serializer.validated_data)
        battery = data.pop("battery", None)

        vital = Vital.objects.create(patient=device.patient, device=device, **data)
        device.last_sync = timezone.now()
        if battery is not None:
            device.battery = battery
        device.save(update_fields=["last_sync", "battery"])
        evaluate_vital(vital)
        return Response(VitalSerializer(vital).data, status=status.HTTP_201_CREATED)


class PatientVitalsView(APIView):
    @extend_schema(
        parameters=[OpenApiParameter("range", enum=list(RANGES), default="24h")],
        responses={200: dict},
    )
    def get(self, request, pk):
        patient = get_object_or_404(Patient, pk=pk)
        key = request.query_params.get("range", "24h")
        if key not in RANGES:
            return Response({"detail": "range must be 24h, 7d or 30d."},
                            status=status.HTTP_400_BAD_REQUEST)
        window, trunc = RANGES[key]
        vitals = patient.vitals.filter(timestamp__gte=timezone.now() - window)

        rows = (
            vitals.annotate(bucket=trunc("timestamp"))
            .values("bucket")
            .order_by("bucket")
            .annotate(**{f"avg_{m}": Avg(m) for m in METRICS})
        )
        points = [
            {"timestamp": r["bucket"], **{m: round(r[f"avg_{m}"], 1) for m in METRICS}}
            for r in rows
        ]

        agg = vitals.aggregate(**{
            f"{m}_{name}": fn(m) for m in METRICS for name, fn in (("avg", Avg), ("min", Min),
                                                                    ("max", Max))
        })
        stats = {
            m: {
                "avg": round(agg[f"{m}_avg"], 1) if agg[f"{m}_avg"] is not None else None,
                "min": agg[f"{m}_min"],
                "max": agg[f"{m}_max"],
            }
            for m in METRICS
        }
        return Response({"points": points, "stats": stats})


class PatientLatestVitalView(APIView):
    @extend_schema(responses=VitalSerializer)
    def get(self, request, pk):
        patient = get_object_or_404(Patient, pk=pk)
        vital = patient.latest_vital()
        if vital is None:
            raise Http404("No vitals yet.")
        return Response(VitalSerializer(vital).data)


# ---- alerts -----------------------------------------------------------------

class AlertListView(generics.ListAPIView):
    serializer_class = AlertSerializer

    @extend_schema(parameters=[
        OpenApiParameter("severity", enum=["warning", "critical"]),
        OpenApiParameter("acknowledged", type=bool, description="Default false."),
    ])
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)

    def get_queryset(self):
        params = self.request.query_params
        acknowledged = params.get("acknowledged", "").lower() == "true"
        qs = Alert.objects.filter(resolved_at__isnull=True, acknowledged=acknowledged)
        if params.get("severity"):
            qs = qs.filter(severity=params["severity"])
        rank = Case(
            When(severity=Alert.Severity.CRITICAL, then=0), default=1, output_field=IntegerField()
        )
        return qs.alias(rank=rank).order_by("rank", "-created_at", "-id")


class AlertAcknowledgeView(APIView):
    @extend_schema(request=None, responses=AlertSerializer)
    def patch(self, request, pk):
        alert = get_object_or_404(Alert, pk=pk)
        if not alert.acknowledged:
            alert.acknowledged = True
            alert.acknowledged_by = request.user
            alert.acknowledged_at = timezone.now()
            alert.save(update_fields=["acknowledged", "acknowledged_by", "acknowledged_at"])
        return Response(AlertSerializer(alert).data)


class AlertSummaryView(APIView):
    @extend_schema(responses={200: dict})
    def get(self, request):
        open_ = open_unacknowledged_alerts()
        return Response({
            "unacknowledged": open_.count(),
            "critical": open_.filter(severity=Alert.Severity.CRITICAL).count(),
        })


# ---- thresholds -------------------------------------------------------------

class ThresholdView(generics.GenericAPIView):
    serializer_class = ThresholdSerializer

    def get(self, request):
        return Response(self.get_serializer(Threshold.get()).data)

    def put(self, request):
        serializer = self.get_serializer(Threshold.get(), data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        reevaluate_all()
        return Response(serializer.data)


class ThresholdResetView(APIView):
    @extend_schema(request=None, responses=ThresholdSerializer)
    def post(self, request):
        threshold = Threshold.get()
        threshold.reset()
        reevaluate_all()
        return Response(ThresholdSerializer(threshold).data)


# ---- devices ----------------------------------------------------------------

class DeviceListCreateView(APIView):
    permission_classes = [IsAdminOrReadOnly]

    @extend_schema(responses=DeviceSerializer(many=True))
    def get(self, request):
        return Response(DeviceSerializer(Device.objects.order_by("id"), many=True).data)

    @extend_schema(request=DeviceCreateSerializer, responses={201: dict})
    def post(self, request):
        serializer = DeviceCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        device = Device.objects.create(name=serializer.validated_data["name"])
        data = DeviceSerializer(device).data
        data["api_key"] = device.api_key  # shown once, only here
        return Response(data, status=status.HTTP_201_CREATED)


class DeviceAssignView(APIView):
    @extend_schema(request=DeviceAssignSerializer, responses=DeviceSerializer)
    def post(self, request, pk):
        device = get_object_or_404(Device, pk=pk)
        serializer = DeviceAssignSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        patient = get_object_or_404(Patient, pk=serializer.validated_data["patient_id"])
        if Device.objects.filter(patient=patient).exclude(pk=device.pk).exists():
            return Response({"detail": "Patient already has a device."},
                            status=status.HTTP_400_BAD_REQUEST)
        device.patient = patient
        device.save(update_fields=["patient"])
        return Response(DeviceSerializer(device).data)


class DeviceUnassignView(APIView):
    @extend_schema(request=None, responses=DeviceSerializer)
    def post(self, request, pk):
        device = get_object_or_404(Device, pk=pk)
        device.patient = None
        device.save(update_fields=["patient"])
        return Response(DeviceSerializer(device).data)


# ---- dashboard --------------------------------------------------------------

class DashboardSummaryView(APIView):
    @extend_schema(responses={200: dict})
    def get(self, request):
        open_ = open_unacknowledged_alerts()
        online_since = timezone.now() - DEVICE_ONLINE_WINDOW
        return Response({
            "total_patients": Patient.objects.count(),
            "critical_alerts": open_.filter(severity=Alert.Severity.CRITICAL).count(),
            "unacknowledged_alerts": open_.count(),
            "devices_online": Device.objects.filter(last_sync__gte=online_since).count(),
            "devices_total": Device.objects.count(),
        })

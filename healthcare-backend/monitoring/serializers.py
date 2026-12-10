from drf_spectacular.utils import extend_schema_field
from rest_framework import serializers

from .models import Alert, Device, Patient, Threshold, User, Vital


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()


class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["name", "email", "role"]

    def get_name(self, user) -> str:
        return user.get_full_name() or user.username


class VitalSerializer(serializers.ModelSerializer):
    patient_id = serializers.CharField(read_only=True)

    class Meta:
        model = Vital
        fields = ["patient_id", "timestamp", "heart_rate", "spo2", "systolic", "diastolic",
                  "temperature"]


class VitalIngestSerializer(serializers.Serializer):
    heart_rate = serializers.IntegerField(min_value=0, max_value=300)
    spo2 = serializers.FloatField(min_value=0, max_value=100)
    systolic = serializers.IntegerField(min_value=0, max_value=300)
    diastolic = serializers.IntegerField(min_value=0, max_value=200)
    temperature = serializers.FloatField(min_value=25, max_value=45)
    battery = serializers.IntegerField(min_value=0, max_value=100, required=False)
    timestamp = serializers.DateTimeField(required=False)


class PatientSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    status = serializers.CharField(read_only=True)
    vital = serializers.SerializerMethodField()

    class Meta:
        model = Patient
        fields = ["id", "name", "age", "gender", "condition", "status", "vital"]

    @extend_schema_field(VitalSerializer(allow_null=True))
    def get_vital(self, patient):
        vital = patient.latest_vital()
        return VitalSerializer(vital).data if vital else None


class AlertSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    patient_id = serializers.CharField(read_only=True)

    class Meta:
        model = Alert
        fields = ["id", "patient_id", "type", "severity", "message", "created_at", "acknowledged"]


class ThresholdSerializer(serializers.ModelSerializer):
    class Meta:
        model = Threshold
        fields = ["heart_rate_min", "heart_rate_max", "spo2_min", "systolic_max",
                  "temperature_max"]
        extra_kwargs = {f: {"required": True} for f in fields}  # PUT needs all five

    def validate(self, data):
        if data["heart_rate_min"] >= data["heart_rate_max"]:
            raise serializers.ValidationError("heartRateMin must be lower than heartRateMax.")
        return data


class DeviceSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    patient_id = serializers.CharField(read_only=True)
    status = serializers.CharField(read_only=True)

    class Meta:
        model = Device
        fields = ["id", "name", "patient_id", "status", "battery", "last_sync"]

    def to_representation(self, device):
        data = super().to_representation(device)
        if data["patient_id"] is None:  # contract: patientId is optional
            del data["patient_id"]
        return data


class DeviceCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=120)


class DeviceAssignSerializer(serializers.Serializer):
    patient_id = serializers.IntegerField()

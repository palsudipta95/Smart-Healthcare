import secrets
from datetime import timedelta

from django.contrib.auth.models import AbstractUser
from django.core.validators import MaxValueValidator
from django.db import models
from django.db.models import Q
from django.utils import timezone

DEVICE_ONLINE_WINDOW = timedelta(minutes=5)

THRESHOLD_DEFAULTS = {
    "heart_rate_min": 50,
    "heart_rate_max": 100,
    "spo2_min": 94,
    "systolic_max": 140,
    "temperature_max": 37.5,
}


def generate_api_key():
    return secrets.token_urlsafe(32)


class User(AbstractUser):
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, default="doctor")


class Patient(models.Model):
    class Gender(models.TextChoices):
        MALE = "male"
        FEMALE = "female"
        OTHER = "other"

    name = models.CharField(max_length=120)
    age = models.PositiveSmallIntegerField(validators=[MaxValueValidator(120)])
    gender = models.CharField(max_length=10, choices=Gender.choices)
    condition = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)

    def latest_vital(self):
        return self.vitals.order_by("-timestamp").first()

    @property
    def status(self):
        severities = set(
            self.alerts.filter(resolved_at__isnull=True).values_list("severity", flat=True)
        )
        if Alert.Severity.CRITICAL in severities:
            return "critical"
        if Alert.Severity.WARNING in severities:
            return "warning"
        return "normal"


class Device(models.Model):
    name = models.CharField(max_length=120)
    patient = models.OneToOneField(
        Patient, null=True, blank=True, on_delete=models.SET_NULL, related_name="device"
    )
    api_key = models.CharField(max_length=64, unique=True, default=generate_api_key)
    battery = models.PositiveSmallIntegerField(default=100, validators=[MaxValueValidator(100)])
    last_sync = models.DateTimeField(null=True, blank=True)

    @property
    def status(self):
        if self.last_sync and timezone.now() - self.last_sync <= DEVICE_ONLINE_WINDOW:
            return "connected"
        return "disconnected"


class Vital(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="vitals")
    device = models.ForeignKey(
        Device, null=True, blank=True, on_delete=models.SET_NULL, related_name="vitals"
    )
    timestamp = models.DateTimeField(default=timezone.now)
    heart_rate = models.PositiveSmallIntegerField()
    spo2 = models.FloatField()
    systolic = models.PositiveSmallIntegerField()
    diastolic = models.PositiveSmallIntegerField()
    temperature = models.FloatField()

    class Meta:
        indexes = [models.Index(fields=["patient", "timestamp"])]


class Alert(models.Model):
    class Type(models.TextChoices):
        HEART_RATE = "heartRate"
        SPO2 = "spo2"
        BLOOD_PRESSURE = "bloodPressure"
        TEMPERATURE = "temperature"

    class Severity(models.TextChoices):
        WARNING = "warning"
        CRITICAL = "critical"

    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="alerts")
    type = models.CharField(max_length=20, choices=Type.choices)
    severity = models.CharField(max_length=10, choices=Severity.choices)
    message = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    acknowledged = models.BooleanField(default=False)
    acknowledged_by = models.ForeignKey(
        User, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )
    acknowledged_at = models.DateTimeField(null=True, blank=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["patient", "type"],
                condition=Q(resolved_at__isnull=True),
                name="one_open_alert_per_patient_type",
            )
        ]


class Threshold(models.Model):
    """Single global row (pk=1). Per-patient thresholds come later."""

    heart_rate_min = models.PositiveSmallIntegerField(default=THRESHOLD_DEFAULTS["heart_rate_min"])
    heart_rate_max = models.PositiveSmallIntegerField(default=THRESHOLD_DEFAULTS["heart_rate_max"])
    spo2_min = models.PositiveSmallIntegerField(default=THRESHOLD_DEFAULTS["spo2_min"])
    systolic_max = models.PositiveSmallIntegerField(default=THRESHOLD_DEFAULTS["systolic_max"])
    temperature_max = models.FloatField(default=THRESHOLD_DEFAULTS["temperature_max"])

    @classmethod
    def get(cls):
        return cls.objects.get_or_create(pk=1)[0]

    def reset(self):
        for field, value in THRESHOLD_DEFAULTS.items():
            setattr(self, field, value)
        self.save()

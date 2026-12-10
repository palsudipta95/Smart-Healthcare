from django.db import transaction
from django.utils import timezone

from .models import Alert, Patient, Threshold

WARNING = Alert.Severity.WARNING
CRITICAL = Alert.Severity.CRITICAL
RANK = {WARNING: 1, CRITICAL: 2}


def _breaches(vital, t):
    """Map alert type -> (severity, text) for every rule the vital breaks."""
    found = {}

    hr = vital.heart_rate
    if hr > t.heart_rate_max + 20:
        found[Alert.Type.HEART_RATE] = (CRITICAL, f"Heart rate very high ({hr} bpm)")
    elif hr > t.heart_rate_max:
        found[Alert.Type.HEART_RATE] = (WARNING, f"Heart rate high ({hr} bpm)")
    elif hr < t.heart_rate_min:
        found[Alert.Type.HEART_RATE] = (WARNING, f"Heart rate low ({hr} bpm)")

    spo2 = vital.spo2
    if spo2 < t.spo2_min - 5:
        found[Alert.Type.SPO2] = (CRITICAL, f"SpO₂ critically low ({spo2:g}%)")
    elif spo2 < t.spo2_min:
        found[Alert.Type.SPO2] = (WARNING, f"SpO₂ low ({spo2:g}%)")

    bp = f"{vital.systolic}/{vital.diastolic}"
    if vital.systolic > t.systolic_max + 30:
        found[Alert.Type.BLOOD_PRESSURE] = (CRITICAL, f"Blood pressure very high ({bp})")
    elif vital.systolic > t.systolic_max:
        found[Alert.Type.BLOOD_PRESSURE] = (WARNING, f"Blood pressure high ({bp})")

    temp = vital.temperature
    if temp > t.temperature_max + 1:
        found[Alert.Type.TEMPERATURE] = (CRITICAL, f"High fever ({temp:.1f}°C)")
    elif temp > t.temperature_max:
        found[Alert.Type.TEMPERATURE] = (WARNING, f"Temperature high ({temp:.1f}°C)")

    return found


@transaction.atomic
def evaluate_vital(vital):
    """Open, escalate or resolve the patient's alerts for one vital.

    One open alert per (patient, type). Old back-filled readings are ignored
    so they cannot flip alerts set by a newer reading.
    """
    patient = vital.patient
    if patient.vitals.filter(timestamp__gt=vital.timestamp).exists():
        return

    breaches = _breaches(vital, Threshold.get())
    open_alerts = {a.type: a for a in patient.alerts.filter(resolved_at__isnull=True)}
    now = timezone.now()

    for alert_type in Alert.Type.values:
        alert = open_alerts.get(alert_type)
        breach = breaches.get(alert_type)

        if breach is None:
            if alert:
                alert.resolved_at = now
                alert.save(update_fields=["resolved_at"])
            continue

        severity, text = breach
        message = f"{patient.name}: {text}"
        if alert is None:
            Alert.objects.create(
                patient=patient, type=alert_type, severity=severity, message=message
            )
        elif alert.severity != severity:
            if RANK[severity] > RANK[alert.severity]:
                alert.acknowledged = False
                alert.acknowledged_by = None
                alert.acknowledged_at = None
            alert.severity = severity
            alert.message = message
            alert.save()


def reevaluate_all():
    """Re-run the rules on every patient's latest vital (after threshold changes)."""
    for patient in Patient.objects.all():
        vital = patient.latest_vital()
        if vital:
            evaluate_vital(vital)

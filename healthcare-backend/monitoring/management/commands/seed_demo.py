import os

from django.core.management.base import BaseCommand

from monitoring.models import Device, Patient, User

PATIENTS = [
    ("Kamal Hossain", 58, "male", "Hypertension"),
    ("Nusrat Jahan", 34, "female", "Asthma"),
    ("Rahim Uddin", 71, "male", "Heart failure"),
    ("Ayesha Siddika", 45, "female", "Type 2 diabetes"),
]


class Command(BaseCommand):
    help = "Create a demo doctor, patients and devices. Safe to run twice."

    def handle(self, *args, **options):
        email = os.environ.get("DEMO_DOCTOR_EMAIL", "doctor@example.com")
        password = os.environ.get("DEMO_DOCTOR_PASSWORD", "doctor123")
        if not User.objects.filter(email=email).exists():
            User.objects.create_user(
                username=email, email=email, password=password,
                first_name="Demo", last_name="Doctor",
            )
        for i, (name, age, gender, condition) in enumerate(PATIENTS, start=1):
            patient, _ = Patient.objects.get_or_create(
                name=name, defaults={"age": age, "gender": gender, "condition": condition}
            )
            Device.objects.get_or_create(name=f"Wearable {i}", defaults={"patient": patient})
        Device.objects.get_or_create(name="Spare wearable")
        self.stdout.write(f"Demo data ready. Login: {email} / {password}")

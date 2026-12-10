from datetime import timedelta

from django.utils import timezone
from rest_framework.test import APIClient, APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Alert, Device, Patient, Threshold, User, Vital

NORMAL = {"heartRate": 75, "spo2": 98, "systolic": 120, "diastolic": 80, "temperature": 36.8}


class Base(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="doc", email="doc@example.com", password="pw12345!", first_name="Dina"
        )
        self.client.force_authenticate(self.user)
        self.patient = Patient.objects.create(
            name="Kamal Hossain", age=58, gender="male", condition="Hypertension"
        )
        self.device = Device.objects.create(name="W1", patient=self.patient)

    def send(self, device=None, **overrides):
        """Post a vital the way a wearable does (device key, no user login)."""
        device = device or self.device
        return APIClient().post(
            "/api/vitals/", {**NORMAL, **overrides}, format="json",
            HTTP_X_DEVICE_KEY=device.api_key,
        )


class AuthTests(Base):
    def test_login_ok_and_bad_password(self):
        anon = APIClient()
        ok = anon.post("/api/auth/login/", {"email": "doc@example.com", "password": "pw12345!"},
                       format="json")
        self.assertEqual(ok.status_code, 200)
        self.assertEqual(ok.data["user"], {"name": "Dina", "email": "doc@example.com",
                                           "role": "doctor"})
        bad = anon.post("/api/auth/login/", {"email": "doc@example.com", "password": "nope"},
                        format="json")
        self.assertEqual(bad.status_code, 401)

    def test_token_works_and_refreshes(self):
        anon = APIClient()
        tokens = anon.post("/api/auth/login/", {"email": "doc@example.com",
                                                "password": "pw12345!"}, format="json").data
        anon.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")
        self.assertEqual(anon.get("/api/patients/").status_code, 200)
        refreshed = APIClient().post("/api/auth/refresh/", {"refresh": tokens["refresh"]},
                                     format="json")
        self.assertIn("access", refreshed.data)

    def test_endpoints_need_token(self):
        self.assertEqual(APIClient().get("/api/patients/").status_code, 401)

    def test_health_is_public(self):
        self.assertEqual(APIClient().get("/api/health/").status_code, 200)


class PatientTests(Base):
    def test_create_validates(self):
        body = {"name": "Ayesha", "age": 45, "gender": "female", "condition": "Diabetes"}
        self.assertEqual(self.client.post("/api/patients/", {**body, "age": 121},
                                          format="json").status_code, 400)
        self.assertEqual(self.client.post("/api/patients/", {**body, "name": ""},
                                          format="json").status_code, 400)
        self.assertEqual(self.client.post("/api/patients/", {**body, "condition": ""},
                                          format="json").status_code, 400)
        created = self.client.post("/api/patients/", body, format="json")
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.data["status"], "normal")
        self.assertIsInstance(created.data["id"], str)

    def test_detail_has_status_latest_vital_and_camel_case(self):
        self.send(heartRate=110)
        data = self.client.get(f"/api/patients/{self.patient.id}/").json()
        self.assertEqual(data["status"], "warning")
        self.assertEqual(data["vital"]["heartRate"], 110)
        self.assertEqual(data["vital"]["patientId"], str(self.patient.id))

    def test_detail_404(self):
        self.assertEqual(self.client.get("/api/patients/999/").status_code, 404)


class IngestAndAlertTests(Base):
    def test_device_key_required(self):
        self.assertEqual(APIClient().post("/api/vitals/", NORMAL, format="json").status_code, 401)
        self.assertEqual(APIClient().post("/api/vitals/", NORMAL, format="json",
                                          HTTP_X_DEVICE_KEY="wrong").status_code, 401)
        # A logged-in doctor (JWT) is not a device.
        doctor = APIClient()
        token = RefreshToken.for_user(self.user).access_token
        doctor.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        self.assertEqual(doctor.post("/api/vitals/", NORMAL, format="json").status_code, 401)

    def test_unassigned_device_rejected(self):
        spare = Device.objects.create(name="Spare")
        self.assertEqual(self.send(spare).status_code, 400)

    def test_ingest_updates_device_and_opens_alert(self):
        self.assertEqual(self.device.status, "disconnected")
        resp = self.send(heartRate=110, battery=64)
        self.assertEqual(resp.status_code, 201)
        self.device.refresh_from_db()
        self.assertEqual((self.device.battery, self.device.status), (64, "connected"))
        alert = Alert.objects.get()
        self.assertEqual((alert.type, alert.severity), ("heartRate", "warning"))
        self.assertEqual(alert.message, "Kamal Hossain: Heart rate high (110 bpm)")

    def test_one_open_alert_escalates_then_resolves(self):
        self.send(heartRate=110)
        self.send(heartRate=112)
        self.assertEqual(Alert.objects.count(), 1)

        alert = Alert.objects.get()
        alert.acknowledged = True
        alert.save()
        self.send(heartRate=128)  # > 100 + 20 -> critical, needs attention again
        alert.refresh_from_db()
        self.assertEqual((Alert.objects.count(), alert.severity, alert.acknowledged),
                         (1, "critical", False))

        self.send(heartRate=75)
        alert.refresh_from_db()
        self.assertIsNotNone(alert.resolved_at)
        self.assertEqual(self.patient.status, "normal")

        self.send(heartRate=110)  # breach again after resolve -> new alert
        self.assertEqual(Alert.objects.count(), 2)

    def test_each_rule(self):
        self.send(spo2=88, systolic=175, temperature=38.6)
        found = {a.type: a.severity for a in Alert.objects.all()}
        self.assertEqual(found, {"spo2": "critical", "bloodPressure": "critical",
                                 "temperature": "critical"})
        self.send(heartRate=45, spo2=92, systolic=150, temperature=38.0)
        found = {a.type: a.severity for a in Alert.objects.filter(resolved_at__isnull=True)}
        self.assertEqual(found, {"heartRate": "warning", "spo2": "warning",
                                 "bloodPressure": "warning", "temperature": "warning"})

    def test_old_backfilled_vital_does_not_change_alerts(self):
        self.send(heartRate=75)
        old = (timezone.now() - timedelta(hours=1)).isoformat()
        self.send(heartRate=140, timestamp=old)
        self.assertEqual(Alert.objects.count(), 0)

    def test_list_order_ack_and_summary(self):
        self.send(heartRate=110)                                   # warning
        other = Patient.objects.create(name="Rahim", age=71, gender="male", condition="HF")
        dev2 = Device.objects.create(name="W2", patient=other)
        self.send(dev2, spo2=80, systolic=150)                     # critical + warning, newer

        listed = self.client.get("/api/alerts/").json()
        self.assertEqual([a["severity"] for a in listed], ["critical", "warning", "warning"])
        self.assertEqual(self.client.get("/api/alerts/?severity=warning").json().__len__(), 2)
        self.assertEqual(self.client.get("/api/alerts/summary/").json(),
                         {"unacknowledged": 3, "critical": 1})

        acked = self.client.patch(f"/api/alerts/{listed[0]['id']}/acknowledge/")
        self.assertTrue(acked.data["acknowledged"])
        self.assertEqual(len(self.client.get("/api/alerts/").json()), 2)
        self.assertEqual(len(self.client.get("/api/alerts/?acknowledged=true").json()), 1)
        self.assertEqual(self.client.get("/api/alerts/summary/").json(),
                         {"unacknowledged": 2, "critical": 0})

    def test_latest_vital(self):
        url = f"/api/patients/{self.patient.id}/vitals/latest/"
        self.assertEqual(self.client.get(url).status_code, 404)
        self.send(heartRate=90)
        self.assertEqual(self.client.get(url).json()["heartRate"], 90)


class AnalyticsTests(Base):
    def add(self, when, hr):
        Vital.objects.create(patient=self.patient, timestamp=when, heart_rate=hr, spo2=97,
                             systolic=120, diastolic=80, temperature=36.8)

    def test_24h_hourly_points_and_stats(self):
        base = timezone.now().replace(minute=0, second=0, microsecond=0) - timedelta(hours=2)
        self.add(base + timedelta(minutes=10), 60)
        self.add(base + timedelta(minutes=20), 81)
        self.add(base + timedelta(hours=1, minutes=5), 100)
        self.add(timezone.now() - timedelta(days=2), 200)  # outside 24h

        data = self.client.get(f"/api/patients/{self.patient.id}/vitals/?range=24h").json()
        self.assertEqual([p["heartRate"] for p in data["points"]], [70.5, 100.0])
        self.assertEqual(data["stats"]["heartRate"], {"avg": 80.3, "min": 60, "max": 100})
        self.assertEqual(set(data["points"][0]),
                         {"timestamp", "heartRate", "spo2", "systolic", "diastolic",
                          "temperature"})

    def test_7d_daily_points(self):
        day = (timezone.now() - timedelta(days=3)).replace(hour=6, minute=0, second=0,
                                                           microsecond=0)
        self.add(day, 70)
        self.add(day + timedelta(hours=2), 90)
        data = self.client.get(f"/api/patients/{self.patient.id}/vitals/?range=7d").json()
        self.assertEqual([p["heartRate"] for p in data["points"]], [80.0])

    def test_empty_range_and_bad_range(self):
        url = f"/api/patients/{self.patient.id}/vitals/"
        self.assertEqual(self.client.get(url).json()["points"], [])
        self.assertEqual(self.client.get(url).json()["stats"]["spo2"],
                         {"avg": None, "min": None, "max": None})
        self.assertEqual(self.client.get(url + "?range=1y").status_code, 400)


class ThresholdTests(Base):
    def test_get_defaults_update_reset(self):
        self.assertEqual(self.client.get("/api/thresholds/").json(), {
            "heartRateMin": 50, "heartRateMax": 100, "spo2Min": 94, "systolicMax": 140,
            "temperatureMax": 37.5})

    def test_change_reevaluates_latest_vitals(self):
        self.send(heartRate=105)
        self.assertEqual(Alert.objects.filter(resolved_at__isnull=True).count(), 1)

        new = {"heartRateMin": 50, "heartRateMax": 110, "spo2Min": 94, "systolicMax": 140,
               "temperatureMax": 37.5}
        self.assertEqual(self.client.put("/api/thresholds/", new, format="json").status_code, 200)
        self.assertEqual(Alert.objects.filter(resolved_at__isnull=True).count(), 0)

        self.assertEqual(self.client.post("/api/thresholds/reset/").status_code, 200)
        self.assertEqual(Threshold.get().heart_rate_max, 100)
        self.assertEqual(Alert.objects.filter(resolved_at__isnull=True).count(), 1)

    def test_validation(self):
        bad = {"heartRateMin": 120, "heartRateMax": 100, "spo2Min": 94, "systolicMax": 140,
               "temperatureMax": 37.5}
        self.assertEqual(self.client.put("/api/thresholds/", bad, format="json").status_code, 400)
        self.assertEqual(self.client.put("/api/thresholds/", {"heartRateMin": 50},
                                         format="json").status_code, 400)


class DeviceTests(Base):
    def test_assign_conflict_and_unassign(self):
        spare = Device.objects.create(name="Spare")
        url = f"/api/devices/{spare.id}/assign/"
        body = {"patientId": str(self.patient.id)}
        self.assertEqual(self.client.post(url, body, format="json").status_code, 400)

        self.assertEqual(self.client.post(f"/api/devices/{self.device.id}/unassign/").status_code,
                         200)
        done = self.client.post(url, body, format="json")
        self.assertEqual(done.status_code, 200)
        self.assertEqual(done.json()["patientId"], str(self.patient.id))

    def test_list_hides_key_and_omits_missing_patient(self):
        Device.objects.create(name="Spare")
        data = self.client.get("/api/devices/").json()
        self.assertTrue(all("apiKey" not in d for d in data))
        self.assertIn("patientId", data[0])
        self.assertNotIn("patientId", data[1])
        self.assertEqual(data[0]["status"], "disconnected")

    def test_create_is_admin_only(self):
        self.assertEqual(self.client.post("/api/devices/", {"name": "New"},
                                          format="json").status_code, 403)
        self.user.is_staff = True
        self.user.save()
        resp = self.client.post("/api/devices/", {"name": "New"}, format="json")
        self.assertEqual(resp.status_code, 201)
        self.assertEqual(resp.json()["apiKey"], Device.objects.get(name="New").api_key)


class DashboardTests(Base):
    def test_summary(self):
        self.send(heartRate=140)
        self.assertEqual(self.client.get("/api/dashboard/summary/").json(), {
            "totalPatients": 1, "criticalAlerts": 1, "unacknowledgedAlerts": 1,
            "devicesOnline": 1, "devicesTotal": 1})

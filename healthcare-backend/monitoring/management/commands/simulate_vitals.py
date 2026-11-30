import json
import os
import random
import time
import urllib.error
import urllib.request

from django.core.management.base import BaseCommand

from monitoring.models import Device

# Base heart rate per patient name. Others hover around a normal value.
BASE_HEART_RATE = {"Kamal Hossain": 128}
NORMAL = {"spo2": 97.0, "systolic": 118.0, "diastolic": 78.0, "temperature": 36.8}
STEP = {"heart_rate": 3.0, "spo2": 0.4, "systolic": 3.0, "diastolic": 2.0, "temperature": 0.05}


class Command(BaseCommand):
    help = "Send fake readings for every assigned device to POST /api/vitals/."

    def add_arguments(self, parser):
        parser.add_argument("--url", default=os.environ.get("SIMULATOR_API_URL",
                                                              "http://localhost:8000"))
        parser.add_argument("--interval", type=float, default=2.0, help="Seconds between rounds.")

    def handle(self, *args, url, interval, **options):
        state = {}
        self.stdout.write(f"Sending to {url}/api/vitals/ every {interval}s. Ctrl+C to stop.")
        try:
            while True:
                for device in Device.objects.exclude(patient=None).select_related("patient"):
                    base = {"heart_rate": BASE_HEART_RATE.get(device.patient.name,
                                                              random.uniform(68, 85)), **NORMAL}
                    s = state.setdefault(
                        device.pk, {"base": base, "now": dict(base), "battery": 100.0}
                    )
                    for metric, step in STEP.items():  # random walk pulled back toward base
                        s["now"][metric] += random.uniform(-step, step) + (
                            s["base"][metric] - s["now"][metric]) * 0.1
                    s["battery"] = max(0.0, s["battery"] - 0.02)
                    self.send(url, device, s)
                time.sleep(interval)
        except KeyboardInterrupt:
            self.stdout.write("Stopped.")

    def send(self, url, device, s):
        n = s["now"]
        payload = {
            "heartRate": round(n["heart_rate"]),
            "spo2": round(min(n["spo2"], 100), 1),
            "systolic": round(n["systolic"]),
            "diastolic": round(n["diastolic"]),
            "temperature": round(n["temperature"], 1),
            "battery": int(s["battery"]),
        }
        request = urllib.request.Request(
            f"{url}/api/vitals/",
            data=json.dumps(payload).encode(),
            headers={"Content-Type": "application/json", "X-Device-Key": device.api_key},
        )
        try:
            urllib.request.urlopen(request, timeout=5).close()
            self.stdout.write(f"{device.patient.name}: {payload['heartRate']} bpm")
        except (urllib.error.URLError, OSError) as exc:
            self.stderr.write(f"{device.patient.name}: send failed ({exc})")

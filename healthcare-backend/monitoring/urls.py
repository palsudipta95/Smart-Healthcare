from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

urlpatterns = [
    path("health/", views.HealthView.as_view()),
    path("auth/login/", views.LoginView.as_view()),
    path("auth/refresh/", TokenRefreshView.as_view()),
    path("auth/me/", views.MeView.as_view()),
    path("patients/", views.PatientListCreateView.as_view()),
    path("patients/<int:pk>/", views.PatientDetailView.as_view()),
    path("patients/<int:pk>/vitals/", views.PatientVitalsView.as_view()),
    path("patients/<int:pk>/vitals/latest/", views.PatientLatestVitalView.as_view()),
    path("vitals/", views.VitalIngestView.as_view()),
    path("alerts/", views.AlertListView.as_view()),
    path("alerts/summary/", views.AlertSummaryView.as_view()),
    path("alerts/<int:pk>/acknowledge/", views.AlertAcknowledgeView.as_view()),
    path("thresholds/", views.ThresholdView.as_view()),
    path("thresholds/reset/", views.ThresholdResetView.as_view()),
    path("devices/", views.DeviceListCreateView.as_view()),
    path("devices/<int:pk>/assign/", views.DeviceAssignView.as_view()),
    path("devices/<int:pk>/unassign/", views.DeviceUnassignView.as_view()),
    path("dashboard/summary/", views.DashboardSummaryView.as_view()),
]

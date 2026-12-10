from django.contrib.auth.models import AnonymousUser
from drf_spectacular.extensions import OpenApiAuthenticationExtension
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import SAFE_METHODS, BasePermission

from .models import Device


class DeviceKeyAuthentication(BaseAuthentication):
    """Wearable/simulator auth: X-Device-Key header. Sets request.auth = Device."""

    def authenticate(self, request):
        key = request.headers.get("X-Device-Key")
        if not key:
            return None
        device = Device.objects.select_related("patient").filter(api_key=key).first()
        if device is None:
            raise AuthenticationFailed("Invalid device key.")
        return (AnonymousUser(), device)

    def authenticate_header(self, request):
        return "X-Device-Key"


class IsDevice(BasePermission):
    def has_permission(self, request, view):
        return isinstance(request.auth, Device)


class IsAdminOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user and request.user.is_authenticated
            and (request.method in SAFE_METHODS or request.user.is_staff)
        )


class DeviceKeyScheme(OpenApiAuthenticationExtension):
    """Lets Swagger UI send X-Device-Key via the Authorize button."""

    target_class = "monitoring.auth.DeviceKeyAuthentication"
    name = "deviceKey"

    def get_security_definition(self, auto_schema):
        return {"type": "apiKey", "in": "header", "name": "X-Device-Key"}

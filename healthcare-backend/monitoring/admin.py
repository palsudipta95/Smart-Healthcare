from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Alert, Device, Patient, Threshold, User, Vital

admin.site.register(User, UserAdmin)
admin.site.register([Patient, Device, Vital, Alert, Threshold])

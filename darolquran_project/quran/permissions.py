# quran/permissions.py

from rest_framework.permissions import BasePermission

class IsTeacher(BasePermission):
    """
    این کلاس دسترسی، فقط به کاربرانی که نقش 'teacher' دارند اجازه دسترسی می‌دهد.
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'teacher'
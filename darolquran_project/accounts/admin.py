# accounts/admin.py

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, Teacher, Student

# یک کلاس ادمین پایه برای نمایش فیلدهای سفارشی
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('اطلاعات تکمیلی', {'fields': ('role',)}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('اطلاعات تکمیلی', {'fields': ('role',)}),
    )
    list_display = ('username', 'email', 'first_name', 'last_name', 'is_staff', 'role')
    list_filter = ('role', 'is_staff', 'is_superuser', 'groups')
    
    # === این خط کلیدی اضافه شده است ===
    # به جنگو می‌گوییم که در این فیلدها جستجو کند
    search_fields = ('username', 'first_name', 'last_name', 'email')

# ادمین اصلی کاربر را با تنظیمات جدید ثبت می‌کنیم
admin.site.register(CustomUser, CustomUserAdmin)


# --- ادمین سفارشی برای اساتید ---
@admin.register(Teacher)
class TeacherAdmin(CustomUserAdmin):
    def get_queryset(self, request):
        return CustomUser.objects.filter(role='teacher')

# --- ادمین سفارشی برای قرآن‌آموزان ---
@admin.register(Student)
class StudentAdmin(CustomUserAdmin):
    def get_queryset(self, request):
        return CustomUser.objects.filter(role='student')

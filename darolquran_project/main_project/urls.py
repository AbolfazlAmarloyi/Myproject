# main_project/urls.py

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

# ویوی سفارشی خودمان را وارد می‌کنیم
from accounts.views import CustomLoginView

urlpatterns = [
    path('admin/', admin.site.urls),

    # === بخش کلیدی اصلاح شده ===
    # ما آدرس ورود را به صورت دستی و با ویوی سفارشی خودمان تعریف می‌کنیم
    path('api/auth/login/', CustomLoginView.as_view(), name='custom_login'),

    # بقیه آدرس‌های dj-rest-auth (مثل خروج، ریست پسورد و ...) را حفظ می‌کنیم
    path('api/auth/', include('dj_rest_auth.urls')),
    path('api/auth/registration/', include('dj_rest_auth.registration.urls')),

    # آدرس‌های اپلیکیشن اصلی شما
    path('api/', include('quran.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
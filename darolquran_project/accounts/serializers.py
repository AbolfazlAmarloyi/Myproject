# accounts/serializers.py

from rest_framework import serializers
from .models import CustomUser
from dj_rest_auth.registration.serializers import RegisterSerializer
from dj_rest_auth.serializers import LoginSerializer

class UserDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        # === این خط کلیدی اصلاح شده است ===
        # ما به جای 'pk' از 'id' استفاده می‌کنیم
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'role')
        read_only_fields = ('email', )

class CustomRegisterSerializer(RegisterSerializer):
    # در حال حاضر نیازی به اضافه کردن فیلد جدیدی نداریم.
    # ما این کلاس را فقط برای کنترل صریح فرآیند ثبت‌نام می‌سازیم.
    pass

class CustomLoginSerializer(LoginSerializer):
    """
    این سریالایزر را بازنویسی می‌کنیم تا مطمئن شویم اطلاعات کاربر
    همیشه در پاسخ ورود وجود دارد.
    """
    # ما هیچ فیلد جدیدی اضافه نمی‌کنیم، فقط از این کلاس برای کنترل
    # صریح فرآیند ورود استفاده می‌کنیم.
    pass


class CustomRegisterSerializer(RegisterSerializer):
    # فیلدهای جدید را اضافه می‌کنیم
    first_name = serializers.CharField(required=True, max_length=150)
    last_name = serializers.CharField(required=True, max_length=150)

    def get_cleaned_data(self):
        # متد اصلی را فراخوانی می‌کنیم
        data = super().get_cleaned_data()
        # داده‌های جدید را به آن اضافه می‌کنیم
        data.update({
            'first_name': self.validated_data.get('first_name', ''),
            'last_name': self.validated_data.get('last_name', ''),
        })
        return data
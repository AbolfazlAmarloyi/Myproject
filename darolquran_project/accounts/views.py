# accounts/views.py

from dj_rest_auth.views import LoginView
from .serializers import UserDetailsSerializer

class CustomLoginView(LoginView):
    """
    این ویوی سفارشی، ویوی ورود اصلی را بازنویسی می‌کند تا مطمئن شویم
    اطلاعات کامل کاربر همیشه در پاسخ API وجود دارد.
    """
    def get_response(self):
        # ابتدا متد اصلی را فراخوانی می‌کنیم تا توکن ساخته شود
        original_response = super().get_response()

        # حالا، اطلاعات کاربر را با استفاده از سریالایزر خودمان به پاسخ اضافه می‌کنیم
        user_data = UserDetailsSerializer(self.user).data
        original_response.data['user'] = user_data

        return original_response
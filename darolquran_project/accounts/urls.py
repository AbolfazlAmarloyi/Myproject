# accounts/urls.py
from django.urls import path
from . import views

app_name = 'accounts'

urlpatterns = [
    path('favorite/toggle/<int:surah_id>/', views.toggle_favorite_view, name='toggle_favorite'),

    # === این خط جدید را اضافه کنید ===
    path('signup/', views.signup_view, name='signup'),
]
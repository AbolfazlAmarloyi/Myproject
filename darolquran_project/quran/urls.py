# quran/urls.py

from django.urls import path, include
from rest_framework.routers import DefaultRouter

# یک بلوک import تمیز و کامل برای تمام ویوهای شما
from .views import *

# استفاده از روتر برای ViewSet ها
router = DefaultRouter()
router.register(r'surahs', SurahViewSet, basename='surah')
router.register(r'reciters', ReciterViewSet, basename='reciter')

# لیست کامل تمام مسیرهای API شما
urlpatterns = [
    # مسیرهایی که توسط روتر ساخته می‌شوند
    path('', include(router.urls)),
    
    # مسیر پلی‌لیست
    path('playlist/surah/<int:surah_number>/reciter/<int:reciter_id>/', PlaylistAPIView.as_view(), name='playlist-api'),
    
    # مسیرهای علاقه‌مندی‌ها
    path('toggle-favorite/', ToggleFavoriteAPIView.as_view(), name='toggle-favorite'),
    path('favorites/', FavoriteSurahListAPIView.as_view(), name='favorite-list'),
    
    # مسیرهای کتابخانه
    path('book-collections/', BookCollectionListView.as_view(), name='book-collection-list'),
    path('book-collections/<int:pk>/', BookCollectionDetailView.as_view(), name='book-collection-detail'),
    
    # مسیرهای دوره‌های آموزشی
    path('courses/', CourseListView.as_view(), name='course-list'),
    path('courses/<int:pk>/', CourseDetailView.as_view(), name='course-detail'),
    path('courses/register/', CourseRegisterView.as_view(), name='course-register'),
    
    # مسیر پروفایل کاربری
    path('profile/', UserProfileView.as_view(), name='user-profile'),
    
    # مسیرهای مسابقات
    path('competitions/', CompetitionListView.as_view(), name='competition-list'),
    path('competitions/<int:pk>/', CompetitionDetailView.as_view(), name='competition-detail'),
    path('competitions/submit/', SubmitCompetitionView.as_view(), name='competition-submit'),

    # مسیرهای پیام‌رسان
    path('messages/', ConversationListView.as_view(), name='conversation-list'),
    path('messages/<int:pk>/', ConversationDetailView.as_view(), name='conversation-detail'),
    path('messages/send/', SendMessageView.as_view(), name='send-message'),
    
    # مسیر لیست اساتید (برای شروع گفتگوی جدید)
    path('teachers/', TeacherListView.as_view(), name='teacher-list'),

    # مسیرهای جدید برای پنل اساتید
    path('teacher/courses/', TeacherCourseListView.as_view(), name='teacher-course-list'),
    path('teacher/courses/<int:course_id>/students/', CourseStudentListView.as_view(), name='course-student-list'),
    
    # مسیر تست کارآگاهی
    path('detective-test/', detective_view, name='detective-test'),
]
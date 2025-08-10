# quran/serializers.py

from rest_framework import serializers
# Original import line:
# from .models import Surah, Ayah, Reciter, AudioFile, FavoriteSurah , Course, CourseRegistration
# from .models import Competition, Question, Choice

# Corrected import line (add UserCompetitionResult):
from .models import (
    Surah, Ayah, Reciter, AudioFile, FavoriteSurah,
    Course, CourseRegistration,
    Competition, Question, Choice, UserCompetitionResult  # <-- UserCompetitionResult را اینجا اضافه کنید
)
from django.contrib.auth import get_user_model
from .models import Conversation, Message


class AyahSerializer(serializers.ModelSerializer):
    surah_number = serializers.IntegerField(source='surah.number', read_only=True)
    surah_name = serializers.CharField(source='surah.name', read_only=True)

    class Meta:
        model = Ayah
        fields = [
            'surah_number',
            'surah_name',
            'number_in_surah', 
            'text_arabic', 
            'text_farsi', # <-- کامای جا افتاده در اینجا بود
        ]

class SurahDetailSerializer(serializers.ModelSerializer):
    ayahs = AyahSerializer(many=True, read_only=True)
    revelation_place = serializers.CharField(source='get_revelation_place_display', read_only=True)

    class Meta:
        model = Surah
        fields = [
            'number', 
            'name', 
            'translation_farsi', 
            'revelation_place',
            'juz_info', # <-- کامای جا افتاده در اینجا بود
            'ayahs',
        ]

class SurahListSerializer(serializers.ModelSerializer):
    revelation_place = serializers.CharField(source='get_revelation_place_display', read_only=True)

    class Meta:
        model = Surah
        fields = [
            'id',
            'number', 
            'name', 
            'name_clean',
            'translation_farsi', 
            'revelation_place',
            'number_of_ayahs',
            'juz_info'
        ]

class ReciterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reciter
        fields = ['id', 'name', 'style', 'photo']

class AudioFileSerializer(serializers.ModelSerializer):
    ayah_number = serializers.IntegerField(source='ayah.number_in_surah', read_only=True)
    surah_name = serializers.CharField(source='ayah.surah.name', read_only=True)

    class Meta:
        model = AudioFile
        fields = ['id', 'surah_name', 'ayah_number', 'audio_file']

class FavoriteSurahSerializer(serializers.ModelSerializer):
    class Meta:
        model = FavoriteSurah
        fields = ['id', 'user', 'surah']

from .models import Book, BookCollection

class BookSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = ['id', 'title', 'file', 'cover_image']

class BookCollectionSerializer(serializers.ModelSerializer):
    books = BookSerializer(many=True, read_only=True)

    class Meta:
        model = BookCollection
        fields = ['id', 'title', 'description', 'cover_image', 'books']


class CourseSerializer(serializers.ModelSerializer):
    level = serializers.CharField(source='get_level_display') # برای نمایش متن فارسی سطح

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'instructor', 'level', 'schedule', 'is_active']


class CourseRegistrationSerializer(serializers.ModelSerializer):
    # user را از read_only می‌کنیم تا در ویو آن را به صورت داخلی تنظیم کنیم
    user = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = CourseRegistration
        # لیست تمام فیلدهایی که از کاربر دریافت می‌کنیم
        fields = [
            'user',
            'course',
            'full_name',
            'national_id',
            'birth_date_shamsi',
            'mobile_number',
            'father_name',
            'current_level',
        ]

class UserCourseRegistrationSerializer(serializers.ModelSerializer):
    # اطلاعات دوره مربوط به این ثبت‌نام را هم نمایش می‌دهیم
    course = CourseSerializer(read_only=True)
    
    class Meta:
        model = CourseRegistration
        fields = [
            'registration_date',
            'course',
            # می‌توانید فیلدهای دیگر از فرم ثبت‌نام را هم اینجا اضافه کنید اگر نیاز بود
            # 'full_name', 
        ]



class PublicChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Choice
        fields = ['id', 'text'] # فیلد is_correct حذف شده است

# سریالایزر برای سوالات (که از سریالایزر گزینه‌های بالا استفاده می‌کند)
class QuestionSerializer(serializers.ModelSerializer):
    choices = PublicChoiceSerializer(many=True, read_only=True)
    class Meta:
        model = Question
        fields = ['id', 'text', 'order', 'choices']

# سریالایزر برای نمایش جزئیات کامل یک مسابقه (شامل سوالات)
class CompetitionDetailSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    class Meta:
        model = Competition
        fields = ['id', 'title', 'description', 'start_date', 'end_date', 'questions']

class CompetitionListSerializer(serializers.ModelSerializer):
    # === این دو خط جدید اضافه شده است ===
    start_date = serializers.DateTimeField(format="%Y-%m-%dT%H:%M:%S", read_only=True)
    end_date = serializers.DateTimeField(format="%Y-%m-%dT%H:%M:%S", read_only=True)
    
    class Meta:
        model = Competition
        # لیست فیلدها بدون تغییر باقی می‌ماند
        fields = ['id', 'title', 'description', 'start_date', 'end_date']


# =================================================================
# === این بخش باید به اینجا (قبل از UserProfileSerializer) منتقل شود ===
# =================================================================

class UserCompetitionResultSerializer(serializers.ModelSerializer):
    """
    این سریالایزر نتایج یک مسابقه را برای نمایش در پروفایل کاربر آماده می‌کند.
    """
    competition = CompetitionListSerializer(read_only=True)
    
    class Meta:
        model = UserCompetitionResult
        fields = ['competition', 'score', 'total_questions', 'completed_at']

# =================================================================
# === حالا که کلاس بالا تعریف شده، این بخش بدون خطا کار می‌کند ===
# =================================================================
class UserProfileSerializer(serializers.Serializer):
    """
    این سریالایزر تمام اطلاعات لازم برای صفحه پروفایل کاربر را جمع‌آوری می‌کند.
    """
    username = serializers.CharField()
    email = serializers.EmailField()
    favorite_surahs = SurahListSerializer(many=True)
    course_registrations = UserCourseRegistrationSerializer(many=True)
    competition_results = UserCompetitionResultSerializer(many=True) # <-- حالا پایتون این کلاس را می‌شناسد


# سریالایزر برای نمایش اطلاعات ساده کاربر (برای استفاده در پیام‌رسان)
class SimpleUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = get_user_model()
        fields = ['id', 'username', 'role']


class MessageSerializer(serializers.ModelSerializer):
    sender = SimpleUserSerializer(read_only=True)
    class Meta:
        model = Message
        # فیلد 'conversation' را به این لیست اضافه کنید
        fields = ['id', 'sender', 'text', 'sent_at', 'is_read', 'conversation']

# سریالایزر برای لیست گفتگوها (خلاصه‌تر)
class ConversationListSerializer(serializers.ModelSerializer):
    # نمایش شرکت‌کنندگان در گفتگو به جز کاربر فعلی
    participants = SimpleUserSerializer(many=True, read_only=True)
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ['id', 'participants', 'last_message']

    def get_last_message(self, obj):
        last_msg = obj.messages.last()
        if last_msg:
            return MessageSerializer(last_msg).data
        return None

# سریالایزر برای نمایش کامل یک گفتگو (شامل تمام پیام‌ها)
class ConversationDetailSerializer(serializers.ModelSerializer):
    participants = SimpleUserSerializer(many=True, read_only=True)
    messages = MessageSerializer(many=True, read_only=True)
    class Meta:
        model = Conversation
        fields = ['id', 'participants', 'messages']

class SimpleUserSerializer(serializers.ModelSerializer):
    # یک فیلد جدید برای نمایش نام کامل فارسی اضافه می‌کنیم
    full_name = serializers.CharField(source='get_full_name', read_only=True)
    
    class Meta:
        model = get_user_model()
        # فیلدهای first_name, last_name و full_name را به لیست اضافه می‌کنیم
        fields = ['id', 'username', 'role', 'first_name', 'last_name', 'full_name']

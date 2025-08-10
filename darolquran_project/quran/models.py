# quran/models.py

from django.db import models
from django.conf import settings
from .utils import clean_arabic_text

# =================================================================
# مدل سوره
# =================================================================
class Surah(models.Model):
    REVELATION_PLACES = (
        ('Meccan', 'مکی'),
        ('Medinan', 'مدنی'),
    )
    
    number = models.PositiveSmallIntegerField(unique=True, verbose_name="شماره سوره")
    name = models.CharField(max_length=100, verbose_name="نام سوره (به عربی)")
    name_clean = models.CharField(max_length=100, verbose_name="نام سوره (بدون اعراب)")
    translation_farsi = models.CharField(max_length=100, verbose_name="ترجمه نام سوره")
    revelation_place = models.CharField(max_length=10, choices=REVELATION_PLACES, verbose_name="محل نزول")
    revelation_order = models.PositiveSmallIntegerField(verbose_name="ترتیب نزول", null=True, blank=True)
    
    # این فیلد بسیار مهم است و باید وجود داشته باشد
    number_of_ayahs = models.PositiveSmallIntegerField(verbose_name="تعداد آیات", default=0)
    
    juz_info = models.CharField(max_length=20, verbose_name="اطلاعات جزء", blank=True)
    description = models.TextField(verbose_name="توضیحات سوره", blank=True, null=True)

    class Meta:
        ordering = ['number']
        verbose_name = "سوره"
        verbose_name_plural = "سوره‌ها"

    def __str__(self):
        return f"{self.number}. {self.name}"

# =================================================================
# مدل آیه (بدون تغییر)
# =================================================================
class Ayah(models.Model):
    surah = models.ForeignKey(Surah, on_delete=models.CASCADE, related_name='ayahs', verbose_name="سوره")
    number_in_surah = models.PositiveSmallIntegerField(verbose_name="شماره آیه در سوره")
    number_absolute = models.PositiveIntegerField(unique=True, null=True, blank=True, verbose_name="شماره مطلق آیه")
    text_arabic = models.TextField(verbose_name="متن عربی")
    text_arabic_clean = models.TextField(verbose_name="متن عربی (بدون اعراب برای جستجو)", editable=False)
    text_farsi = models.TextField(verbose_name="ترجمه فارسی")
    
    # این فیلد باید به مدل اضافه شود
    juz_number = models.PositiveSmallIntegerField(verbose_name="شماره جزء", null=True, blank=True)

    class Meta:
        ordering = ['number_absolute']
        verbose_name = "آیه"
        verbose_name_plural = "آیات"
        constraints = [
            models.UniqueConstraint(fields=['surah', 'number_in_surah'], name='unique_ayah_in_surah')
        ]

# ... بقیه مدل‌ها (Reciter, AudioFile, FavoriteSurah) بدون تغییر باقی می‌مانند ...
# =================================================================
# مدل قاری
# =================================================================
class Reciter(models.Model):
    name = models.CharField(max_length=200, verbose_name="نام قاری")
    photo = models.ImageField(upload_to='reciter_photos/', blank=True, null=True, verbose_name="عکس قاری")
    style = models.CharField(max_length=100, blank=True, null=True, verbose_name="سبک تلاوت (مثلا: تحقیق، ترتیل)") # <-- نکته ۲: فیلد تکراری حذف شد
    bio = models.TextField(blank=True, null=True, verbose_name="زندگی‌نامه کوتاه")

    class Meta:
        verbose_name = "قاری"
        verbose_name_plural = "قاریان"

    def __str__(self):
        return self.name

# =================================================================
# مدل فایل صوتی
# =================================================================
class AudioFile(models.Model):
    ayah = models.ForeignKey(Ayah, on_delete=models.CASCADE, related_name='audio_files', verbose_name="آیه")
    reciter = models.ForeignKey(Reciter, on_delete=models.CASCADE, related_name='audio_files', verbose_name="قاری")
    audio_file = models.FileField(upload_to='audio/', verbose_name="فایل صوتی")

    class Meta:
        verbose_name = "فایل صوتی"
        verbose_name_plural = "فایل‌های صوتی"
        unique_together = ('ayah', 'reciter')

    def __str__(self):
        return f"آیه {self.ayah.number_in_surah} سوره {self.ayah.surah.name} - قاری: {self.reciter.name}"

# =================================================================
# مدل سوره‌های مورد علاقه (نسخه نهایی و ۱۰۰٪ صحیح)
# =================================================================
class FavoriteSurah(models.Model):
    # <-- نکته ۳: اتصال صحیح به مدل کاربر فعال پروژه
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='favorite_surahs', verbose_name="کاربر")
    surah = models.ForeignKey(Surah, on_delete=models.CASCADE, related_name='favorited_by', verbose_name="سوره")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="زمان ایجاد")

    class Meta:
        unique_together = ('user', 'surah')
        verbose_name = "سوره مورد علاقه"
        verbose_name_plural = "سوره‌های مورد علاقه"

    def __str__(self):
        return f"{self.user.username} - {self.surah.name}"


class BookCollection(models.Model):
    title = models.CharField(max_length=200, verbose_name="عنوان مجموعه")
    description = models.TextField(blank=True, null=True, verbose_name="توضیحات")
    cover_image = models.ImageField(upload_to='book_covers/', blank=True, null=True, verbose_name="عکس جلد مجموعه")

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = "مجموعه کتاب"
        verbose_name_plural = "مجموعه‌های کتاب"

class Book(models.Model):
    collection = models.ForeignKey(BookCollection, related_name='books', on_delete=models.CASCADE, verbose_name="مجموعه")
    title = models.CharField(max_length=200, verbose_name="عنوان کتاب (مثلا: جلد اول)")
    file = models.FileField(upload_to='books/', verbose_name="فایل کتاب (PDF)")
    cover_image = models.ImageField(upload_to='book_covers/', blank=True, null=True, verbose_name="عکس جلد کتاب")

    def __str__(self):
        return f"{self.collection.title} - {self.title}"

    class Meta:
        verbose_name = "کتاب"
        verbose_name_plural = "کتاب‌ها"


class Course(models.Model):
    LEVEL_CHOICES = (
        ('beginner', 'مقدماتی'),
        ('intermediate', 'متوسط'),
        ('advanced', 'پیشرفته'),
    )
    title = models.CharField(max_length=200, verbose_name="عنوان دوره")
    description = models.TextField(verbose_name="توضیحات دوره")
    
    # === این بخش کلیدی اصلاح شده است ===
    instructor = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        related_name='courses_taught',
        limit_choices_to={'role': 'teacher'},
        verbose_name="استاد"
    )

    level = models.CharField(max_length=20, choices=LEVEL_CHOICES, default='beginner', verbose_name="سطح دوره")
    schedule = models.CharField(max_length=255, verbose_name="برنامه کلاسی (مثلا: شنبه‌ها و دوشنبه‌ها، ساعت ۱۸ تا ۲۰)")
    is_active = models.BooleanField(default=True, verbose_name="دوره فعال است؟")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = "دوره آموزشی"
        verbose_name_plural = "دوره‌های آموزشی"
        ordering = ['-created_at']

class CourseRegistration(models.Model):
    # فیلدهای اصلی اتصال
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='course_registrations', verbose_name="کاربر")
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='registrations', verbose_name="دوره انتخابی")
    
    # فیلدهای جدید بر اساس درخواست شما
    full_name = models.CharField(max_length=150, verbose_name="نام و نام خانوادگی")
    national_id = models.CharField(max_length=10, verbose_name="کد ملی")
    birth_date_shamsi = models.CharField(max_length=10, verbose_name="تاریخ تولد (شمسی)", help_text="مثال: ۱۳۷۵/۰۵/۱۴")
    mobile_number = models.CharField(max_length=13, verbose_name="شماره تماس همراه", help_text="مثال: +989123456789")
    father_name = models.CharField(max_length=150, verbose_name="نام پدر")
    current_level = models.CharField(max_length=100, verbose_name="سطح فعلی", help_text="مثال: حفظ جز ۳۰، روخوانی کامل")

    # فیلد زمان ثبت‌نام
    registration_date = models.DateTimeField(auto_now_add=True, verbose_name="تاریخ ثبت‌نام")

    def __str__(self):
        return f"{self.full_name} - {self.course.title}"

    class Meta:
        verbose_name = "ثبت‌نام دوره"
        verbose_name_plural = "ثبت‌نام‌های دوره‌ها"
        # هر کاربر فقط یک بار می‌تواند در یک دوره ثبت‌نام کند
        unique_together = ('user', 'course')


class Competition(models.Model):
    title = models.CharField(max_length=255, verbose_name="عنوان مسابقه")
    description = models.TextField(verbose_name="توضیحات")
    start_date = models.DateTimeField(verbose_name="تاریخ شروع")
    end_date = models.DateTimeField(verbose_name="تاریخ پایان")
    is_active = models.BooleanField(default=True, verbose_name="فعال است؟")

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = "مسابقه"
        verbose_name_plural = "مسابقات"
        ordering = ['-start_date']

class Question(models.Model):
    competition = models.ForeignKey(Competition, related_name='questions', on_delete=models.CASCADE, verbose_name="مسابقه")
    text = models.TextField(verbose_name="متن سوال")
    order = models.PositiveSmallIntegerField(default=0, verbose_name="ترتیب نمایش")

    def __str__(self):
        return f"سوال {self.order}: {self.text[:50]}..."

    class Meta:
        verbose_name = "سوال"
        verbose_name_plural = "سوالات"
        ordering = ['order']

class Choice(models.Model):
    question = models.ForeignKey(Question, related_name='choices', on_delete=models.CASCADE, verbose_name="سوال")
    text = models.CharField(max_length=255, verbose_name="متن گزینه")
    is_correct = models.BooleanField(default=False, verbose_name="آیا این گزینه صحیح است؟")

    def __str__(self):
        return self.text

    class Meta:
        verbose_name = "گزینه"
        verbose_name_plural = "گزینه‌ها"

class UserCompetitionResult(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='competition_results')
    competition = models.ForeignKey(Competition, on_delete=models.CASCADE, related_name='results')
    score = models.PositiveSmallIntegerField(verbose_name="امتیاز کسب شده")
    total_questions = models.PositiveSmallIntegerField(verbose_name="تعداد کل سوالات")
    completed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"نتیجه {self.user.username} در {self.competition.title}"

    class Meta:
        verbose_name = "نتیجه کاربر در مسابقه"
        verbose_name_plural = "نتایج کاربران در مسابقات"
        unique_together = ('user', 'competition')


class Conversation(models.Model):
    participants = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name='conversations', verbose_name="شرکت‌کنندگان")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"گفتگو بین {', '.join([user.username for user in self.participants.all()])}"

    class Meta:
        verbose_name = "رشته گفتگو"
        verbose_name_plural = "رشته‌های گفتگو"

class Message(models.Model):
    conversation = models.ForeignKey(Conversation, related_name='messages', on_delete=models.CASCADE, verbose_name="رشته گفتگو")
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages', verbose_name="فرستنده")
    text = models.TextField(verbose_name="متن پیام")
    sent_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False, verbose_name="خوانده شده؟")

    def __str__(self):
        return f"پیام از {self.sender.username} در {self.sent_at.strftime('%Y-%m-%d %H:%M')}"

    class Meta:
        verbose_name = "پیام"
        verbose_name_plural = "پیام‌ها"
        ordering = ['sent_at']


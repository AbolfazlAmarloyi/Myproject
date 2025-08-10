# quran/admin.py

from django.contrib import admin

# یک import تمیز و کامل برای تمام مدل‌های اپلیکیشن quran
from .models import (
    Surah, Ayah, Reciter, FavoriteSurah, 
    Book, BookCollection, 
    Course, CourseRegistration,
    Competition, Question, Choice, UserCompetitionResult
)


# --- ثبت مدل‌های اصلی قرآن ---
admin.site.register(Surah)
admin.site.register(Ayah)
admin.site.register(Reciter)
admin.site.register(FavoriteSurah)


# --- ثبت پیشرفته مدل‌های کتابخانه ---
class BookInline(admin.TabularInline):
    model = Book
    extra = 1

@admin.register(BookCollection)
class BookCollectionAdmin(admin.ModelAdmin):
    list_display = ('title',)
    inlines = [BookInline]


# --- ثبت پیشرفته مدل‌های دوره‌ها ---
@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    # فیلد 'instructor' حالا نام استاد را به درستی نمایش می‌دهد
    list_display = ('title', 'instructor', 'level', 'is_active')
    list_filter = ('level', 'is_active')
    
    # حالا می‌توانیم در نام کاربری و نام فارسی استاد هم جستجو کنیم
    search_fields = ('title', 'description', 'instructor__username', 'instructor__first_name', 'instructor__last_name')
    
    # === این خط کلیدی، فیلد استاد را به یک باکس جستجوی زیبا تبدیل می‌کند ===
    autocomplete_fields = ['instructor']

# --- ثبت پیشرفته مدل‌های مسابقات ---
class ChoiceInline(admin.TabularInline):
    model = Choice
    extra = 4 # برای هر سوال ۴ گزینه خالی نمایش می‌دهد

@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('text', 'competition')
    inlines = [ChoiceInline]

class QuestionInline(admin.TabularInline):
    model = Question
    extra = 1 # برای هر مسابقه ۱ سوال خالی نمایش می‌دهد

@admin.register(Competition)
class CompetitionAdmin(admin.ModelAdmin):
    list_display = ('title', 'start_date', 'end_date', 'is_active')
    inlines = [QuestionInline]

admin.site.register(UserCompetitionResult)
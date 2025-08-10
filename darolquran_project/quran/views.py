# quran/views.py

from rest_framework import viewsets, generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.filters import OrderingFilter
from .serializers import BookCollectionSerializer , CourseSerializer , CourseRegistrationSerializer
from rest_framework import permissions
# ۱. مدل Ayah به لیست ایمپورت اضافه شد
from .models import *
from .serializers import *

from django.http import JsonResponse
from .serializers import UserProfileSerializer # <-- سریالایزر جدید را وارد کنید
from .models import Competition, UserCompetitionResult
from .serializers import CompetitionListSerializer, CompetitionDetailSerializer ,ConversationListSerializer, ConversationDetailSerializer, MessageSerializer
from django.utils import timezone
from .models import Conversation, Message
from django.db.models import Q
from .serializers import SimpleUserSerializer # مطمئن شوید این import وجود دارد
from django.contrib.auth import get_user_model
from django.contrib.auth import get_user_model
from .permissions import IsTeacher 
# === API Views ===

class SurahViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Surah.objects.all()
    lookup_field = 'number'
    filter_backends = [OrderingFilter]
    ordering_fields = ['number', 'name', 'revelation_order']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return SurahDetailSerializer
        return SurahListSerializer

class ReciterViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Reciter.objects.all()
    serializer_class = ReciterSerializer

class PlaylistAPIView(generics.ListAPIView):
    serializer_class = AudioFileSerializer
    def get_queryset(self):
        surah_number = self.kwargs['surah_number']
        reciter_id = self.kwargs['reciter_id']
        return AudioFile.objects.filter(
            ayah__surah__number=surah_number,
            reciter_id=reciter_id
        ).order_by('ayah__number_in_surah')

class ToggleFavoriteAPIView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        surah_id = request.data.get('surah_id')
        if not surah_id:
            return Response({"error": "surah_id is required"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            surah = Surah.objects.get(id=surah_id)
        except Surah.DoesNotExist:
            return Response({"error": "Surah not found"}, status=status.HTTP_404_NOT_FOUND)
        fav, created = FavoriteSurah.objects.get_or_create(user=request.user, surah=surah)
        if created:
            return Response({"status": "added"}, status=status.HTTP_201_CREATED)
        else:
            fav.delete()
            return Response({"status": "removed"}, status=status.HTTP_200_OK)

class FavoriteSurahListAPIView(generics.ListAPIView):
    serializer_class = SurahListSerializer
    permission_classes = [IsAuthenticated]
    def get_queryset(self):
        user = self.request.user
        favorite_surah_ids = FavoriteSurah.objects.filter(user=user).values_list('surah_id', flat=True)
        return Surah.objects.filter(id__in=favorite_surah_ids)

class JuzListAPIView(APIView):
    def get(self, request):
        juz_data = [{'juz_number': i} for i in range(1, 31)]
        return Response(juz_data)

class AyahByJuzAPIView(generics.ListAPIView):
    serializer_class = AyahSerializer
    def get_queryset(self):
        juz_number = self.kwargs.get('juz_number')
        # ۲. حالا پایتون می‌داند Ayah چیست
        return Ayah.objects.filter(juz_number=juz_number).order_by('number_absolute')

class PlaylistByJuzAPIView(generics.ListAPIView):
    """
    API endpoint for a reciter's playlist for a specific Juz.
    """
    serializer_class = AudioFileSerializer

    def get_queryset(self):
        juz_number = self.kwargs['juz_number']
        reciter_id = self.kwargs['reciter_id']
        return AudioFile.objects.filter(
            ayah__juz_number=juz_number,
            reciter_id=reciter_id
        ).select_related('ayah', 'ayah__surah').order_by('ayah__number_absolute')


# quran/views.py

class BookCollectionListView(generics.ListAPIView):
    # queryset را حذف می‌کنیم و به جای آن از get_queryset استفاده می‌کنیم
    serializer_class = BookCollectionSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        """
        این تابع به صورت دستی و بدون واسطه، تمام مجموعه‌ها را از دیتابیس می‌خواند.
        این روش فیلترهای پنهانی احتمالی را دور می‌زند.
        """
        print(">>> ویوی کتابخانه با متد get_queryset اجرا شد...")
        all_collections = BookCollection.objects.all()
        print(f">>> تعداد مجموعه یافت شده در get_queryset: {all_collections.count()}")
        return all_collections

        
class BookCollectionDetailView(generics.RetrieveAPIView):
    queryset = BookCollection.objects.all()
    serializer_class = BookCollectionSerializer
    permission_classes = [permissions.AllowAny] # همه می‌توانند جزئیات را ببینند

def detective_view(request):
    """
    یک ویوی ساده و استاندارد جنگو برای تست مستقیم دیتابیس.
    """
    print("=" * 50)
    print("🕵️‍♂️ کارآگاه وارد صحنه شد: در حال بازجویی از مدل BookCollection...")
    
    count = BookCollection.objects.count()
    titles = list(BookCollection.objects.values_list('title', flat=True))
    
    print(f"    - تعداد مجموعه یافت شده: {count}")
    print(f"    - عناوین یافت شده: {titles}")
    print("=" * 50)
    
    return JsonResponse({
        'message': 'گزارش کارآگاه',
        'collections_found': count,
        'collection_titles': titles
    })



# ویو برای لیست تمام دوره‌های فعال
class CourseListView(generics.ListAPIView):
    queryset = Course.objects.filter(is_active=True)
    serializer_class = CourseSerializer
    permission_classes = [permissions.AllowAny] # همه می‌توانند لیست دوره‌ها را ببینند

# ویو برای جزئیات یک دوره خاص
class CourseDetailView(generics.RetrieveAPIView):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    permission_classes = [permissions.AllowAny]

# ویو برای ثبت‌نام کاربر در یک دوره
class CourseRegisterView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        # داده‌های ارسال شده از فرانت‌اند را با سریالایزر جدید اعتبارسنجی می‌کنیم
        serializer = CourseRegistrationSerializer(data=request.data)
        
        if serializer.is_valid():
            course = serializer.validated_data['course']

            # چک می‌کنیم که دوره فعال باشد
            if not course.is_active:
                return Response({"error": "این دوره فعال نیست"}, status=status.HTTP_400_BAD_REQUEST)

            # چک می‌کنیم که کاربر قبلاً در این دوره ثبت‌نام نکرده باشد
            if CourseRegistration.objects.filter(user=request.user, course=course).exists():
                return Response({"status": "شما قبلاً در این دوره ثبت‌نام کرده‌اید"}, status=status.HTTP_200_OK)

            # کاربر فعلی را به داده‌ها اضافه کرده و ثبت‌نام را ذخیره می‌کنیم
            serializer.save(user=request.user)
            return Response({"status": "ثبت‌نام شما با موفقیت انجام شد"}, status=status.HTTP_201_CREATED)
        
        # اگر داده‌ها معتبر نبودند، خطاها را برمی‌گردانیم
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        user = request.user

        # ۱. سوره‌های مورد علاقه
        favorite_surahs_qs = Surah.objects.filter(favorited_by__user=user)

        # ۲. ثبت‌نام‌های دوره‌ها
        course_registrations_qs = CourseRegistration.objects.filter(user=user).select_related('course')

        # ۳. نتایج مسابقات کاربر را پیدا می‌کنیم (بخش جدید)
        competition_results_qs = UserCompetitionResult.objects.filter(user=user).select_related('competition')

        # ۴. تمام داده‌ها را در یک دیکشنری جمع می‌کنیم
        data = {
            'username': user.username,
            'email': user.email,
            'favorite_surahs': favorite_surahs_qs,
            'course_registrations': course_registrations_qs,
            'competition_results': competition_results_qs, # <-- داده‌های جدید را اضافه می‌کنیم
        }

        serializer = UserProfileSerializer(instance=data)
        return Response(serializer.data, status=status.HTTP_200_OK)



class CompetitionListView(generics.ListAPIView):
    serializer_class = CompetitionListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        now = timezone.now()
        return Competition.objects.filter(
            is_active=True,
            start_date__lte=now,
            end_date__gte=now
        )


# ویو برای نمایش جزئیات و سوالات یک مسابقه
class CompetitionDetailView(generics.RetrieveAPIView):
    queryset = Competition.objects.all()
    serializer_class = CompetitionDetailSerializer
    permission_classes = [permissions.IsAuthenticated] # فقط کاربران لاگین کرده می‌توانند سوالات را ببینند

# ویو برای دریافت پاسخنامه و اعلام نتیجه
class SubmitCompetitionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        # === بخش تشخیصی جدید ===
        print("=" * 50)
        print(">>> دیباگ: ویوی SubmitCompetitionView یک درخواست POST دریافت کرد.")
        print(f">>> دیباگ: داده‌های خام دریافتی: {request.data}")
        print("=" * 50)
        # === پایان بخش تشخیصی ===

        competition_id = request.data.get('competition_id')
        answers = request.data.get('answers') 

        if not competition_id or not answers:
            return Response({"error": "اطلاعات ارسالی ناقص است."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            competition = Competition.objects.get(id=competition_id)
        except Competition.DoesNotExist:
            return Response({"error": "مسابقه یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

        if UserCompetitionResult.objects.filter(user=request.user, competition=competition).exists():
            return Response({"error": "شما قبلاً در این مسابقه شرکت کرده‌اید."}, status=status.HTTP_400_BAD_REQUEST)

        score = 0
        total_questions = competition.questions.count()
        
        correct_choices = Choice.objects.filter(question__competition=competition, is_correct=True).values('question_id', 'id')
        correct_choices_dict = {item['question_id']: item['id'] for item in correct_choices}

        for question_id, choice_id in answers.items():
            correct_choice_id = correct_choices_dict.get(int(question_id))
            if correct_choice_id and int(choice_id) == correct_choice_id:
                score += 1
        
        UserCompetitionResult.objects.create(
            user=request.user,
            competition=competition,
            score=score,
            total_questions=total_questions
        )

        return Response({
            "message": "پاسخنامه شما با موفقیت ثبت شد!",
            "score": score,
            "total_questions": total_questions
        }, status=status.HTTP_200_OK)



# ویو برای لیست تمام گفتگوهای کاربر
class ConversationListView(generics.ListAPIView):
    serializer_class = ConversationListSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # فقط گفتگوهایی را برگردان که کاربر فعلی یکی از شرکت‌کنندگان آن است
        return self.request.user.conversations.all()

# ویو برای نمایش جزئیات و پیام‌های یک گفتگو
class ConversationDetailView(generics.RetrieveAPIView):
    serializer_class = ConversationDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = Conversation.objects.all()

    def get(self, request, *args, **kwargs):
        # بعد از اینکه کاربر گفتگو را باز کرد، تمام پیام‌های خوانده نشده را "خوانده شده" می‌کنیم
        conversation = self.get_object()
        conversation.messages.filter(is_read=False).exclude(sender=request.user).update(is_read=True)
        return super().get(request, *args, **kwargs)

# ویو برای ارسال پیام
class SendMessageView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        recipient_id = request.data.get('recipient_id')
        text = request.data.get('text')

        if not recipient_id or not text:
            return Response({"error": "گیرنده و متن پیام الزامی است."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            recipient = get_user_model().objects.get(id=recipient_id)
        except get_user_model().DoesNotExist:
            return Response({"error": "کاربر گیرنده یافت نشد."}, status=status.HTTP_404_NOT_FOUND)

        # پیدا کردن یا ساختن یک گفتگو بین فرستنده و گیرنده
        conversation = Conversation.objects.filter(
            participants=request.user
        ).filter(
            participants=recipient
        ).first()

        if not conversation:
            conversation = Conversation.objects.create()
            conversation.participants.add(request.user, recipient)

        # ساخت پیام جدید
        message = Message.objects.create(
            conversation=conversation,
            sender=request.user,
            text=text
        )
        
        return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)

class TeacherListView(generics.ListAPIView):
    serializer_class = SimpleUserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # اگر کاربر استاد باشد، هیچ لیستی برنگردان
        if user.role == 'teacher':
            return get_user_model().objects.none()
        
        # ۱. دوره‌هایی که کاربر در آنها ثبت‌نام کرده را پیدا کن
        registered_courses = Course.objects.filter(registrations__user=user)
        
        # ۲. ID اساتید این دوره‌ها را استخراج کن
        teacher_ids = registered_courses.values_list('instructor_id', flat=True).distinct()
        
        # ۳. لیست اساتید را بر اساس ID های استخراج شده برگردان
        return get_user_model().objects.filter(id__in=teacher_ids)
class TeacherCourseListView(generics.ListAPIView):
    serializer_class = CourseSerializer
    permission_classes = [IsTeacher] # فقط اساتید به این ویو دسترسی دارند

    def get_queryset(self):
        # فقط دوره‌هایی را برگردان که استاد آن‌ها، کاربر فعلی است
        return Course.objects.filter(instructor=self.request.user)

# ویو برای نمایش لیست قرآن‌آموزان ثبت‌نام شده در یک دوره خاص
class CourseStudentListView(generics.ListAPIView):
    serializer_class = CourseRegistrationSerializer
    permission_classes = [IsTeacher]

    def get_queryset(self):
        # ID دوره را از URL دریافت می‌کنیم
        course_id = self.kwargs.get('course_id')
        # فقط ثبت‌نام‌های مربوط به دوره‌ای را برگردان که استاد آن، کاربر فعلی باشد
        return CourseRegistration.objects.filter(
            course_id=course_id,
            course__instructor=self.request.user
        )
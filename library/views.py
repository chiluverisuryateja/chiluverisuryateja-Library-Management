from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Book, BorrowRecord, User
from .permissions import IsAdminRole, IsAdminRoleOrReadOnly
from .serializers import (
    BookSerializer,
    BorrowRecordSerializer,
    LoginSerializer,
    RegisterSerializer,
    UserSerializer,
)


# ---------------------------------------------------------------------------
# Authentication Views (Generics & APIView)
# ---------------------------------------------------------------------------

class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/ — Register a new user with role='user'."""

    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class LoginView(APIView):
    """POST /api/auth/login/ — Authenticate user and return DRF Token."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {
                "token": token.key,
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    """POST /api/auth/logout/ — Delete the current user's auth token."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response(
            {"message": "Logged out successfully."},
            status=status.HTTP_200_OK,
        )


class CurrentUserView(generics.RetrieveAPIView):
    """GET /api/auth/me/ — Get the currently authenticated user's details."""

    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


# ---------------------------------------------------------------------------
# Book Catalog Views (Generics)
# ---------------------------------------------------------------------------

class BookListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/books/?search=...  — List or search books (title / author / isbn).
    POST /api/books/             — Add a new book (admin only).
    """

    serializer_class = BookSerializer
    permission_classes = [IsAdminRoleOrReadOnly]

    def get_queryset(self):
        queryset = Book.objects.all()
        query = self.request.query_params.get("search", "").strip()
        if query:
            queryset = queryset.filter(
                Q(title__icontains=query)
                | Q(author__icontains=query)
                | Q(isbn__icontains=query)
            )
        return queryset


class BookDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/books/<id>/  — View a single book.
    PUT    /api/books/<id>/  — Replace a book (admin only).
    PATCH  /api/books/<id>/  — Update a book (admin only).
    DELETE /api/books/<id>/  — Delete a book (admin only).
    """

    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = [IsAdminRoleOrReadOnly]


# ---------------------------------------------------------------------------
# Borrow / Return Views (APIView & Generics)
# ---------------------------------------------------------------------------

class BorrowBookView(APIView):
    """POST /api/books/<id>/borrow/ — Borrow a book safely using a DB transaction."""

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        with transaction.atomic():
            try:
                book = Book.objects.select_for_update().get(pk=pk)
            except Book.DoesNotExist:
                return Response(
                    {"error": "Book not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            if book.available <= 0:
                return Response(
                    {"error": "Sorry, no copies available."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            already_borrowed = BorrowRecord.objects.filter(
                user=request.user,
                book=book,
                status=BorrowRecord.Status.BORROWED,
            ).exists()
            if already_borrowed:
                return Response(
                    {"error": "You already have this book borrowed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            record = BorrowRecord.objects.create(
                user=request.user,
                book=book,
                status=BorrowRecord.Status.BORROWED,
            )
            book.available -= 1
            book.save(update_fields=["available", "updated_at"])

        return Response(
            BorrowRecordSerializer(record).data,
            status=status.HTTP_201_CREATED,
        )


class ReturnBookView(APIView):
    """POST /api/books/<id>/return/ — Return an active borrowed copy of a book."""

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        with transaction.atomic():
            record = (
                BorrowRecord.objects.select_for_update()
                .select_related("book", "user")
                .filter(
                    user=request.user,
                    book_id=pk,
                    status=BorrowRecord.Status.BORROWED,
                )
                .first()
            )
            if not record:
                return Response(
                    {"error": "No active borrow record found for this book."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            book = Book.objects.select_for_update().get(pk=pk)
            record.status = BorrowRecord.Status.RETURNED
            record.return_date = timezone.now()
            record.save(update_fields=["status", "return_date"])

            if book.available < book.quantity:
                book.available += 1
                book.save(update_fields=["available", "updated_at"])

        return Response(
            BorrowRecordSerializer(record).data,
            status=status.HTTP_200_OK,
        )


class MyBorrowListView(generics.ListAPIView):
    """GET /api/borrows/my/ — View the logged-in user's borrow history."""

    serializer_class = BorrowRecordSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            BorrowRecord.objects.select_related("user", "book")
            .filter(user=self.request.user)
        )


# ---------------------------------------------------------------------------
# Admin Views (Generics)
# ---------------------------------------------------------------------------

class AdminUserListView(generics.ListAPIView):
    """GET /api/admin/users/ — View all users (admin only)."""

    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdminRole]


class AdminBorrowListView(generics.ListAPIView):
    """GET /api/admin/borrows/ — View all borrow records (admin only)."""

    queryset = BorrowRecord.objects.select_related("user", "book").all()
    serializer_class = BorrowRecordSerializer
    permission_classes = [IsAdminRole]

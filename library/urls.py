from django.urls import path

from .views import (
    AdminBorrowListView,
    AdminUserListView,
    BookDetailView,
    BookListCreateView,
    BorrowBookView,
    CurrentUserView,
    LoginView,
    LogoutView,
    MyBorrowListView,
    RegisterView,
    ReturnBookView,
)

urlpatterns = [
    # Auth endpoints
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/login/", LoginView.as_view(), name="auth-login"),
    path("auth/logout/", LogoutView.as_view(), name="auth-logout"),
    path("auth/me/", CurrentUserView.as_view(), name="auth-me"),
    # Book endpoints
    path("books/", BookListCreateView.as_view(), name="book-list-create"),
    path("books/<int:pk>/", BookDetailView.as_view(), name="book-detail"),
    # Borrow / Return endpoints
    path("books/<int:pk>/borrow/", BorrowBookView.as_view(), name="book-borrow"),
    path("books/<int:pk>/return/", ReturnBookView.as_view(), name="book-return"),
    path("borrows/my/", MyBorrowListView.as_view(), name="my-borrows"),
    # Admin endpoints
    path("admin/users/", AdminUserListView.as_view(), name="admin-users"),
    path("admin/borrows/", AdminBorrowListView.as_view(), name="admin-borrows"),
]

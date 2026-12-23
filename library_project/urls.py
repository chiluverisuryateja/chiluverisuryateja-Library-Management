"""Root URL configuration for library_project."""
from django.contrib import admin
from django.urls import include, path
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView


class APIRootView(APIView):
    """Simple class-based APIView for the root URL and Render health checks."""

    permission_classes = [AllowAny]

    def get(self, request):
        return Response(
            {
                "status": "ok",
                "service": "Library Management REST API",
                "endpoints": {
                    "register": "/api/auth/register/",
                    "login": "/api/auth/login/",
                    "logout": "/api/auth/logout/",
                    "me": "/api/auth/me/",
                    "books": "/api/books/",
                    "book_detail": "/api/books/<id>/",
                    "borrow_book": "/api/books/<id>/borrow/",
                    "return_book": "/api/books/<id>/return/",
                    "my_borrows": "/api/borrows/my/",
                    "admin_users": "/api/admin/users/",
                    "admin_borrows": "/api/admin/borrows/",
                    "django_admin": "/admin/",
                },
            }
        )


urlpatterns = [
    path("", APIRootView.as_view(), name="api-root"),
    path("admin/", admin.site.urls),
    path("api/", include("library.urls")),
]

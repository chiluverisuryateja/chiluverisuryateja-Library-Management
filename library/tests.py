from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Book, BorrowRecord, User


class LibraryAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="reader1",
            password="password123",
            role=User.Role.USER,
        )
        self.admin = User.objects.create_user(
            username="admin1",
            password="password123",
            role=User.Role.ADMIN,
        )
        self.book = Book.objects.create(
            title="Clean Code",
            author="Robert C. Martin",
            isbn="9780132350884",
            quantity=2,
            available=2,
        )

    def test_register_and_login(self):
        reg = self.client.post(
            reverse("auth-register"),
            {"username": "newuser", "password": "secret"},
            format="json",
        )
        self.assertEqual(reg.status_code, status.HTTP_201_CREATED)
        self.assertEqual(reg.data["role"], "user")

        login = self.client.post(
            reverse("auth-login"),
            {"username": "newuser", "password": "secret"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.assertIn("token", login.data)

    def test_user_cannot_add_book_but_admin_can(self):
        self.client.force_authenticate(user=self.user)
        payload = {"title": "Refactoring", "author": "Martin Fowler", "quantity": 3}
        forbidden = self.client.post(reverse("book-list-create"), payload, format="json")
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.admin)
        created = self.client.post(reverse("book-list-create"), payload, format="json")
        self.assertEqual(created.status_code, status.HTTP_201_CREATED)
        self.assertEqual(created.data["available"], 3)

    def test_search_books(self):
        self.client.force_authenticate(user=self.user)
        res = self.client.get(reverse("book-list-create"), {"search": "Clean"})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)

    def test_borrow_duplicate_and_return_flow(self):
        self.client.force_authenticate(user=self.user)

        borrow = self.client.post(reverse("book-borrow", args=[self.book.id]))
        self.assertEqual(borrow.status_code, status.HTTP_201_CREATED)
        self.book.refresh_from_db()
        self.assertEqual(self.book.available, 1)

        dup = self.client.post(reverse("book-borrow", args=[self.book.id]))
        self.assertEqual(dup.status_code, status.HTTP_400_BAD_REQUEST)

        ret = self.client.post(reverse("book-return", args=[self.book.id]))
        self.assertEqual(ret.status_code, status.HTTP_200_OK)
        self.assertEqual(ret.data["status"], BorrowRecord.Status.RETURNED)
        self.book.refresh_from_db()
        self.assertEqual(self.book.available, 2)

    def test_admin_endpoints_restricted(self):
        self.client.force_authenticate(user=self.user)
        self.assertEqual(
            self.client.get(reverse("admin-users")).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.get(reverse("admin-borrows")).status_code,
            status.HTTP_403_FORBIDDEN,
        )

        self.client.force_authenticate(user=self.admin)
        self.assertEqual(
            self.client.get(reverse("admin-users")).status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(
            self.client.get(reverse("admin-borrows")).status_code,
            status.HTTP_200_OK,
        )

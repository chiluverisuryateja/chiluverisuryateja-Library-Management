from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom user model matching the original Library Management roles."""

    class Role(models.TextChoices):
        USER = "user", "User"
        ADMIN = "admin", "Admin"

    role = models.CharField(
        max_length=10,
        choices=Role.choices,
        default=Role.USER,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def is_admin_role(self) -> bool:
        return self.is_superuser or self.role == self.Role.ADMIN

    def save(self, *args, **kwargs):
        if self.is_superuser:
            self.role = self.Role.ADMIN
        super().save(*args, **kwargs)

    class Meta:
        ordering = ["id"]

    def __str__(self) -> str:
        return f"{self.username} ({self.role})"


class Book(models.Model):
    """Book record in the library catalog."""

    title = models.CharField(max_length=255)
    author = models.CharField(max_length=255)
    isbn = models.CharField(max_length=32, unique=True, null=True, blank=True)
    quantity = models.PositiveIntegerField(default=1)
    available = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["id"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(available__lte=models.F("quantity")),
                name="book_available_lte_quantity",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.title} by {self.author}"


class BorrowRecord(models.Model):
    """Tracks book borrowing and returning history for users."""

    class Status(models.TextChoices):
        BORROWED = "borrowed", "Borrowed"
        RETURNED = "returned", "Returned"

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="borrow_records",
    )
    book = models.ForeignKey(
        Book,
        on_delete=models.CASCADE,
        related_name="borrow_records",
    )
    borrow_date = models.DateTimeField(auto_now_add=True)
    return_date = models.DateTimeField(null=True, blank=True)
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.BORROWED,
    )

    class Meta:
        ordering = ["-borrow_date"]
        indexes = [
            models.Index(fields=["user", "book", "status"]),
        ]

    def __str__(self) -> str:
        return f"{self.user.username} -> {self.book.title} ({self.status})"

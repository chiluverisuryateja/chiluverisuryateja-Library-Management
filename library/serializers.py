from django.contrib.auth import authenticate
from rest_framework import serializers

from .models import Book, BorrowRecord, User


class UserSerializer(serializers.ModelSerializer):
    """Read serializer for user details."""

    class Meta:
        model = User
        fields = ["id", "username", "role", "created_at"]
        read_only_fields = fields


class RegisterSerializer(serializers.ModelSerializer):
    """Registration serializer matching original username/password rules."""

    username = serializers.CharField(min_length=3, max_length=150)
    password = serializers.CharField(
        write_only=True,
        min_length=4,
        style={"input_type": "password"},
    )

    class Meta:
        model = User
        fields = ["id", "username", "password", "role"]
        read_only_fields = ["id", "role"]

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists.")
        return value

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["username"],
            password=validated_data["password"],
            role=User.Role.USER,
        )


class LoginSerializer(serializers.Serializer):
    """Serializer for authenticating a user and issuing a DRF token."""

    username = serializers.CharField()
    password = serializers.CharField(
        write_only=True,
        style={"input_type": "password"},
    )

    def validate(self, attrs):
        user = authenticate(
            username=attrs.get("username"),
            password=attrs.get("password"),
        )
        if not user:
            raise serializers.ValidationError("Invalid username or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account is disabled.")
        attrs["user"] = user
        return attrs


class BookSerializer(serializers.ModelSerializer):
    """Serializer for creating, updating, and reading books."""

    class Meta:
        model = Book
        fields = [
            "id",
            "title",
            "author",
            "isbn",
            "quantity",
            "available",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "available", "created_at", "updated_at"]

    def validate_isbn(self, value):
        if value == "":
            return None
        return value

    def create(self, validated_data):
        quantity = validated_data.get("quantity", 1)
        validated_data["available"] = quantity
        return super().create(validated_data)

    def update(self, instance, validated_data):
        new_quantity = validated_data.get("quantity", instance.quantity)
        # Adjust available copies by the quantity delta (same logic as original book_service.py)
        diff = new_quantity - instance.quantity
        new_available = max(0, min(new_quantity, instance.available + diff))
        instance.available = new_available
        return super().update(instance, validated_data)


class BorrowRecordSerializer(serializers.ModelSerializer):
    """Read serializer for borrow records."""

    username = serializers.CharField(source="user.username", read_only=True)
    book_title = serializers.CharField(source="book.title", read_only=True)
    book_author = serializers.CharField(source="book.author", read_only=True)

    class Meta:
        model = BorrowRecord
        fields = [
            "id",
            "user",
            "username",
            "book",
            "book_title",
            "book_author",
            "borrow_date",
            "return_date",
            "status",
        ]
        read_only_fields = fields

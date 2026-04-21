from django.db import models


class FeedbackEntry(models.Model):
    name = models.CharField(max_length=120, blank=True)
    email = models.EmailField(blank=True)
    role = models.CharField(
        max_length=20,
        choices=[("student", "O'quchi"), ("teacher", "O'qituvchi"), ("other", "Boshqa")],
        default="teacher",
    )
    lab_slug = models.CharField(max_length=64, blank=True)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Feedback {self.pk} ({self.role})"


class PageHit(models.Model):
    path = models.CharField(max_length=512)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["path", "created_at"])]

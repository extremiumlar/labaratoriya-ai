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


class ExperimentAttempt(models.Model):
    student_name = models.CharField(max_length=120, blank=True)
    class_name = models.CharField(max_length=80, blank=True)
    group_name = models.CharField(max_length=80, blank=True)
    school_name = models.CharField(max_length=160, blank=True)
    lab_slug = models.CharField(max_length=64)
    score = models.PositiveSmallIntegerField(default=0)
    steps_completed = models.PositiveSmallIntegerField(default=0)
    total_steps = models.PositiveSmallIntegerField(default=0)
    notes = models.CharField(max_length=280, blank=True)
    metrics_json = models.TextField(blank=True, default="")
    quiz_correct_count = models.PositiveSmallIntegerField(default=0)
    quiz_question_count = models.PositiveSmallIntegerField(default=0)
    quiz_items = models.JSONField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["lab_slug", "created_at"]),
            models.Index(fields=["student_name", "created_at"]),
            models.Index(fields=["school_name", "class_name", "group_name", "created_at"]),
        ]

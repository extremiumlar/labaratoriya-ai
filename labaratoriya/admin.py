import json

from django.contrib import admin
from django.utils.html import format_html

from .models import ExperimentAttempt, FeedbackEntry, PageHit


def _parse_grading(obj: ExperimentAttempt) -> dict:
    try:
        data = json.loads(obj.metrics_json or "{}")
        g = data.get("grading")
        return g if isinstance(g, dict) else {}
    except (json.JSONDecodeError, TypeError):
        return {}


@admin.register(FeedbackEntry)
class FeedbackEntryAdmin(admin.ModelAdmin):
    list_display = ("id", "role", "name", "lab_slug", "created_at")
    list_filter = ("role", "created_at")
    search_fields = ("message", "name", "email")


@admin.register(PageHit)
class PageHitAdmin(admin.ModelAdmin):
    list_display = ("id", "path", "created_at")
    date_hierarchy = "created_at"


@admin.register(ExperimentAttempt)
class ExperimentAttemptAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "lab_slug",
        "student_name",
        "school_name",
        "class_name",
        "group_name",
        "score",
        "display_quiz_points",
        "display_gemini_summary_0_100",
        "display_summary_points",
        "quiz_correct_count",
        "quiz_question_count",
        "steps_completed",
        "total_steps",
        "created_at",
    )
    list_filter = ("lab_slug", "school_name", "class_name", "group_name", "created_at")
    search_fields = ("student_name", "school_name", "class_name", "group_name", "notes")
    readonly_fields = ("grading_detail", "metrics_json", "quiz_items", "created_at")

    @admin.display(description="Savollar bali (max 30)")
    def display_quiz_points(self, obj: ExperimentAttempt) -> str:
        g = _parse_grading(obj)
        if g.get("quiz_points") is not None:
            return str(g["quiz_points"])
        if obj.quiz_question_count:
            return str(round((obj.quiz_correct_count / obj.quiz_question_count) * 30, 2))
        return "—"

    @admin.display(description="Gemini xulosa (0–100)")
    def display_gemini_summary_0_100(self, obj: ExperimentAttempt) -> str:
        g = _parse_grading(obj)
        if g.get("gemini_summary_score_0_100") is not None:
            return str(g["gemini_summary_score_0_100"])
        return "—"

    @admin.display(description="Xulosa bali (max 20)")
    def display_summary_points(self, obj: ExperimentAttempt) -> str:
        g = _parse_grading(obj)
        if g.get("summary_points") is not None:
            return str(g["summary_points"])
        return "—"

    @admin.display(description="Baholash (savollar + Gemini)")
    def grading_detail(self, obj: ExperimentAttempt):
        g = _parse_grading(obj)
        if not g:
            return "Bu yozuvda `metrics_json` ichida `grading` yo'q (eski yozuv yoki boshqa lab)."
        try:
            text = json.dumps(g, ensure_ascii=False, indent=2)
        except (TypeError, ValueError):
            return "—"
        return format_html("<pre style='white-space:pre-wrap;font-size:12px'>{}</pre>", text)

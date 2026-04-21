from django.contrib import admin

from .models import FeedbackEntry, PageHit


@admin.register(FeedbackEntry)
class FeedbackEntryAdmin(admin.ModelAdmin):
    list_display = ("id", "role", "name", "lab_slug", "created_at")
    list_filter = ("role", "created_at")
    search_fields = ("message", "name", "email")


@admin.register(PageHit)
class PageHitAdmin(admin.ModelAdmin):
    list_display = ("id", "path", "created_at")
    date_hierarchy = "created_at"

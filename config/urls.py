"""
URL configuration for config project.
"""
from django.contrib import admin
from django.urls import path

from labaratoriya.views import (
    analytics_ping_view,
    feedback_view,
    glossary_view,
    home_view,
    lab_detail_view,
    labs_catalog_view,
    privacy_view,
    save_experiment_view,
    service_worker_view,
    student_stats_api_view,
    student_stats_view,
    teacher_report_view,
)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", home_view, name="home"),
    path("labs/", labs_catalog_view, name="labs_catalog"),
    path("lab/<slug:slug>/", lab_detail_view, name="lab_detail"),
    path("privacy/", privacy_view, name="privacy"),
    path("glossary/", glossary_view, name="glossary"),
    path("feedback/", feedback_view, name="feedback"),
    path("analytics/ping/", analytics_ping_view, name="analytics_ping"),
    path("labs/save-experiment/", save_experiment_view, name="save_experiment"),
    path("stats/student/", student_stats_view, name="student_stats"),
    path("api/stats/student/", student_stats_api_view, name="student_stats_api"),
    path("teacher/stats/", teacher_report_view, name="teacher_stats"),
    path("ym-sw.js", service_worker_view, name="service_worker"),
]

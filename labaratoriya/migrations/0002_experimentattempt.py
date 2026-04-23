from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("labaratoriya", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="ExperimentAttempt",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("student_name", models.CharField(blank=True, max_length=120)),
                ("lab_slug", models.CharField(max_length=64)),
                ("score", models.PositiveSmallIntegerField(default=0)),
                ("steps_completed", models.PositiveSmallIntegerField(default=0)),
                ("total_steps", models.PositiveSmallIntegerField(default=0)),
                ("notes", models.CharField(blank=True, max_length=280)),
                ("metrics_json", models.TextField(blank=True, default="")),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "ordering": ["-created_at"],
                "indexes": [models.Index(fields=["lab_slug", "created_at"], name="labaratoriy_lab_slu_ae8f8d_idx")],
            },
        ),
    ]

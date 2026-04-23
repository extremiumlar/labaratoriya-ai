import json

from django.conf import settings
from django.contrib import messages
from django.contrib.admin.views.decorators import staff_member_required
from django.db.models import Avg, Count, Max
from django.http import Http404, HttpResponse, JsonResponse
from django.shortcuts import redirect, render
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_POST

from .forms import FeedbackForm
from .lab_data import ALL_LABS, get_lab_by_slug
from .models import ExperimentAttempt, FeedbackEntry, PageHit
from .gemini_summary_grade import grade_phet_dc_summary
from .quiz_data import build_quiz_feedback, get_quiz_for_template, grade_lab_quiz


def _clean_text(value, max_len):
    return (value or "")[:max_len].strip()


def _safe_int(value, default=0):
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def _student_stats_payload(*, student_name: str, class_name: str, group_name: str, school_name: str, lab_slug: str):
    student_name = _clean_text(student_name, 120)
    class_name = _clean_text(class_name, 80)
    group_name = _clean_text(group_name, 80)
    school_name = _clean_text(school_name, 160)
    lab_slug = _clean_text(lab_slug, 64) or "phet-circuit-dc"

    if not student_name:
        return {"ok": False, "error": "student_name_required"}

    base = ExperimentAttempt.objects.filter(lab_slug=lab_slug)
    student_rows = base.filter(student_name__iexact=student_name)
    if school_name:
        student_rows = student_rows.filter(school_name__iexact=school_name)
    if class_name:
        student_rows = student_rows.filter(class_name__iexact=class_name)
    if group_name:
        student_rows = student_rows.filter(group_name__iexact=group_name)

    personal = student_rows.aggregate(
        attempts=Count("id"),
        avg_score=Avg("score"),
        best_score=Max("score"),
    )
    latest = student_rows.order_by("-created_at").first()
    personal_block = {
        "student_name": student_name,
        "attempts": int(personal["attempts"] or 0),
        "avg_score": round(float(personal["avg_score"] or 0.0), 2),
        "best_score": int(personal["best_score"] or 0),
        "last_score": int(latest.score) if latest else 0,
        "last_at": latest.created_at.isoformat() if latest else None,
    }

    def _scope_payload(title, scope_qs):
        ranked = list(
            scope_qs.values("student_name")
            .annotate(best_score=Max("score"), avg_score=Avg("score"), attempts=Count("id"))
            .order_by("-best_score", "-avg_score", "-attempts", "student_name")
        )
        student_rank = None
        lower_name = student_name.lower()
        for i, row in enumerate(ranked, start=1):
            if (row.get("student_name") or "").strip().lower() == lower_name:
                student_rank = i
                break
        top = [
            {
                "rank": i + 1,
                "student_name": row.get("student_name") or "Noma'lum",
                "best_score": int(row.get("best_score") or 0),
                "avg_score": round(float(row.get("avg_score") or 0.0), 2),
                "attempts": int(row.get("attempts") or 0),
            }
            for i, row in enumerate(ranked[:5])
        ]
        avg_best = round(
            (
                sum(int(row.get("best_score") or 0) for row in ranked) / len(ranked)
                if ranked
                else 0.0
            ),
            2,
        )
        return {
            "title": title,
            "participants": len(ranked),
            "student_rank": student_rank,
            "avg_best_score": avg_best,
            "top": top,
        }

    school_scope = base
    if school_name:
        school_scope = school_scope.filter(school_name__iexact=school_name)
    class_scope = school_scope
    if class_name:
        class_scope = class_scope.filter(class_name__iexact=class_name)
    group_scope = class_scope
    if group_name:
        group_scope = group_scope.filter(group_name__iexact=group_name)

    return {
        "ok": True,
        "lab_slug": lab_slug,
        "filters": {
            "student_name": student_name,
            "school_name": school_name,
            "class_name": class_name,
            "group_name": group_name,
        },
        "personal": personal_block,
        "scopes": {
            "group": _scope_payload("Guruh reytingi", group_scope),
            "class": _scope_payload("Sinf reytingi", class_scope),
            "school": _scope_payload("Maktab reytingi", school_scope),
        },
    }


def home_view(request):
    return render(request, "labaratoriya/home.html")


def labs_catalog_view(request):
    interactive_count = sum(1 for x in ALL_LABS if x["interactive"])
    q = (request.GET.get("q") or "").strip()
    filter_type = (request.GET.get("type") or "all").strip()
    chapter = (request.GET.get("chapter") or "").strip()

    labs = list(ALL_LABS)
    if filter_type == "interactive":
        labs = [x for x in labs if x["interactive"]]
    elif filter_type == "methodic":
        labs = [x for x in labs if not x["interactive"]]

    if chapter:
        labs = [x for x in labs if x["chapter"] == chapter]

    if q:
        ql = q.lower()
        labs = [
            x
            for x in labs
            if ql in x["title"].lower() or ql in (x.get("goal") or "").lower() or ql in (x.get("chapter") or "").lower()
        ]

    chapters_unique = sorted({x["chapter"] for x in ALL_LABS})

    return render(
        request,
        "labaratoriya/index.html",
        {
            "labs": labs,
            "total_labs": len(ALL_LABS),
            "interactive_count": interactive_count,
            "filtered_count": len(labs),
            "filter_q": q,
            "filter_type": filter_type if filter_type in ("all", "interactive", "methodic") else "all",
            "filter_chapter": chapter,
            "chapters": chapters_unique,
        },
    )


def lab_detail_view(request, slug):
    lab = get_lab_by_slug(slug)
    if not lab:
        raise Http404("Bunday laboratoriya topilmadi.")
    if lab["interactive"]:
        ctx = {"lab": lab, "quiz_questions": get_quiz_for_template(slug)}
        return render(request, f"labaratoriya/{slug}.html", ctx)
    return render(request, "labaratoriya/lab_preview.html", {"lab": lab})


def privacy_view(request):
    return render(request, "labaratoriya/privacy.html")


def glossary_view(request):
    terms = [
        {"term": "Inersiya", "def": "Jismning harakat holatini o'zgartirishga qarshilik ko'rsatish xususiyati."},
        {"term": "Zaryad", "def": "Elektr zaryad — elektr hodisalarni keltirib chiqaradigan fizik kattalik."},
        {"term": "Yorug'lik nuri", "def": "Energiya oqimining tarqalish yo'nalishi bo'yicha chiziq."},
        {"term": "Fokus", "def": "Yig'uvchi linzada parallel nurlar yig'iladigan nuqta."},
        {"term": "Bosim", "def": "Birlik yuzaga tushadigan kuch."},
        {"term": "Elektrlanish", "def": "Jismning elektr zaryadga ega bo'lishi."},
    ]
    return render(request, "labaratoriya/glossary.html", {"terms": terms})


@csrf_protect
def feedback_view(request):
    if request.method == "POST":
        form = FeedbackForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, "Rahmat! Fikringiz qabul qilindi.")
            return redirect("feedback")
    else:
        form = FeedbackForm(initial={"lab_slug": request.GET.get("lab", "")})
    return render(request, "labaratoriya/feedback.html", {"form": form})


@require_POST
@csrf_protect
def analytics_ping_view(request):
    try:
        data = json.loads(request.body.decode("utf-8"))
        path = (data.get("path") or "")[:500]
        if path:
            PageHit.objects.create(path=path)
    except (json.JSONDecodeError, UnicodeDecodeError):
        pass
    return JsonResponse({"ok": True})


@require_POST
def save_experiment_view(request):
    try:
        data = json.loads(request.body.decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({"ok": False, "error": "invalid_json"}, status=400)

    lab_slug = (data.get("lab_slug") or "")[:64].strip()
    if not lab_slug:
        return JsonResponse({"ok": False, "error": "lab_slug_required"}, status=400)

    metrics = data.get("metrics") or {}
    if not isinstance(metrics, dict):
        metrics = {}

    notes_text = _clean_text(data.get("notes"), 280)
    student_name = _clean_text(data.get("student_name"), 120)
    class_name = _clean_text(data.get("class_name"), 80)
    group_name = _clean_text(data.get("group_name"), 80)
    school_name = _clean_text(data.get("school_name"), 160)

    quiz_responses = data.get("quiz_responses")
    if not isinstance(quiz_responses, dict):
        quiz_responses = {}
    graded = grade_lab_quiz(lab_slug, quiz_responses)
    quiz_feedback = build_quiz_feedback(lab_slug, quiz_responses)

    client_score = max(0, min(100, _safe_int(data.get("score"), 0)))
    grading_block = None
    stored_score = client_score
    steps_completed = max(0, min(10, _safe_int(data.get("steps_completed"), 0)))
    total_steps = max(0, min(10, _safe_int(data.get("total_steps"), 0)))

    if lab_slug == "phet-circuit-dc":
        qt = graded["total"]
        qc = graded["correct"]
        completion_ratio = (steps_completed / total_steps) if total_steps else 0.0
        completion_pts = completion_ratio * 50.0
        quiz_pts = (qc / qt * 30.0) if qt else 0.0
        gem = grade_phet_dc_summary(
            notes_text,
            api_key=(getattr(settings, "GEMINI_API_KEY", "") or "").strip(),
            model_name=getattr(settings, "GEMINI_MODEL", "gemini-2.0-flash-lite"),
        )
        summary_pts = (gem["score_0_100"] / 100.0) * 20.0
        stored_score = int(round(min(100.0, completion_pts + quiz_pts + summary_pts)))
        ge = gem.get("error")
        if isinstance(ge, str) and len(ge) > 500:
            ge = ge[:500] + "…"
        gx = gem.get("explain_uz") or ""
        if isinstance(gx, str) and len(gx) > 2000:
            gx = gx[:2000] + "…"
        grading_block = {
            "scheme": "50_completion_30_quiz_20_summary_gemini",
            "completion_steps_done": steps_completed,
            "completion_steps_total": total_steps,
            "completion_ratio": round(completion_ratio, 4),
            "completion_points": round(completion_pts, 2),
            "quiz_correct": qc,
            "quiz_total": qt,
            "quiz_points": round(quiz_pts, 2),
            "summary_points": round(summary_pts, 2),
            "gemini_summary_score_0_100": gem["score_0_100"],
            "gemini_explain_uz": gx,
            "gemini_error": ge,
            "gemini_skipped_api": gem.get("skipped_api"),
            "gemini_used_model": gem.get("used_model"),
            "notes_empty": not bool(notes_text.strip()),
            "final_score": stored_score,
        }
        metrics = {**metrics, "grading": grading_block}

    attempt = ExperimentAttempt.objects.create(
        student_name=student_name,
        class_name=class_name,
        group_name=group_name,
        school_name=school_name,
        lab_slug=lab_slug,
        score=stored_score,
        steps_completed=steps_completed,
        total_steps=total_steps,
        notes=notes_text,
        metrics_json=json.dumps(metrics, ensure_ascii=False)[:6000],
        quiz_correct_count=min(50, max(0, graded["correct"])),
        quiz_question_count=min(50, max(0, graded["total"])),
        quiz_items=graded["items"] if graded["total"] else None,
    )
    payload = {
        "ok": True,
        "attempt_id": attempt.id,
        "quiz_feedback": quiz_feedback,
    }
    if grading_block:
        payload["grading"] = grading_block
    payload["student_stats"] = _student_stats_payload(
        student_name=student_name,
        class_name=class_name,
        group_name=group_name,
        school_name=school_name,
        lab_slug=lab_slug,
    )
    return JsonResponse(payload)


def student_stats_view(request):
    args = {
        "student_name": _clean_text(request.GET.get("student_name"), 120),
        "class_name": _clean_text(request.GET.get("class_name"), 80),
        "group_name": _clean_text(request.GET.get("group_name"), 80),
        "school_name": _clean_text(request.GET.get("school_name"), 160),
        "lab_slug": _clean_text(request.GET.get("lab_slug"), 64) or "phet-circuit-dc",
    }
    stats = _student_stats_payload(**args) if args["student_name"] else None
    return render(request, "labaratoriya/student_stats.html", {"stats": stats, "args": args})


@require_POST
@csrf_protect
def student_stats_api_view(request):
    try:
        data = json.loads(request.body.decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({"ok": False, "error": "invalid_json"}, status=400)
    payload = _student_stats_payload(
        student_name=data.get("student_name"),
        class_name=data.get("class_name"),
        group_name=data.get("group_name"),
        school_name=data.get("school_name"),
        lab_slug=data.get("lab_slug"),
    )
    status_code = 200 if payload.get("ok") else 400
    return JsonResponse(payload, status=status_code)


def service_worker_view(request):
    body = """
const CACHE = 'ym-v4';

self.addEventListener('install', (e) => {
  e.waitUntil(Promise.resolve());
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // PhET route always network-first to avoid stale broken cache.
  if (url.origin === self.location.origin && url.pathname === '/lab/phet-circuit-dc/') {
    e.respondWith(fetch(e.request));
    return;
  }

  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});
""".strip()
    return HttpResponse(body, content_type="application/javascript")


@staff_member_required
def teacher_report_view(request):
    """Admin: oxirgi fikrlar va sahifa murojaatlari."""
    recent = FeedbackEntry.objects.all()[:30]
    hits = PageHit.objects.all()[:50]
    attempts = ExperimentAttempt.objects.all()[:50]
    return render(
        request,
        "labaratoriya/teacher_report.html",
        {"feedback_list": recent, "hits": hits, "attempts": attempts},
    )

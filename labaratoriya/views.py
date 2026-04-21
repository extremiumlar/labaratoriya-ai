import json

from django.contrib import messages
from django.contrib.admin.views.decorators import staff_member_required
from django.http import Http404, HttpResponse, JsonResponse
from django.shortcuts import redirect, render
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_POST

from .forms import FeedbackForm
from .lab_data import ALL_LABS, get_lab_by_slug
from .models import PageHit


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
        return render(request, f"labaratoriya/{slug}.html", {"lab": lab})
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


def service_worker_view(request):
    body = """
const CACHE = 'ym-v1';
self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  e.respondWith(
    fetch(e.request).catch(() => caches.open(CACHE).then((c) => c.match(e.request)))
  );
});
""".strip()
    return HttpResponse(body, content_type="application/javascript")


@staff_member_required
def teacher_report_view(request):
    """Admin: oxirgi fikrlar va sahifa murojaatlari."""
    recent = FeedbackEntry.objects.all()[:30]
    hits = PageHit.objects.all()[:50]
    return render(
        request,
        "labaratoriya/teacher_report.html",
        {"feedback_list": recent, "hits": hits},
    )

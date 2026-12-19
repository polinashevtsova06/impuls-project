from django.contrib import messages
from django.core.paginator import Paginator
from django.shortcuts import get_object_or_404, redirect, render
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_POST

from .forms import ConsultationForm
from .models import Exercise, Service

EXERCISES_PER_PAGE = 6

# значение параметра ?sort= : (поле для order_by, подпись в списке)
SORT_OPTIONS = {
    "name": ("name", "По названию"),
    "short": ("duration_min", "Сначала короткие"),
    "long": ("-duration_min", "Сначала длинные"),
    "new": ("-created_at", "Сначала новые"),
}


def home(request):
    services = Service.objects.all()
    return render(request, "catalog/home.html", {"services": services})


def service_list(request):
    services = Service.objects.all()
    return render(request, "catalog/service_list.html", {"services": services})


def exercise_list(request, service_slug=None):
    service = None
    exercises = Exercise.objects.filter(is_active=True).select_related("service")
    if service_slug:
        service = get_object_or_404(Service, slug=service_slug)
        exercises = exercises.filter(service=service)

    query = request.GET.get("q", "").strip()
    if query:
        exercises = exercises.filter(search_index__contains=query.lower())

    muscle = request.GET.get("muscle", "")
    if muscle in Exercise.MuscleGroup.values:
        exercises = exercises.filter(muscle_group=muscle)
    else:
        muscle = ""

    difficulty = request.GET.get("difficulty", "")
    if difficulty in Exercise.Difficulty.values:
        exercises = exercises.filter(difficulty=difficulty)
    else:
        difficulty = ""

    sort = request.GET.get("sort", "name")
    if sort not in SORT_OPTIONS:
        sort = "name"
    exercises = exercises.order_by(SORT_OPTIONS[sort][0], "pk")

    page = Paginator(exercises, EXERCISES_PER_PAGE).get_page(request.GET.get("page"))

    context = {
        "service": service,
        "page": page,
        "query": query,
        "muscle": muscle,
        "difficulty": difficulty,
        "sort": sort,
        "sort_options": SORT_OPTIONS,
        "muscle_choices": Exercise.MuscleGroup.choices,
        "difficulty_choices": Exercise.Difficulty.choices,
    }
    return render(request, "catalog/exercise_list.html", context)


def exercise_detail(request, slug):
    exercise = get_object_or_404(
        Exercise.objects.select_related("service"), slug=slug, is_active=True
    )
    return render(request, "catalog/exercise_detail.html", {"exercise": exercise})

@require_POST
def consult_request(request):
    form = ConsultationForm(request.POST)
    if form.is_valid():
        form.save()
        messages.success(
            request, "Спасибо! Мы получили заявку и скоро свяжемся с вами в Telegram."
        )
    else:
        for field, errors in form.errors.items():
            label = form.fields[field].label if field in form.fields else ""
            for error in errors:
                messages.error(request, f"{label}: {error}" if label else error)

    next_url = request.POST.get("next", "")
    if next_url and url_has_allowed_host_and_scheme(
        next_url, allowed_hosts={request.get_host()}
    ):
        return redirect(next_url)
    return redirect("catalog:home")
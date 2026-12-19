from django.urls import path

from . import views

app_name = "catalog"

urlpatterns = [
    path("", views.home, name="home"),
    path("services/", views.service_list, name="service_list"),
    path(
        "services/<slug:service_slug>/",
        views.exercise_list,
        name="exercise_list_by_service",
    ),
    path("exercises/", views.exercise_list, name="exercise_list"),
    path("exercises/<slug:slug>/", views.exercise_detail, name="exercise_detail"),
    path("consult/", views.consult_request, name="consult"),
]
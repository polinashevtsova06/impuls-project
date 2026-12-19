from django.core.management.base import BaseCommand

from catalog.models import Exercise, Service

# (название, slug, описание, порядок на сайте)
SERVICES = [
    ("Тренажерный зал", "gym", "Современное оборудование для силовых и кардио-тренировок.", 1),
    ("Бассейн", "pool", "Плавание для здоровья, техники и восстановления.", 2),
    ("Групповые", "group", "Тренировки в группе под руководством тренера.", 3),
    ("Индивидуальные", "personal", "Персональные занятия с тренером под ваши цели.", 4),
]

# slug услуги: [(название, slug, группа мышц, сложность, минуты, описание), ...]
EXERCISES = {
    "gym": [
        ("Жим штанги лёжа", "bench-press", "chest", "intermediate", 20, "Базовое упражнение на грудные мышцы."),
        ("Приседания со штангой", "barbell-squat", "legs", "intermediate", 25, "Базовое упражнение на ноги и ягодицы."),
        ("Становая тяга", "deadlift", "back", "advanced", 25, "Тяжелое базовое упражнение на всю заднюю цепь мышц."),
        ("Тяга верхнего блока", "lat-pulldown", "back", "beginner", 15, "Безопасная тяга для широчайших мышц спины."),
        ("Жим гантелей сидя", "dumbbell-shoulder-press", "shoulders", "intermediate", 15, "Развивает плечевой пояс."),
        ("Сгибания рук с гантелями", "dumbbell-curl", "arms", "beginner", 10, "Простое упражнение на бицепс."),
        ("Скручивания на пресс", "crunches", "abs", "beginner", 10, "Классическое упражнение на мышцы пресса."),
        ("Жим ногами в тренажёре", "leg-press", "legs", "beginner", 15, "Нагрузка на ноги с поддержкой спины."),
    ],
    "pool": [
        ("Плавание кролем", "freestyle-swim", "full_body", "intermediate", 30, "Самый быстрый стиль плавания."),
        ("Плавание брассом", "breaststroke-swim", "full_body", "beginner", 30, "Спокойный стиль для начинающих."),
        ("Плавание на спине", "backstroke-swim", "back", "beginner", 30, "Разгружает позвоночник и укрепляет спину."),
        ("Аквааэробика", "aqua-aerobics", "full_body", "beginner", 45, "Мягкая групповая нагрузка в воде."),
    ],
    "group": [
        ("Круговая тренировка", "circuit-training", "full_body", "intermediate", 45, "Несколько станций упражнений по кругу."),
        ("Стретчинг", "stretching", "full_body", "beginner", 40, "Растяжка для гибкости и восстановления."),
        ("Табата", "tabata", "full_body", "advanced", 30, "Короткие интенсивные интервалы."),
        ("Силовая на ягодицы и ноги", "glutes-legs-group", "glutes", "intermediate", 50, "Групповая силовая тренировка нижней части тела."),
    ],
    "personal": [
        ("Разбор техники приседа", "squat-technique", "legs", "beginner", 60, "Тренер ставит технику и исправляет ошибки."),
        ("Персональная силовая", "personal-strength", "full_body", "intermediate", 60, "Программа под вашу цель и уровень."),
        ("Подготовка к подтягиваниям", "pull-up-prep", "back", "beginner", 45, "Пошаговый план до первой подтягивания."),
        ("Работа над прессом", "abs-workout", "abs", "intermediate", 45, "Индивидуальная программа для мышц кора."),
    ],
}


class Command(BaseCommand):
    help = "Заполняет каталог демонстрационными услугами и упражнениями"

    def handle(self, *args, **options):
        created = 0
        for name, slug, description, position in SERVICES:
            service, _ = Service.objects.get_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "description": description,
                    "position": position,
                },
            )
            for ex_name, ex_slug, muscle, difficulty, minutes, ex_description in EXERCISES[slug]:
                _, is_new = Exercise.objects.get_or_create(
                    slug=ex_slug,
                    defaults={
                        "service": service,
                        "name": ex_name,
                        "muscle_group": muscle,
                        "difficulty": difficulty,
                        "duration_min": minutes,
                        "description": ex_description,
                    },
                )
                created += is_new
        self.stdout.write(self.style.SUCCESS(f"Готово. Новых упражнений: {created}"))
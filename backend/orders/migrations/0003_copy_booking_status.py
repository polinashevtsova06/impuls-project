from django.db import migrations


def copy_status(apps, schema_editor):
    """У старых записей переносим статус записи на ее строки."""
    BookingItem = apps.get_model("orders", "BookingItem")
    for status in ("done", "cancelled"):
        BookingItem.objects.filter(booking__status=status).update(status=status)


class Migration(migrations.Migration):
    dependencies = [
        ("orders", "0002_bookingitem_status"),
    ]

    operations = [
        migrations.RunPython(copy_status, migrations.RunPython.noop),
    ]
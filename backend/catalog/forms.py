from django import forms

from .models import ConsultationRequest


class ConsultationForm(forms.ModelForm):
    class Meta:
        model = ConsultationRequest
        fields = ("last_name", "first_name", "telegram", "service")

    def clean_telegram(self):
        telegram = self.cleaned_data["telegram"].strip()
        if telegram and not telegram.startswith("@"):
            telegram = "@" + telegram
        return telegram
from django import forms

from .models import FeedbackEntry


class FeedbackForm(forms.ModelForm):
    class Meta:
        model = FeedbackEntry
        fields = ["name", "email", "role", "lab_slug", "message"]
        widgets = {
            "name": forms.TextInput(attrs={"placeholder": "Ism (ixtiyoriy)", "class": "form-input"}),
            "email": forms.EmailInput(attrs={"placeholder": "Email (ixtiyoriy)", "class": "form-input"}),
            "role": forms.Select(attrs={"class": "form-input"}),
            "lab_slug": forms.HiddenInput(),
            "message": forms.Textarea(
                attrs={
                    "rows": 5,
                    "placeholder": "Taklif, savol yoki tajriba haqida fikringiz...",
                    "class": "form-input",
                }
            ),
        }

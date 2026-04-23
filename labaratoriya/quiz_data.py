"""Laboratoriya bo'yicha variantli savollar — to'g'ri javoblar va tushuntirishlar faqat serverda.

phet-circuit-dc uchun savollar faqat lampani yoqish laboratoriyasi mavzusi: manba, sim, yopiq zanjir,
lampaning yonishi va PhET modelidagi kuzatuvlar.
"""

from __future__ import annotations

from typing import Any

_PHET_CIRCUIT_DC_QUIZ: list[dict[str, Any]] = [
    {
        "id": "pc_q1",
        "prompt": "Bu laboratoriya mashg'ulotida lampani yoqish uchun zanjir qanday bo'lishi kerak?",
        "options": [
            {"id": "a", "label": "Ochiq (tugallanmagan) bo'lishi ham mumkin"},
            {"id": "b", "label": "Yopiq halqa — manba, sim va lampa uzluksiz ulanishi kerak"},
            {"id": "c", "label": "Faqat manba va lampa bo'lsa kifoya, sim bo'lmasa ham"},
        ],
        "correct_option_id": "b",
        "explain_correct": (
            "Lampadan tok o'tishi uchun manba uchlaridan chiqib lampa filamentiga qaytib keladigan "
            "uzluksiz yo'l — yopiq kontur — bo'lishi kerak; simlar shu yo'lni yopadi."
        ),
        "explain_wrong": {
            "a": (
                "Ochiq konturda halqa tugallanmagan bo'ladi, tok uzluksiz aylanmaydi — lampa "
                "yonish uchun yopiq zanjir shart."
            ),
            "c": (
                "Manba va lampani fizik jihatdan bog'lash uchun sim kerak; aks holda uchlar ochiq "
                "qoladi va zanjir yopilmaydi."
            ),
        },
    },
    {
        "id": "pc_q2",
        "prompt": "Sim uzilib qolsa yoki ulanish ochiq qolsa, lampa ...",
        "options": [
            {"id": "a", "label": "odatda yonmaydi — tok yo'qoladi yoki juda kamayadi"},
            {"id": "b", "label": "har doim avvalgidek yonadi"},
            {"id": "c", "label": "faqat rangi o'zgaradi, tok esa o'zgarmaydi"},
        ],
        "correct_option_id": "a",
        "explain_correct": (
            "Uzilish ochiq kontur paydo qiladi — tok uzluksiz yo'lni topa olmaydi; lampada "
            "yetarli tok bo'lmasa u yonmaydi yoki modelda yorqinlik yo'qoladi."
        ),
        "explain_wrong": {
            "b": (
                "Tok yo'q yoki keskin kamaygan bo'lsa, lampada issiqlik va yorqinlik uchun energiya "
                "yetmaydi — «avvalgidek yonadi» deb bo'lmaydi."
            ),
            "c": (
                "Lampaning yonishi tok bilan bog'liq; ulanish uzilganda oqim yo'qoladi, "
                "shuning uchun faqat rang o'zgarmaydi."
            ),
        },
    },
    {
        "id": "pc_q3",
        "prompt": "Mashg'ulot yo'riqnomasida oddiy lampa-manba sxemasida maydonda odatda kamida nechta sim bo'lagi ishlatiladi?",
        "options": [
            {"id": "a", "label": "Kamida ikkita — har bir uch alohida ulanishi uchun"},
            {"id": "b", "label": "Har doim bittasi yetarli"},
            {"id": "c", "label": "Faqat manba yonida bitta yetadi"},
        ],
        "correct_option_id": "a",
        "explain_correct": (
            "Oddiy sxemada manbaning ikki uchidan biri lampaning bir uchiga, ikkinchisi esa lampaning "
            "ikkinchi uchiga ulanishi uchun alohida sim yo'llari kerak — shuning uchun kamida ikki "
            "sim bo'lagi talab qilinadi."
        ),
        "explain_wrong": {
            "b": (
                "Bitta sim bilan faqat bitta uch ulanadi; ikkinchi uch ochiq qolsa zanjir yopilmaydi "
                "va lampa yonmaydi."
            ),
            "c": (
                "Manba atrofida ulanish yetarli emas — lampaning ikkala uchi ham halqaga kirishi "
                "kerak."
            ),
        },
    },
    {
        "id": "pc_q4",
        "prompt": "Simulyatsiyada lampaning yonishi (yorqinlik) nimani bildiradi?",
        "options": [
            {"id": "a", "label": "Filament orqali tok oqayotganligi va zanjir yopiq ekanligini"},
            {"id": "b", "label": "Faqat lampani maydonga qo'yganimizni"},
            {"id": "c", "label": "Faqat manba turgan joyni"},
        ],
        "correct_option_id": "a",
        "explain_correct": (
            "Modelda lampa yorqinligi tok bilan bog'langan: yopiq zanjirda tok lampadan o'tganda "
            "filament issiydi va nur chiqaradi — demak yonish kuzatuv va tekshiruv uchun asosiy "
            "belgi."
        ),
        "explain_wrong": {
            "b": (
                "Lampani maydonga chiqarish yetmaydi; u manba bilan sim orqali yopiq zanjirga "
                "ulanmaguncha yonmaydi."
            ),
            "c": (
                "Manba joylashuvi o'zi lampani yoqmaydi — muhimi tokning lampa orqali oqishi "
                "va zanjirning yopiq bo'lishi."
            ),
        },
    },
    {
        "id": "pc_q5",
        "prompt": "Batareya uchlaridan biri yoki lampa uchlaridan biri simsiz ochiq qolsa ...",
        "options": [
            {"id": "a", "label": "lampa yonmaydi — yopiq kontur tuzilmagan"},
            {"id": "b", "label": "lampa baribir yonadi, faqat biroz sust"},
            {"id": "c", "label": "tok avtomatik ravishda ikkinchi uchdan o'tadi"},
        ],
        "correct_option_id": "a",
        "explain_correct": (
            "Har bir uch sim bilan bog'lanmaguncha tok yo'li tugallanmaydi; ochiq uch qolsa "
            "zanjir ochiq bo'ladi va lampada yetarli tok bo'lmaydi — yonish bo'lmaydi."
        ),
        "explain_wrong": {
            "b": (
                "Ochiq uch «ozgina» emas, balki to'liq uzilish: tok yo'qoladi, lampa yonmaydi "
                "yoki modelda yorqinlik yo'q."
            ),
            "c": (
                "Tok havoda «o'zi» oʻtmaydi — uzluksiz o'tkazgich yo'lisi (sim) bo'lishi shart."
            ),
        },
    },
]

_QUIZ_REGISTRY: dict[str, list[dict[str, Any]]] = {
    "phet-circuit-dc": _PHET_CIRCUIT_DC_QUIZ,
}


def _option_label(q: dict[str, Any], option_id: str) -> str:
    for o in q.get("options") or []:
        if o.get("id") == option_id:
            return str(o.get("label") or option_id)
    return option_id


def get_quiz_for_template(lab_slug: str) -> list[dict[str, Any]]:
    """Brauzerga faqat savol va variantlar (to'g'riligi va tushuntirishlar yo'q)."""
    raw = _QUIZ_REGISTRY.get(lab_slug) or []
    out = []
    for q in raw:
        out.append(
            {
                "id": q["id"],
                "prompt": q["prompt"],
                "options": [{"id": o["id"], "label": o["label"]} for o in q["options"]],
            }
        )
    return out


def grade_lab_quiz(lab_slug: str, responses: dict[str, Any] | None) -> dict[str, Any]:
    """
    responses: {"pc_q1": "b", ...} — savol id -> tanlangan variant id.
    Bo'sh yoki noto'g'ri javoblar noto'g'ri hisoblanadi.
    """
    raw = _QUIZ_REGISTRY.get(lab_slug) or []
    if not raw:
        return {"correct": 0, "total": 0, "items": []}

    responses = responses if isinstance(responses, dict) else {}
    items = []
    correct_n = 0

    for q in raw:
        qid = q["id"]
        chosen = responses.get(qid)
        if chosen is not None and not isinstance(chosen, str):
            chosen = str(chosen)
        chosen = (chosen or "").strip()[:16]
        ok = chosen == q["correct_option_id"]
        if ok:
            correct_n += 1
        items.append(
            {
                "question_id": qid,
                "selected_option_id": chosen or None,
                "is_correct": ok,
            }
        )

    return {
        "correct": correct_n,
        "total": len(raw),
        "items": items,
    }


def build_quiz_feedback(lab_slug: str, responses: dict[str, Any] | None) -> list[dict[str, Any]]:
    """Saqlashdan keyin mijozga beriladigan batafsil tushuntirishlar (faqat javob bergach)."""
    raw = _QUIZ_REGISTRY.get(lab_slug) or []
    if not raw:
        return []

    responses = responses if isinstance(responses, dict) else {}
    out: list[dict[str, Any]] = []

    for q in raw:
        qid = q["id"]
        raw_chosen = responses.get(qid)
        if raw_chosen is not None and not isinstance(raw_chosen, str):
            raw_chosen = str(raw_chosen)
        chosen = (raw_chosen or "").strip()[:16]
        corr = q["correct_option_id"]
        is_ok = chosen == corr

        item: dict[str, Any] = {
            "question_id": qid,
            "prompt": q["prompt"],
            "is_correct": is_ok,
            "selected_option_id": chosen or None,
            "selected_label": _option_label(q, chosen) if chosen else "",
            "correct_label": _option_label(q, corr),
            "why_correct": (q.get("explain_correct") or "").strip(),
        }

        if not is_ok:
            wrong_map = q.get("explain_wrong") or {}
            if chosen:
                item["why_selected_wrong"] = (wrong_map.get(chosen) or "").strip() or (
                    "Tanlangan javob mavzu bilan mos kelmaydi."
                )
            else:
                item["why_selected_wrong"] = "Javob tanlanmagan."

        out.append(item)

    return out

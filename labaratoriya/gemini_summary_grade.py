"""Gemini API orqali mashg'ulot xulosasini 0–100 oralig'ida baholash (DC lampa laboratoriyasi)."""

from __future__ import annotations

import json
import logging
import re
import time
from typing import Any

logger = logging.getLogger(__name__)

_JSON_BLOCK = re.compile(r"\{[\s\S]*\}")

_EXPLAIN_PRIORITY_KEYS = (
    "explain_uz",
    "tushuntirish",
    "explain",
    "reason",
    "comment",
    "izoh",
    "explanation",
    "reasoning",
    "baholash_asosi",
)

_EXPLAIN_UZ_STRING_RE = re.compile(
    r'"(?:explain_uz|tushuntirish)"\s*:\s*"((?:[^"\\]|\\.)*)"',
    re.DOTALL,
)


def _normalize_explain(val: Any) -> str:
    """Model ba'zan izohni raqam yoki ro'yxat qilib yuborishi mumkin."""
    if val is None:
        return ""
    if isinstance(val, bool):
        return ""
    if isinstance(val, str):
        return val.strip()
    if isinstance(val, (list, tuple)):
        parts = [_normalize_explain(x) for x in val]
        return " ".join(p for p in parts if p).strip()
    if isinstance(val, (int, float)):
        return str(val).strip()
    return str(val).strip()


def _explain_from_dict(data: dict[str, Any]) -> str:
    for key in _EXPLAIN_PRIORITY_KEYS:
        if key in data:
            s = _normalize_explain(data.get(key))
            if s:
                return s
    for k, v in data.items():
        kl = str(k).lower()
        s = _normalize_explain(v)
        if not s or len(s) < 3:
            continue
        if any(
            x in kl
            for x in (
                "explain",
                "tushuntirish",
                "izoh",
                "reason",
                "comment",
                "asos",
                "baholash",
            )
        ):
            return s
        if kl.endswith("_uz") and len(s) >= 8:
            return s
    return ""


def _explain_regex_fallback(raw: str) -> str:
    """JSON butun parse bo'lmasa, ichidagi explain_uz qatorini qo'lda ajratish."""
    m = _EXPLAIN_UZ_STRING_RE.search(raw)
    if not m:
        return ""
    inner = m.group(1).replace("\\n", "\n").replace("\\t", "\t").replace('\\"', '"')
    inner = inner.replace("\\\\", "\\")
    return inner.strip()


def _parse_grade_json(raw: str) -> dict[str, Any]:
    """Gemini JSON: score + o'zbekcha qisqa tushuntirish."""
    if not raw or not raw.strip():
        return {"score": None, "explain_uz": ""}
    stripped = raw.strip()
    data_dict: dict[str, Any] | None = None
    try:
        top = json.loads(stripped)
        if isinstance(top, dict):
            data_dict = top
    except (json.JSONDecodeError, TypeError, ValueError):
        pass
    if data_dict is None:
        m = _JSON_BLOCK.search(stripped)
        if m:
            try:
                inner = json.loads(m.group())
                if isinstance(inner, dict):
                    data_dict = inner
            except (json.JSONDecodeError, TypeError, ValueError):
                pass

    out_score: int | None = None
    explain = ""

    if data_dict is not None:
        if "score" in data_dict:
            s = data_dict["score"]
            if not isinstance(s, bool):
                try:
                    out_score = max(0, min(100, int(round(float(s)))))
                except (TypeError, ValueError):
                    pass
        explain = _explain_from_dict(data_dict)

    if not explain:
        explain = _explain_regex_fallback(stripped)

    if out_score is None:
        out_score = _parse_score_json(stripped)

    return {"score": out_score, "explain_uz": explain[:1500]}


def _parse_score_json(raw: str) -> int | None:
    if not raw:
        return None
    raw = raw.strip()
    try:
        data = json.loads(raw)
        if isinstance(data, dict) and "score" in data:
            s = data["score"]
            if isinstance(s, bool):
                return None
            n = float(s)
            i = int(round(n))
            return max(0, min(100, i))
    except (json.JSONDecodeError, TypeError, ValueError):
        pass
    m = _JSON_BLOCK.search(raw)
    if m:
        try:
            data = json.loads(m.group())
            if isinstance(data, dict) and "score" in data:
                n = float(data["score"])
                i = int(round(n))
                return max(0, min(100, i))
        except (json.JSONDecodeError, TypeError, ValueError):
            pass
    return None


def _extract_response_text(response: Any) -> str:
    """Ba'zan response.text bloklangan/content bo'sh bo'lsa xato beradi — qism-partsdan o'qiydi."""
    try:
        t = getattr(response, "text", None)
        if t:
            return str(t).strip()
    except Exception:
        logger.debug("response.text o'qilmadi", exc_info=True)

    try:
        cands = getattr(response, "candidates", None) or []
        if cands:
            cand = cands[0]
            parts = getattr(getattr(cand, "content", None), "parts", None) or []
            chunks = []
            for p in parts:
                txt = getattr(p, "text", None)
                if txt:
                    chunks.append(txt)
            if chunks:
                return "".join(chunks).strip()
    except Exception:
        logger.debug("candidates orqali o'qilmadi", exc_info=True)

    try:
        prompt_feedback = getattr(response, "prompt_feedback", None)
        if prompt_feedback:
            logger.warning("Gemini prompt_feedback: %s", prompt_feedback)
    except Exception:
        pass

    return ""


def _model_chain(primary: str) -> list[str]:
    """Bepul tierda har bir model uchun kvota alohida bo'lishi mumkin — ketma-ket sinash.

    Tartib: avval 2.x Flash / Flash-Lite, tugasa yoki xato bo'lsa oxirida 1.5 Flash."""
    primary = (primary or "").strip() or "gemini-2.0-flash-lite"
    candidates = [
        primary,
        "gemini-2.0-flash-lite",
        "gemini-2.5-flash-lite",
        "gemini-2.0-flash",
        "gemini-2.5-flash",
        "gemini-1.5-flash",
        "gemini-1.5-flash-8b",
        "gemini-1.5-flash-latest",
    ]
    out: list[str] = []
    for m in candidates:
        if m and m not in out:
            out.append(m)
    return out


def _generate_content_retry(model: Any, prompt: str, gen_cfg: Any) -> Any:
    """429 / quota uchun qisqa kutish bilan qayta urinish."""
    last_exc: BaseException | None = None
    for delay in (0.0, 2.5, 5.0):
        if delay:
            time.sleep(delay)
        try:
            try:
                return model.generate_content(prompt, generation_config=gen_cfg)
            except Exception as exc_json:
                msg = str(exc_json).lower()
                if "429" in str(exc_json) or "quota" in msg:
                    last_exc = exc_json
                    continue
                logger.warning("Gemini JSON rejimi ishlamadi, oddiy chaqiruv: %s", exc_json)
                return model.generate_content(prompt)
        except Exception as exc_plain:
            msg = str(exc_plain).lower()
            if "429" in str(exc_plain) or "quota" in msg:
                last_exc = exc_plain
                continue
            raise
    if last_exc:
        raise last_exc
    raise RuntimeError("generate_content_retry: no response")


def grade_phet_dc_summary(text: str, *, api_key: str | None, model_name: str) -> dict[str, Any]:
    """
    Xulosa matnini 0–100 oralig'ida baholaydi (keyin 20% ga ko'paytiriladi).
    Bo'sh matn — API chaqirmaydi, 0.
    """
    cleaned = (text or "").strip()
    if not cleaned:
        return {"score_0_100": 0, "error": "notes_empty", "skipped_api": True}

    api_key = (api_key or "").strip()
    if not api_key:
        logger.warning("GEMINI_API_KEY yo'q — xulosa qismi 0 baholanadi.")
        return {"score_0_100": 0, "error": "gemini_api_key_missing", "skipped_api": True}

    try:
        import google.generativeai as genai
    except ImportError:
        logger.exception("google-generativeai o'rnatilmagan.")
        return {"score_0_100": 0, "error": "google_generativeai_missing", "skipped_api": True}

    genai.configure(api_key=api_key)

    prompt = f"""Sen fizika fani bo'yicha yordamchi ekspertsan. O'quvchi PhET simulyatsiyasida
«DC elektr zanjirida lampani yoqish» mashg'uloti bo'yicha qisqa xulosa yozgan.

Quyidagi mezonlar bo'yicha umumiy sifatni 0 dan 100 gacha butun son bilan baholang:
- Tajriba maqsadi va kuzatuvlarga moslik (~40 ball)
- Fizika terminlari va aniqlik (~35 ball)
- Ravshanlik va tuzilishi (~25 ball)

Keyin o'zbek tilida 2–5 gap ichida ballni asoslang: qaysi mezon bo'yicha necha ball berilgani va yaxshilanish uchun nima qilish mumkin.

Javob faqat bitta JSON obyekt bo'lsin, boshqa matn yo'q:
{{"score": <butun son 0..100>, "explain_uz": "<o'zbekcha matn>"}}

O'quvchi xulosasi:
---
{cleaned[:2500]}
---
"""

    gen_cfg = genai.types.GenerationConfig(
        temperature=0.2,
        response_mime_type="application/json",
    )

    last_err: str | None = None
    last_raw: str = ""

    for mn in _model_chain(model_name):
        try:
            model = genai.GenerativeModel(mn)
            response = _generate_content_retry(model, prompt, gen_cfg)

            raw_text = _extract_response_text(response)
            last_raw = raw_text

            if not raw_text:
                last_err = f"empty_response ({mn})"
                logger.warning("Gemini bo'sh javob (model=%s)", mn)
                continue

            parsed = _parse_grade_json(raw_text)
            score = parsed.get("score")
            explain_uz = (parsed.get("explain_uz") or "")[:1500]
            if score is None:
                last_err = f"parse_error ({mn})"
                logger.warning("Gemini JSON parse emas (model=%s): %s", mn, raw_text[:400])
                continue

            if not explain_uz.strip():
                logger.warning(
                    "Gemini ball berdi, lekin izoh bo'sh (model=%s): %s",
                    mn,
                    raw_text[:700],
                )

            return {
                "score_0_100": score,
                "explain_uz": explain_uz,
                "error": None,
                "skipped_api": False,
                "used_model": mn,
            }
        except Exception as exc:
            last_err = f"{mn}: {exc!s}"[:400]
            logger.warning("Gemini model %s xatolik: %s", mn, exc)
            continue

    return {
        "score_0_100": 0,
        "error": last_err or "all_models_failed",
        "skipped_api": False,
        "raw_snippet": last_raw[:500] if last_raw else None,
    }

from deep_translator import GoogleTranslator
import re

# Simple heuristic to detect Hindi / Hinglish in roman script
HINGLISH_KEYWORDS = {
    "hai", "ho", "nahi", "kya", "kar", "karta", "ke", "mei", "mein", "aap", "tum",
    "raha", "rahi", "tha", "thi", "hoga", "hogi", "main", "yaha", "waha", "kyon", "kyunki",
    # common roman-hindi terms for status/death
    "amr", "gaye", "gya", "mar", "mar gaya", "mar gaye", "mar gyi"
}

DEVANAGARI_REGEX = re.compile(r"[\u0900-\u097F]")


def _looks_like_hindi(text: str) -> bool:
    # If Devanagari script is present, treat as Hindi
    if DEVANAGARI_REGEX.search(text):
        return True

    # Heuristic checks for common roman-Hindi tokens
    lower = text.lower()
    for kw in HINGLISH_KEYWORDS:
        if f" {kw} " in f" {lower} ":
            return True

    return False


def translate_to_english(text):
    try:
        # First attempt: auto-detect language
        translated = GoogleTranslator(source="auto", target="en").translate(text)

        # If auto detection did not change anything, and the text looks like Hindi/Hinglish,
        # force translation assuming Hindi.
        if translated.strip() == text.strip() and _looks_like_hindi(text):
            translated = GoogleTranslator(source="hi", target="en").translate(text)

        return translated
    except Exception:
        return text
    
# answer_analyzer.py
import re

FILLER_WORDS = [
    "um", "uh", "like", "actually", "basically", "you know",
    "so", "kind of", "sort of", "i mean", "literally", "right"
]

def analyze_answer(answer_text: str, expected_keywords: list[str] = None):
    if not answer_text or not answer_text.strip():
        return {"error": "Empty answer provided"}

    text = answer_text.lower()
    words = re.findall(r"\b[\w']+\b", text)
    total_words = len(words)

    filler_count = 0
    for filler in FILLER_WORDS:
        filler_count += len(re.findall(r"\b" + re.escape(filler) + r"\b", text))

    filler_ratio = filler_count / total_words if total_words > 0 else 0

    # Confidence score: start at 100, subtract for fillers, adjust for length
    confidence_score = 100 - (filler_ratio * 150)
    if total_words < 15:
        confidence_score -= 20  # too short = less confident sounding
    confidence_score = max(0, min(100, round(confidence_score)))

    if total_words < 15:
        length_feedback = "Your answer is quite short — try adding more detail."
    elif total_words > 150:
        length_feedback = "Your answer is a bit long — try to be more concise."
    else:
        length_feedback = "Your answer length is good."
        
    keyword_match_score = None
    matched_keywords = []
    if expected_keywords:
        for kw in expected_keywords:
            if kw.lower() in text:
                matched_keywords.append(kw)
        keyword_match_score = round(
            (len(matched_keywords) / len(expected_keywords)) * 100
        ) if expected_keywords else 0

    return {
        "total_words": total_words,
        "filler_word_count": filler_count,
        "confidence_score": confidence_score,
        "length_feedback": length_feedback,
        "keyword_match_score": keyword_match_score,
        "matched_keywords": matched_keywords
    }
import os
import json
import time
from google import genai
from google.genai import errors
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

MODELS_TO_TRY = ["gemini-3.5-flash", "gemini-2.5-flash"]
MAX_RETRIES = 3
RETRY_DELAY_SECONDS = 2


def _call_gemini_json(prompt: str) -> dict:
    """Shared helper: calls Gemini with retry/fallback, expects JSON back."""
    last_error = None

    for model_name in MODELS_TO_TRY:
        for attempt in range(MAX_RETRIES):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                )
                raw_text = response.text.strip()

                if raw_text.startswith("```"):
                    raw_text = raw_text.split("```")[1]
                    if raw_text.startswith("json"):
                        raw_text = raw_text[4:]
                    raw_text = raw_text.strip()

                return json.loads(raw_text)

            except errors.ServerError as e:
                last_error = e
                if attempt < MAX_RETRIES - 1:
                    time.sleep(RETRY_DELAY_SECONDS * (attempt + 1))
                    continue
                break
            except (json.JSONDecodeError, ValueError) as e:
                last_error = e
                if attempt < MAX_RETRIES - 1:
                    time.sleep(1)
                    continue
                break
            except Exception as e:
                last_error = e
                break

    raise RuntimeError(f"Gemini call failed after all retries. Last error: {last_error}")


def generate_interview_question(role: str, asked_questions: list[str]) -> dict:
    """
    Generates the next interview question for the given role/topic.
    `asked_questions` is the list of questions already asked in this session,
    so Gemini avoids repeating them.
    Returns: {"question": str}
    """
    asked_text = "\n".join(f"- {q}" for q in asked_questions) if asked_questions else "None yet."

    prompt = (
        "You are a friendly but professional technical interviewer conducting a "
        f"mock interview for the role/topic: \"{role}\".\n\n"
        "Questions already asked in this session (do NOT repeat these or close "
        f"variations of them):\n{asked_text}\n\n"
        "Ask exactly ONE new, clear interview question appropriate for a college "
        "student preparing for placements. Keep it concise (1-2 sentences).\n\n"
        "Respond ONLY with valid JSON, no markdown, in this exact structure:\n"
        '{ "question": "string" }'
    )

    result = _call_gemini_json(prompt)
    if "question" not in result:
        raise ValueError("Gemini response missing 'question' field")
    return result


def evaluate_answer(question: str, answer: str) -> dict:
    """
    Evaluates a candidate's answer to an interview question.
    Returns: {"score": int (0-10), "feedback": str, "ideal_answer_summary": str}
    """
    prompt = (
        "You are an experienced technical interviewer evaluating a college "
        "student's answer in a mock interview.\n\n"
        f"Question asked: \"{question}\"\n"
        f"Candidate's answer: \"{answer}\"\n\n"
        "Evaluate the answer and respond ONLY with valid JSON, no markdown, in "
        "this exact structure:\n"
        "{\n"
        '  "score": 0,\n'
        '  "feedback": "string (2-3 sentences, constructive and encouraging, '
        'point out what was good and what could improve)",\n'
        '  "ideal_answer_summary": "string (1-2 sentences on what a strong '
        'answer would include)"\n'
        "}\n\n"
        "score must be an integer from 0 (no answer / completely wrong) to "
        "10 (excellent, complete answer)."
    )

    result = _call_gemini_json(prompt)
    for field in ("score", "feedback", "ideal_answer_summary"):
        if field not in result:
            raise ValueError(f"Gemini response missing '{field}' field")
    return result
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
NUM_QUESTIONS = 5


def generate_questions(topic: str, difficulty: str = "medium") -> list[dict]:
    """
    Generates NUM_QUESTIONS MCQ questions on the given DSA topic using Gemini.
    Returns a list of dicts: {question, options, correctAnswerIndex, explanation}
    """
    prompt = (
         "You are a DSA (Data Structures and Algorithms) exam question setter "
        f"for college students. Generate exactly {NUM_QUESTIONS} multiple choice "
        f"questions on the topic: \"{topic}\", targeted at \"{difficulty}\" "
        "difficulty level.\n\n"
        "Rules:\n"
        f"- ALL {NUM_QUESTIONS} questions must be at \"{difficulty}\" difficulty level\n"
        "- Each question must include a \"difficulty\" field with value exactly "
        f"\"{difficulty}\"\n"
        "- Each question has exactly 4 options\n"
        "- correctAnswerIndex is 0-indexed (0, 1, 2, or 3)\n"
        "- Include a short 1-2 line explanation for the correct answer\n\n"
        "Respond ONLY with valid JSON, no markdown, no preamble, in this exact "
        "structure:\n"
        "{\n"
        '  "questions": [\n'
        "    {\n"
        '      "question": "string",\n'
        '      "options": ["string", "string", "string", "string"],\n'
        '      "correctAnswerIndex": 0,\n'
        '      "explanation": "string",\n'
        '      "difficulty": "easy"\n'
        "    }\n"
        "  ]\n"
        "}"
    )

    last_error = None

    for model_name in MODELS_TO_TRY:
        for attempt in range(MAX_RETRIES):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                )
                raw_text = response.text.strip()

                # Strip accidental markdown fences if the model adds them
                if raw_text.startswith("```"):
                    raw_text = raw_text.split("```")[1]
                    if raw_text.startswith("json"):
                        raw_text = raw_text[4:]
                    raw_text = raw_text.strip()

                parsed = json.loads(raw_text)
                questions = parsed.get("questions", [])

                if not questions:
                    raise ValueError("Gemini returned no questions")

                return questions

            except errors.ServerError as e:
                last_error = e
                if attempt < MAX_RETRIES - 1:
                    time.sleep(RETRY_DELAY_SECONDS * (attempt + 1))
                    continue
                break
            except (json.JSONDecodeError, ValueError) as e:
                # Bad/malformed JSON from the model - retry once more, same model
                last_error = e
                if attempt < MAX_RETRIES - 1:
                    time.sleep(1)
                    continue
                break
            except Exception as e:
                last_error = e
                break

    raise RuntimeError(
        f"Failed to generate questions after trying all models. Last error: {last_error}"
    )
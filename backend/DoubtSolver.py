import os
import time
from google import genai
from google.genai import errors
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

MODELS_TO_TRY = ["gemini-3.5-flash", "gemini-2.5-flash"]
MAX_RETRIES = 3
RETRY_DELAY_SECONDS = 2


def get_doubt_answer(question: str) -> str:
    """Sends a student's DSA question to Gemini and returns a clear answer."""
    prompt = (
        "You are a friendly Data Structures and Algorithms (DSA) tutor for "
        "a college student. Answer the following question clearly and "
        "concisely. Use a short example if it helps. Keep the answer under "
        "150 words.\n\n"
        f"Question: {question}"
    )

    last_error = None

    for model_name in MODELS_TO_TRY:
        for attempt in range(MAX_RETRIES):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                )
                return response.text
            except errors.ServerError as e:
                # 503/UNAVAILABLE or other server-side overload errors
                last_error = e
                if attempt < MAX_RETRIES - 1:
                    time.sleep(RETRY_DELAY_SECONDS * (attempt + 1))  # backoff: 2s, 4s
                    continue
                # all retries for this model exhausted -> try next model
                break
            except Exception as e:
                # Non-retryable error (bad request, auth, etc.) - stop immediately
                last_error = e
                break

    # If everything failed
    return (
        "Sorry, the AI tutor is experiencing high demand right now. "
        "Please try again in a few seconds. "
        f"(Details: {last_error})"
    )
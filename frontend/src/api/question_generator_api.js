const API_BASE = "http://127.0.0.1:8000";

export async function generateQuestions(topic) {
  const response = await fetch(`${API_BASE}/api/generate-questions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic }),
  });

  const data = await response.json();

  if (data.error) {
    throw new Error(data.error);
  }

  return data.questions;
}
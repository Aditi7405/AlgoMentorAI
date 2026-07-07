const API_URL = "http://127.0.0.1:8000";

export async function askDoubt(question) {
  const res = await fetch(`${API_URL}/ask-doubt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Could not get an answer");
  }
  return data.answer;
}
const API_URL = "http://127.0.0.1:8000";

export async function saveProgress({ userId, topicId, score, totalQuestions }) {
  const res = await fetch(`${API_URL}/progress`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: userId,
      topic_id: topicId,
      score,
      total_questions: totalQuestions,
    }),
  });
  if (!res.ok) throw new Error("Could not save progress");
  return res.json();
}

export async function getProgressSummary(userId) {
  const res = await fetch(`${API_URL}/progress/${userId}`);
  if (!res.ok) throw new Error("Could not load progress");
  return res.json();
}
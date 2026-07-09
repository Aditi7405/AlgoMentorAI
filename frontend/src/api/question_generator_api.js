const API_BASE = "http://127.0.0.1:8000";

export async function generateQuestions(topic, userId) {
  const response = await fetch(`${API_BASE}/api/generate-questions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, user_id: userId }),
  });

  const data = await response.json();

  if (data.error) {
    throw new Error(data.error);
  }

  return { questions: data.questions, difficulty: data.difficulty };
}

export async function saveQuizProgress(userId, topicId, score, totalQuestions) {
  const response = await fetch(`${API_BASE}/progress`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: userId,
      topic_id: topicId,
      score,
      total_questions: totalQuestions,
    }),
  });
  return response.json();
}
const API_URL = "http://127.0.0.1:8000";

export async function getAllTopics() {
  const res = await fetch(`${API_URL}/topics`);
  if (!res.ok) throw new Error("Topics ");
  return res.json("Failed to load topics.");
}

export async function getTopicDetail(topicId) {
  const res = await fetch(`${API_URL}/topics/${topicId}`);
  if (!res.ok) throw new Error("Failed to load topic details.");
  return res.json();
}

export async function getTopicQuiz(topicId) {
  const res = await fetch(`${API_URL}/topics/${topicId}/quiz`);
  if (!res.ok) throw new Error("Failed to load the quiz. Please try again later.");
  return res.json();
}
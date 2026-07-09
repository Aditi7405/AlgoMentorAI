const API_BASE = "http://127.0.0.1:8000";

async function postJson(path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (data.error) {
    throw new Error(data.error);
  }
  return data;
}

export async function startInterview(role) {
  return postJson("/api/interview/start", { role });
}

export async function getNextQuestion(role, askedQuestions) {
  return postJson("/api/interview/next-question", {
    role,
    asked_questions: askedQuestions,
  });
}

export async function evaluateAnswer(question, answer) {
  return postJson("/api/interview/evaluate", { question, answer });
}
export async function analyzeAnswerNLP(answerText) {
  const res = await fetch("http://127.0.0.1:8000/ml/analyze-answer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      answer: answerText,
      expected_keywords: []
    })
  });
  if (!res.ok) throw new Error("Analysis failed");
  return res.json();
}
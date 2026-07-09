import { useState, useEffect } from "react";
import { logoutUser } from "../api/auth";
import { getProgressSummary } from "../api/progress";
import ProgressDashboard from "./ProgressDashboard";
import ComplexityAnalyzer from "./ComplexityAnalyzer";
function WeakTopicPredictor() {
  const [topic, setTopic] = useState("arrays");
  const [score, setScore] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(3);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePredict = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `http://127.0.0.1:8000/ml/predict?topic_id=${topic}&score=${score}&total_questions=${totalQuestions}`,
        { method: "GET" }
      );
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setResult({ error: "Prediction failed" });
    }
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-xl shadow p-6 mt-6">
      <h2 className="text-xl font-bold mb-4">AI Weak Topic Predictor</h2>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <input
          className="border p-2 rounded"
          placeholder="Topic (e.g. arrays)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
        <input
          type="number"
          className="border p-2 rounded"
          placeholder="Score"
          value={score}
          onChange={(e) => setScore(e.target.value)}
        />
        <input
          type="number"
          className="border p-2 rounded"
          placeholder="Total Questions"
          value={totalQuestions}
          onChange={(e) => setTotalQuestions(e.target.value)}
        />
      </div>

      <button
        onClick={handlePredict}
        className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
        disabled={loading}
      >
        {loading ? "Predicting..." : "Predict Weak Topic"}
      </button>

      {result && !result.error && (
        <div className="mt-4 p-4 bg-yellow-50 rounded">
          <p>
            <strong>Is Weak Topic:</strong> {result.is_weak_topic ? "Yes" : "No"}
          </p>
          <p>
            <strong>Confidence:</strong> {(result.confidence * 100).toFixed(0)}%
          </p>
        </div>
      )}

      {result?.error && (
        <p className="text-red-500 mt-2">{result.error}</p>
      )}
    </div>
  );
}

export default function Dashboard({
  user,
  onLogout,
  onGoToTopics,
  onGoToVisualizer,
  onGoToDoubtSolver,
  onGoToQuestionGenerator,
  onGoToInterviewSimulator,
  onGoToComplexityAnalyzer
}) {
  const [progress, setProgress] = useState(null);
  const [loadingProgress, setLoadingProgress] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    getProgressSummary(user.id)
      .then(setProgress)
      .catch(() => setProgress(null))
      .finally(() => setLoadingProgress(false));
  }, [user]);

  function handleLogout() {
    logoutUser();
    onLogout();
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header card */}
        <div className="bg-white rounded-2xl shadow-md p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-800">
              Welcome, {user?.name || "Student"} 👋
            </h1>
            <button onClick={handleLogout} className="text-sm text-red-600 hover:underline">
              Logout
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={onGoToTopics}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg px-5 py-2.5 transition"
            >
              Explore DSA Concepts →
            </button>
            <button
              onClick={onGoToVisualizer}
              className="bg-slate-700 hover:bg-slate-800 text-white font-medium rounded-lg px-5 py-2.5 transition"
            >
              Algorithm Visualizer →
            </button>
            <button
              onClick={onGoToDoubtSolver}
              className="bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg px-5 py-2.5 transition">
              Ask AI a Doubt →
            </button>
            <button onClick={onGoToQuestionGenerator} className="bg-purple-600 text-white rounded-lg px-4 py-3 font-medium">
              AI Question Generator →
            </button>
            <button onClick={onGoToInterviewSimulator}
              className="bg-pink-600 text-white rounded-lg py-3 px-4 font-semibold">
              Interview Simulator →
            </button>
            <button
              onClick={onGoToComplexityAnalyzer}
              className="bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg px-5 py-2.5 transition"
            >
              Code Complexity Analyzer →
            </button>
          </div>
        </div>

        {/* Progress card */}
        <div className="bg-white rounded-2xl shadow-md p-8">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Your Progress</h2>

          {loadingProgress && <p className="text-slate-400 text-sm">Loading progress...</p>}

          {!loadingProgress && progress && (
            <>
              <div className="grid sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-slate-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-indigo-600">
                    {progress.topics_completed} / {progress.total_topics}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Topics Completed</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-emerald-600">{progress.average_score}%</p>
                  <p className="text-xs text-slate-500 mt-1">Average Score</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-4 text-center">
                  <p className="text-2xl font-bold text-amber-600">{progress.weak_topics.length}</p>
                  <p className="text-xs text-slate-500 mt-1">Weak Topics</p>
                </div>
              </div>

              {progress.completed_topics.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-slate-700 mb-2">Topic Scores</h3>
                  <div className="space-y-2">
                    {progress.completed_topics.map((t) => (
                      <div
                        key={t.topic_id}
                        className="flex items-center justify-between text-sm bg-slate-50 rounded-lg px-3 py-2"
                      >
                        <span className="text-slate-700">{t.title}</span>
                        <span className="font-medium text-slate-800">
                          {t.score}/{t.total_questions} ({t.percentage}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {progress.weak_topics.length > 0 && (
                <div className="bg-amber-50 text-amber-700 rounded-lg px-4 py-2 text-sm">
                  Needs more practice: {progress.weak_topics.join(", ")}
                </div>
              )}

              {progress.topics_completed === 0 && (
                <p className="text-slate-400 text-sm">
                  No quizzes attempted yet. Try a topic quiz to see your progress here.
                </p>
              )}

              <div className="mt-6">
                <ProgressDashboard progress={progress} />
              </div>
            </>
          )}
        </div>

        {/* AI Weak Topic Predictor */}
        <WeakTopicPredictor />
      </div>
    </div>
  );
}
import { useState } from "react";
import { generateQuestions, saveQuizProgress } from "../api/question_generator_api";

const DSA_TOPICS = [
  "Arrays",
  "Linked List",
  "Stack",
  "Queue",
  "Trees",
  "Graphs",
  "Sorting",
];

export default function QuestionGenerator({ user, onBackToDashboard }) {
  const [selectedTopic, setSelectedTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [questions, setQuestions] = useState([]);
  const [difficulty, setDifficulty] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const effectiveTopic = customTopic.trim() || selectedTopic;

  const handleGenerate = async () => {
    if (!effectiveTopic) {
      setError("Please select or type a topic first.");
      return;
    }
    setError("");
    setLoading(true);
    setQuestions([]);
    setSelectedAnswers({});
    setSubmitted(false);
    setDifficulty("");

    try {
      const result = await generateQuestions(effectiveTopic, user?.id);
      setQuestions(result.questions);
      setDifficulty(result.difficulty);
    } catch (err) {
      setError(
        "Couldn't generate questions right now (the AI model may be busy). Please try again."
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionIndex, optionIndex) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const score = questions.reduce((acc, q, index) => {
    return selectedAnswers[index] === q.correctAnswerIndex ? acc + 1 : acc;
  }, 0);

  const handleSubmitQuiz = async () => {
    setSubmitted(true);
    if (!user?.id) return;

    setSaving(true);
    try {
      const topicIdNormalized = effectiveTopic.toLowerCase().trim().replace(/\s+/g, "_");
      await saveQuizProgress(user.id, topicIdNormalized, score, questions.length);
    } catch (err) {
      console.error("Failed to save progress:", err);
    } finally {
      setSaving(false);
    }
  };

  const difficultyColors = {
    easy: "bg-green-100 text-green-700",
    medium: "bg-yellow-100 text-yellow-700",
    hard: "bg-red-100 text-red-700",
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <button onClick={onBackToDashboard} className="text-indigo-600 mb-4">
        ← Dashboard
      </button>

      <h1 className="text-2xl font-bold mb-4">AI Question Generator</h1>

      <div className="flex flex-col gap-3 mb-6">
        <label className="text-sm font-medium">Choose a topic</label>
        <select
          className="border rounded-lg p-2"
          value={selectedTopic}
          onChange={(e) => {
            setSelectedTopic(e.target.value);
            setCustomTopic("");
          }}
        >
          <option value="">-- Select a DSA topic --</option>
          {DSA_TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>

        <label className="text-sm font-medium">
          Or type your own topic
        </label>
        <input
          type="text"
          placeholder="e.g. Binary Search, Heaps, Hashing..."
          className="border rounded-lg p-2"
          value={customTopic}
          onChange={(e) => setCustomTopic(e.target.value)}
        />

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="bg-indigo-600 text-white rounded-lg py-2 px-4 mt-2 disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate 5 Questions"}
        </button>

        {error && <p className="text-red-600 text-sm">{error}</p>}
      </div>

      {difficulty && (
        <div className="mb-4">
          <span
            className={`text-sm font-medium px-3 py-1 rounded-full ${difficultyColors[difficulty] || "bg-gray-100 text-gray-700"}`}
          >
            Difficulty: {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}{" "}
            {user?.id ? "(based on your past performance)" : "(default)"}
          </span>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {questions.map((q, index) => (
          <div key={index} className="border rounded-xl p-4 shadow-sm">
            <p className="font-semibold mb-3">
              {index + 1}. {q.question}
            </p>
            <div className="flex flex-col gap-2">
              {q.options.map((opt, optIndex) => {
                const isSelected = selectedAnswers[index] === optIndex;
                const isCorrect = optIndex === q.correctAnswerIndex;

                let optionStyle = "";
                if (submitted) {
                  if (isCorrect) {
                    optionStyle = "bg-green-100 border-green-500";
                  } else if (isSelected && !isCorrect) {
                    optionStyle = "bg-red-100 border-red-500";
                  }
                } else if (isSelected) {
                  optionStyle = "bg-indigo-50 border-indigo-500";
                }

                return (
                  <button
                    key={optIndex}
                    onClick={() => handleSelectOption(index, optIndex)}
                    className={`text-left border rounded-lg p-2 ${optionStyle}`}
                  >
                    {String.fromCharCode(65 + optIndex)}. {opt}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <p className="text-sm text-gray-600 mt-3">{q.explanation}</p>
            )}
          </div>
        ))}

        {questions.length > 0 && !submitted && (
          <button
            onClick={handleSubmitQuiz}
            className="bg-emerald-600 text-white rounded-lg py-2 px-4"
          >
            Submit Quiz
          </button>
        )}

        {submitted && (
          <div className="bg-indigo-50 rounded-xl p-4 text-center">
            <p className="text-lg font-semibold">
              Score: {score} / {questions.length}
            </p>
            {saving && <p className="text-sm text-gray-500">Saving progress...</p>}
            {!user?.id && (
              <p className="text-sm text-gray-500 mt-1">
                (Login to save progress and get adaptive difficulty next time)
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
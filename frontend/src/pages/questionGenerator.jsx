import { useState } from "react";
import { generateQuestions } from "../api/question_generator_api";
const DSA_TOPICS = [
  "Arrays",
  "Linked List",
  "Stack",
  "Queue",
  "Trees",
  "Graphs",
  "Sorting",
];

export default function QuestionGenerator({ onBackToDashboard }) {
  const [selectedTopic, setSelectedTopic] = useState("");
  const [customTopic, setCustomTopic] = useState("");
  const [questions, setQuestions] = useState([]);
  const [revealedIndices, setRevealedIndices] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const effectiveTopic = customTopic.trim() || selectedTopic;

  const handleGenerate = async () => {
    if (!effectiveTopic) {
      setError("Please select or type a topic first.");
      return;
    }
    setError("");
    setLoading(true);
    setQuestions([]);
    setRevealedIndices({});

    try {
      const result = await generateQuestions(effectiveTopic);
      setQuestions(result);
    } catch (err) {
      setError(
        "Couldn't generate questions right now (the AI model may be busy). Please try again."
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleReveal = (index) => {
    setRevealedIndices((prev) => ({ ...prev, [index]: !prev[index] }));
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

      <div className="flex flex-col gap-4">
        {questions.map((q, index) => (
          <div key={index} className="border rounded-xl p-4 shadow-sm">
            <p className="font-semibold mb-3">
              {index + 1}. {q.question}
            </p>
            <div className="flex flex-col gap-2">
              {q.options.map((opt, optIndex) => {
                const isRevealed = revealedIndices[index];
                const isCorrect = optIndex === q.correctAnswerIndex;
                return (
                  <div
                    key={optIndex}
                    className={`border rounded-lg p-2 ${
                      isRevealed && isCorrect
                        ? "bg-green-100 border-green-500"
                        : ""
                    }`}
                  >
                    {String.fromCharCode(65 + optIndex)}. {opt}
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => toggleReveal(index)}
              className="text-indigo-600 text-sm mt-3 underline"
            >
              {revealedIndices[index] ? "Hide answer" : "Show answer"}
            </button>
            {revealedIndices[index] && (
              <p className="text-sm text-gray-600 mt-2">{q.explanation}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
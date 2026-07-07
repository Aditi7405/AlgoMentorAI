import { useState } from "react";
import { askDoubt } from "../api/doubt_solver";

export default function DoubtSolver({ onBackToDashboard }) {
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState([]); // [{question, answer}]
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAsk() {
    if (!question.trim() || isLoading) return;

    const currentQuestion = question;
    setQuestion("");
    setError("");
    setIsLoading(true);

    try {
      const answer = await askDoubt(currentQuestion);
      setChatHistory((prev) => [...prev, { question: currentQuestion, answer }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-800">AI Doubt Solver</h1>
          <button onClick={onBackToDashboard} className="text-sm text-indigo-600 hover:underline">
            ← Dashboard
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 mb-4 min-h-[300px] max-h-[500px] overflow-y-auto">
          {chatHistory.length === 0 && (
            <p className="text-slate-400 text-sm text-center mt-10">
              Ask any DSA question — e.g. "What is the difference between a Stack and a Queue?"
            </p>
          )}

          {chatHistory.map((entry, idx) => (
            <div key={idx} className="mb-5">
              <div className="bg-indigo-50 text-indigo-800 rounded-lg px-4 py-2 mb-2 inline-block max-w-full">
                <p className="text-sm font-medium">You: {entry.question}</p>
              </div>
              <div className="bg-slate-100 text-slate-700 rounded-lg px-4 py-3 whitespace-pre-line text-sm">
                {entry.answer}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="bg-slate-100 text-slate-400 rounded-lg px-4 py-3 text-sm">
              Thinking...
            </div>
          )}
        </div>

        {error && <p className="text-red-600 text-sm mb-2">{error}</p>}

        <div className="flex items-end gap-2">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your DSA question here..."
            rows={2}
            className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
          <button
            onClick={handleAsk}
            disabled={isLoading || !question.trim()}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
          >
            Ask
          </button>
        </div>
      </div>
    </div>
  );
}
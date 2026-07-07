import { useState, useEffect } from "react";
import { getAllTopics } from "../api/topics";

export default function Topics({ onSelectTopic, onBackToDashboard }) {
  const [topics, setTopics] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllTopics()
      .then((data) => setTopics(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-800">DSA Topics</h1>
          <button
            onClick={onBackToDashboard}
            className="text-sm text-indigo-600 hover:underline"
          >
            ← Dashboard
          </button>
        </div>

        {loading && <p className="text-slate-500">Loading topics...</p>}
        {error && <p className="text-red-600">{error}</p>}

        <div className="grid sm:grid-cols-2 gap-4">
          {topics.map((topic) => (
            <button
              key={topic.id}
              onClick={() => onSelectTopic(topic.id)}
              className="bg-white rounded-2xl shadow-sm hover:shadow-md transition p-6 text-left border border-slate-200"
            >
              <h2 className="text-lg font-semibold text-slate-800">{topic.title}</h2>
              <p className="text-sm text-slate-400 mt-1">View theory, example, and quiz</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
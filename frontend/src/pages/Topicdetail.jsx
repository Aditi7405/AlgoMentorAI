import { useState, useEffect } from "react";
import { getTopicDetail, getTopicQuiz } from "../api/topics";
import { saveProgress } from "../api/progress";

export default function TopicDetail({ topicId, user, onBackToTopics }) {
  const [topic, setTopic] = useState(null);
  const [quiz, setQuiz] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  useEffect(() => {
    setLoading(true);
    setShowResults(false);
    setSelectedAnswers({});
    setSaveStatus("");

    Promise.all([getTopicDetail(topicId), getTopicQuiz(topicId)])
      .then(([topicData, quizData]) => {
        setTopic(topicData);
        setQuiz(quizData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [topicId]);

  function handleSelectAnswer(questionIndex, option) {
    if (showResults) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: option }));
  }

  async function handleSubmitQuiz() {
    setShowResults(true);

    const finalScore = quiz.reduce(
      (count, q, i) => (selectedAnswers[i] === q.answer ? count + 1 : count),
      0
    );

    if (user?.id) {
      setSaveStatus("saving");
      try {
        await saveProgress({
          userId: user.id,
          topicId: topic.id,
          score: finalScore,
          totalQuestions: quiz.length,
        });
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    }
  }

  const score = quiz.reduce(
    (count, q, i) => (selectedAnswers[i] === q.answer ? count + 1 : count),
    0
  );

  function difficultyStyle(difficulty) {
    if (difficulty === "Easy") return "bg-green-100 text-green-700";
    if (difficulty === "Medium") return "bg-amber-100 text-amber-700";
    return "bg-red-100 text-red-700";
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading...</div>;
  }

  if (error) {
    return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <button onClick={onBackToTopics} className="text-sm text-indigo-600 hover:underline mb-4">
          Back to All Topics
        </button>

        <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
          <h1 className="text-2xl font-bold text-slate-800 mb-4">{topic.title}</h1>

          <h3 className="font-semibold text-slate-700 mb-1">Theory</h3>
          <p className="text-slate-600 mb-4 whitespace-pre-line">{topic.theory}</p>

          <h3 className="font-semibold text-slate-700 mb-1">Example</h3>
          <pre className="bg-slate-100 rounded-lg p-3 text-sm text-slate-700 whitespace-pre-line mb-4">
            {topic.example}
          </pre>

          <h3 className="font-semibold text-slate-700 mb-1">Time Complexity</h3>
          <ul className="text-sm text-slate-600 space-y-1 mb-4">
            <li>Access: {topic.complexity.access}</li>
            <li>Search: {topic.complexity.search}</li>
            <li>Insertion: {topic.complexity.insertion}</li>
            <li>Deletion: {topic.complexity.deletion}</li>
          </ul>

          {topic.practice_links && topic.practice_links.length > 0 && (
            <div>
              <h3 className="font-semibold text-slate-700 mb-2">Practice this topic</h3>
              <div className="space-y-2">
                {topic.practice_links.map(function (link, idx) {
                  return (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between border border-slate-200 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 transition"
                    >
                      <span className="text-slate-700">
                        {link.title} <span className="text-slate-400">- {link.platform}</span>
                      </span>
                      <span className={"text-xs px-2 py-0.5 rounded-full font-medium " + difficultyStyle(link.difficulty)}>
                        {link.difficulty}
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-8">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Quiz</h2>

          {showResults && (
            <div className="bg-indigo-50 text-indigo-700 rounded-lg px-4 py-2 mb-4 font-medium">
              Your score: {score} / {quiz.length}
              {saveStatus === "saving" && <span className="ml-2 text-xs text-slate-400">(saving...)</span>}
              {saveStatus === "saved" && <span className="ml-2 text-xs text-green-600">saved to your progress</span>}
              {saveStatus === "error" && <span className="ml-2 text-xs text-red-500">(could not save)</span>}
            </div>
          )}

          {quiz.map((q, qIndex) => (
            <div key={qIndex} className="mb-6">
              <p className="font-medium text-slate-800 mb-2">
                {qIndex + 1}. {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((option) => {
                  const isSelected = selectedAnswers[qIndex] === option;
                  const isCorrect = option === q.answer;

                  let style = "border-slate-300";
                  if (showResults && isSelected && isCorrect) style = "border-green-500 bg-green-50";
                  if (showResults && isSelected && !isCorrect) style = "border-red-500 bg-red-50";
                  if (showResults && !isSelected && isCorrect) style = "border-green-500";
                  if (!showResults && isSelected) style = "border-indigo-500 bg-indigo-50";

                  return (
                    <button
                      key={option}
                      onClick={() => handleSelectAnswer(qIndex, option)}
                      className={"w-full text-left border rounded-lg px-3 py-2 text-sm transition " + style}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {!showResults && (
            <button
              onClick={handleSubmitQuiz}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg py-2.5 transition"
            >
              Submit Quiz
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
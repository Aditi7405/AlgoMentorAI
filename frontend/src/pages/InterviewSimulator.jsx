import { useState, useRef } from "react";
import {
  startInterview,
  getNextQuestion,
  evaluateAnswer,
  analyzeAnswerNLP,
} from "../api/interview_api";

const ROLES = [
  "Software Engineer - DSA Round",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
];

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

export default function InterviewSimulator({ onBackToDashboard }) {
  const [stage, setStage] = useState("setup"); // setup | interview | finished
  const [role, setRole] = useState(ROLES[0]);
  const [customRole, setCustomRole] = useState("");

  const [currentQuestion, setCurrentQuestion] = useState("");
  const [askedQuestions, setAskedQuestions] = useState([]);
  const [answer, setAnswer] = useState("");
  const [isListening, setIsListening] = useState(false);

  const [feedback, setFeedback] = useState(null); // {score, feedback, ideal_answer_summary}
  const [history, setHistory] = useState([]); // [{question, answer, score, feedback}]

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);

  const effectiveRole = customRole.trim() || role;

  const speak = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  };

  const handleStart = async () => {
    setError("");
    setLoading(true);
    try {
      const result = await startInterview(effectiveRole);
      setCurrentQuestion(result.question);
      setAskedQuestions([result.question]);
      setStage("interview");
      speak(result.question);
    } catch (err) {
      setError("Couldn't start the interview right now. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartListening = () => {
    if (!SpeechRecognition) {
      setError(
        "Voice input isn't supported in this browser. Please type your answer instead."
      );
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleStopListening = () => {
    recognitionRef.current?.stop();
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      setError("Please give an answer before submitting.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const result = await evaluateAnswer(currentQuestion, answer);

      let nlpAnalysis = null;
      try {
        nlpAnalysis = await analyzeAnswerNLP(answer);
      } catch (nlpErr) {
        console.error("NLP analysis failed:", nlpErr);
      }

      const combinedResult = { ...result, nlpAnalysis };
      setFeedback(combinedResult);
      setHistory((prev) => [
        ...prev,
        { question: currentQuestion, answer, ...combinedResult },
      ]);
    } catch (err) {
      setError("Couldn't evaluate the answer right now. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  const handleNextQuestion = async () => {
    setError("");
    setLoading(true);
    setFeedback(null);
    setAnswer("");
    try {
      const result = await getNextQuestion(effectiveRole, askedQuestions);
      setCurrentQuestion(result.question);
      setAskedQuestions((prev) => [...prev, result.question]);
      speak(result.question);
    } catch (err) {
      setError("Couldn't fetch the next question. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => {
    window.speechSynthesis?.cancel();
    setStage("finished");
  };

  const averageScore =
    history.length > 0
      ? (
          history.reduce((sum, h) => sum + h.score, 0) / history.length
        ).toFixed(1)
      : 0;

  // ---------- Setup stage ----------
  if (stage === "setup") {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <button onClick={onBackToDashboard} className="text-indigo-600 mb-4">
          ← Dashboard
        </button>
        <h1 className="text-2xl font-bold mb-4">AI Interview Simulator</h1>

        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium">Choose a role/topic</label>
          <select
            className="border rounded-lg p-2"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setCustomRole("");
            }}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <label className="text-sm font-medium">Or type your own</label>
          <input
            type="text"
            placeholder="e.g. Machine Learning Engineer"
            className="border rounded-lg p-2"
            value={customRole}
            onChange={(e) => setCustomRole(e.target.value)}
          />

          <button
            onClick={handleStart}
            disabled={loading}
            className="bg-indigo-600 text-white rounded-lg py-2 px-4 mt-2 disabled:opacity-50"
          >
            {loading ? "Starting..." : "Start Interview"}
          </button>

          {error && <p className="text-red-600 text-sm">{error}</p>}
          {!SpeechRecognition && (
            <p className="text-yellow-600 text-sm">
              Note: Voice input isn't supported in this browser. You'll be
              able to type your answers instead.
            </p>
          )}
        </div>
      </div>
    );
  }

  // ---------- Finished stage ----------
  if (stage === "finished") {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <button onClick={onBackToDashboard} className="text-indigo-600 mb-4">
          ← Dashboard
        </button>
        <h1 className="text-2xl font-bold mb-2">Interview Complete</h1>
        <p className="text-lg mb-6">
          Average Score: <span className="font-semibold">{averageScore} / 10</span>{" "}
          across {history.length} question{history.length !== 1 ? "s" : ""}
        </p>

        <div className="flex flex-col gap-4">
          {history.map((h, i) => (
            <div key={i} className="border rounded-xl p-4 shadow-sm">
              <p className="font-semibold mb-1">
                Q{i + 1}: {h.question}
              </p>
              <p className="text-sm text-gray-600 mb-2">
                Your answer: {h.answer}
              </p>
              <p className="text-sm mb-1">
                Score: <span className="font-medium">{h.score} / 10</span>
              </p>
              <p className="text-sm text-gray-700 mb-1">{h.feedback}</p>
              <p className="text-sm text-gray-500 italic mb-2">
                Ideal answer: {h.ideal_answer_summary}
              </p>

              {h.nlpAnalysis && !h.nlpAnalysis.error && (
                <div className="bg-pink-50 rounded-lg p-3 mt-2">
                  <p className="text-xs font-semibold mb-1">🎯 Speech Analysis</p>
                  <p className="text-xs text-gray-700">
                    Confidence: {h.nlpAnalysis.confidence_score}% ·
                    Filler Words: {h.nlpAnalysis.filler_word_count} ·
                    Total Words: {h.nlpAnalysis.total_words}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            setStage("setup");
            setHistory([]);
            setAskedQuestions([]);
            setCurrentQuestion("");
            setFeedback(null);
            setAnswer("");
          }}
          className="bg-indigo-600 text-white rounded-lg py-2 px-4 mt-6"
        >
          Start a New Interview
        </button>
      </div>
    );
  }

  // ---------- Interview stage ----------
  return (
    <div className="max-w-2xl mx-auto p-6">
      <button onClick={onBackToDashboard} className="text-indigo-600 mb-4">
        ← Dashboard
      </button>
      <h1 className="text-2xl font-bold mb-1">AI Interview Simulator</h1>
      <p className="text-sm text-gray-500 mb-4">
        Role: {effectiveRole} · Question {askedQuestions.length}
      </p>

      <div className="border rounded-xl p-4 shadow-sm mb-4">
        <div className="flex justify-between items-start gap-2">
          <p className="font-medium">{currentQuestion}</p>
          <button
            onClick={() => speak(currentQuestion)}
            className="text-indigo-600 text-sm whitespace-nowrap"
            title="Hear question again"
          >
            🔊 Replay
          </button>
        </div>
      </div>

      {!feedback && (
        <div className="flex flex-col gap-3">
          <textarea
            className="border rounded-lg p-2 min-h-[100px]"
            placeholder="Type your answer, or use the mic button to speak..."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />

          <div className="flex gap-2">
            {SpeechRecognition && (
              <button
                onClick={isListening ? handleStopListening : handleStartListening}
                className={`rounded-lg py-2 px-4 ${
                  isListening
                    ? "bg-red-600 text-white"
                    : "bg-gray-200 text-gray-800"
                }`}
              >
                {isListening ? "⏹ Stop" : "🎤 Speak"}
              </button>
            )}
            <button
              onClick={handleSubmitAnswer}
              disabled={loading}
              className="bg-indigo-600 text-white rounded-lg py-2 px-4 disabled:opacity-50"
            >
              {loading ? "Evaluating..." : "Submit Answer"}
            </button>
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}
        </div>
      )}
{feedback && (
        <div className="flex flex-col gap-3">
          <div className="border rounded-xl p-4 shadow-sm bg-indigo-50">
            <p className="font-semibold mb-1">
              Score: {feedback.score} / 10
            </p>
            <p className="text-sm text-gray-700 mb-2">{feedback.feedback}</p>
            <p className="text-sm text-gray-500 italic">
              Ideal answer: {feedback.ideal_answer_summary}
            </p>
          </div>

          {feedback.nlpAnalysis && !feedback.nlpAnalysis.error && (
            <div className="border rounded-xl p-4 shadow-sm bg-pink-50">
              <p className="font-semibold mb-2">🎯 AI Speech Analysis</p>
              <p className="text-sm text-gray-700">
                Confidence Score:{" "}
                <span className="font-medium">
                  {feedback.nlpAnalysis.confidence_score}%
                </span>
              </p>
              <p className="text-sm text-gray-700">
                Filler Words Used:{" "}
                <span className="font-medium">
                  {feedback.nlpAnalysis.filler_word_count}
                </span>
              </p>
              <p className="text-sm text-gray-700">
                Total Words:{" "}
                <span className="font-medium">
                  {feedback.nlpAnalysis.total_words}
                </span>
              </p>
              <p className="text-sm text-gray-600 italic mt-1">
                {feedback.nlpAnalysis.length_feedback}
              </p>
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleNextQuestion}
              disabled={loading}
              className="bg-indigo-600 text-white rounded-lg py-2 px-4 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Next Question →"}
            </button>
            <button
              onClick={handleFinish}
              className="bg-gray-200 text-gray-800 rounded-lg py-2 px-4"
            >
              Finish Interview
            </button>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
        </div>
      )}
    </div>
  );
}
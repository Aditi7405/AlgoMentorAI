import { useState } from "react";

export default function ComplexityAnalyzer({ onBackToDashboard }) {
  const [code, setCode] = useState("");
  const [ruleResult, setRuleResult] = useState(null);
  const [mlResult, setMlResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError("Pehle kuch code paste kar.");
      return;
    }
    setError("");
    setLoading(true);
    setRuleResult(null);
    setMlResult(null);

    try {
      const [ruleRes, mlRes] = await Promise.all([
        fetch("http://127.0.0.1:8000/ml/analyze-complexity", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        }),
        fetch("http://127.0.0.1:8000/ml/analyze-complexity-ml", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        }),
      ]);

      const ruleData = await ruleRes.json();
      const mlData = await mlRes.json();

      setRuleResult(ruleData);
      setMlResult(mlData);
    } catch (err) {
      console.error(err);
      setError("Analysis failed. Backend chal raha hai check kar le.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <button onClick={onBackToDashboard} className="text-indigo-600 mb-4">
        ← Dashboard
      </button>

      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-4">
          AI Code Complexity Analyzer
        </h2>

        <textarea
          className="border p-3 rounded-lg w-full font-mono text-sm"
          rows={10}
          placeholder="write your python code here (DSA solution)..."
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg px-5 py-2.5 mt-4 disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Analyze Complexity"}
        </button>

        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

        {(ruleResult || mlResult) && !ruleResult?.error && (
          <div className="grid md:grid-cols-2 gap-4 mt-6">
            {/* Rule-based card */}
            <div className="bg-slate-50 rounded-xl p-5">
              <h3 className="font-semibold text-slate-700 mb-3">
                📐 Rule-based Analysis
              </h3>
              <p className="text-sm mb-1">
                <strong>Time:</strong> {ruleResult?.time_complexity}
              </p>
              <p className="text-xs text-slate-500 mb-3">{ruleResult?.time_note}</p>
              <p className="text-sm mb-1">
                <strong>Space:</strong> {ruleResult?.space_complexity}
              </p>
              <p className="text-xs text-slate-500 mb-3">{ruleResult?.space_note}</p>
              <div className="mt-3">
                <p className="text-sm font-semibold mb-1">Suggestions:</p>
                <ul className="text-xs text-slate-600 list-disc list-inside space-y-1">
                  {ruleResult?.suggestions?.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* ML-based card */}
            <div className="bg-indigo-50 rounded-xl p-5">
              <h3 className="font-semibold text-slate-700 mb-3">
                🤖 ML Model Prediction
              </h3>
              <p className="text-2xl font-bold text-indigo-700">
                {mlResult?.predicted_complexity}
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Confidence: {mlResult?.confidence}%
              </p>

              <div className="mt-4 text-xs text-slate-600 space-y-1">
                <p>Loops detected: {mlResult?.features_detected?.num_loops}</p>
                <p>Max nesting depth: {mlResult?.features_detected?.max_loop_depth}</p>
                <p>
                  Recursion:{" "}
                  {mlResult?.features_detected?.has_recursion ? "Yes" : "No"}
                </p>
                <p>
                  Extra data structures used:{" "}
                  {mlResult?.features_detected?.uses_extra_structure ? "Yes" : "No"}
                </p>
              </div>
            </div>
          </div>
        )}

        {ruleResult?.error && (
          <p className="text-red-500 mt-4 text-sm">{ruleResult.error}</p>
        )}
      </div>
    </div>
  );
}
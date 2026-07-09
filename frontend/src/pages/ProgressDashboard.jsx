import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

export default function ProgressDashboard({ progress }) {
  if (!progress) return null;

  const { completed_topics, history } = progress;

  // Bar chart data: topic-wise best accuracy
  const barData = completed_topics.map((t) => ({
    name: t.title,
    accuracy: t.percentage,
  }));

  // Line chart data: sabhi attempts, order mein
  const lineData = history.map((h, index) => ({
    attempt: `#${index + 1}`,
    percentage: h.percentage,
    label: `${h.title} (${h.completed_at})`,
  }));

  return (
    <div className="space-y-6">
      {barData.length > 0 && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4">
            Topic-wise Accuracy
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} unit="%" />
              <Tooltip />
              <Bar dataKey="accuracy" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {lineData.length > 1 && (
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4">
            Performance Trend Over Time
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="attempt" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} unit="%" />
              <Tooltip
                formatter={(value, name, props) => [`${value}%`, props.payload.label]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="percentage"
                name="Score %"
                stroke="#059669"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {barData.length === 0 && (
        <p className="text-slate-400 text-sm text-center">
          Charts dikhne ke liye kam se kam ek quiz complete karo.
        </p>
      )}
    </div>
  );
}
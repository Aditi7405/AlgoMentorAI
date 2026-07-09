import { useState } from "react";
import SortVisualizer from "./SortVisualizer";
import BSTVisualizer from "./BSTVisualizer";
import BinarySearchVisualizer from "./BinarySearchVisualizer";
import StackQueueVisualizer from "./StackQueueVisualizer";
const VISUALIZATIONS = [
  {
    id: "bubbleSort",
    title: "Bubble Sort",
    description: "Watch how elements swap step-by-step until sorted.",
    color: "bg-slate-700 hover:bg-slate-800",
  },
  {
    id: "bst",
    title: "Binary Search Tree",
    description: "Visual flow of insert, search, and traversal operations.",
    color: "bg-emerald-600 hover:bg-emerald-700",
  },
  {
    id: "binarySearch",
    title: "Binary Search",
    description: "See how the search range narrows down step by step.",
    color: "bg-amber-600 hover:bg-amber-700",
  },
  {
  id: "stackQueue",
  title: "Stack & Queue",
  description: "Push, pop, enqueue, dequeue - watch it happen live.",
  color: "bg-pink-600 hover:bg-pink-700",
},
  // Add a new object here to register a new visualizer in the future
];

export default function Visualizer({ onBackToDashboard }) {
  const [selected, setSelected] = useState(null);

  // If a specific visualizer is selected, render it directly
  if (selected === "bubbleSort") {
    return <SortVisualizer onBackToDashboard={() => setSelected(null)} />;
  }
  if (selected === "bst") {
    return <BSTVisualizer onBackToDashboard={() => setSelected(null)} />;
  }
  if (selected === "binarySearch") {
    return <BinarySearchVisualizer onBackToDashboard={() => setSelected(null)} />;
  }
   if (selected === "stackQueue") {
  return <StackQueueVisualizer onBackToDashboard={() => setSelected(null)} />;
}
  // Default: show the menu of available visualizations
  return (
    <div className="max-w-3xl mx-auto p-6">
      <button onClick={onBackToDashboard} className="text-indigo-600 mb-4">
        ← Dashboard
      </button>

      <div className="bg-white rounded-2xl shadow-md p-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">
          Algorithm Visualizer
        </h1>
        <p className="text-slate-500 text-sm mb-6">
          Choose a visualization to see how the algorithm works, step by step.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          {VISUALIZATIONS.map((viz) => (
            <button
              key={viz.id}
              onClick={() => setSelected(viz.id)}
              className={`${viz.color} text-white rounded-xl p-5 text-left transition`}
            >
              <h3 className="font-bold text-lg mb-1">{viz.title} →</h3>
              <p className="text-sm text-white/80">{viz.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
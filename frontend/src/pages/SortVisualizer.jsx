import { useState, useEffect, useRef } from "react";

// Generates a random array of bar values to sort
function generateRandomArray(size = 8) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
}

// The actual algorithm code shown in the code panel.
const BUBBLE_SORT_CODE = [
  { id: "outer", text: "for i in range(n - 1):" },
  { id: "inner", text: "    for j in range(n - i - 1):", indent: 1 },
  { id: "compare", text: "        if arr[j] > arr[j + 1]:", indent: 2 },
  { id: "swap", text: "            arr[j], arr[j+1] = arr[j+1], arr[j]", indent: 3 },
];

// Pre-computes every step of the bubble sort process for a given array.
// Each step also tracks running totals of comparisons and swaps so far.
function generateBubbleSortSteps(inputArray) {
  const steps = [];
  const array = [...inputArray];
  const n = array.length;
  let sortedIndices = [];
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...array], comparing: [], sorted: [...sortedIndices],
    codeLine: "outer", comparisons, swaps,
  });

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      steps.push({
        array: [...array], comparing: [j, j + 1], sorted: [...sortedIndices],
        codeLine: "compare", comparisons, swaps,
      });

      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        swaps++;
        steps.push({
          array: [...array], comparing: [j, j + 1], sorted: [...sortedIndices],
          swapped: true, codeLine: "swap", comparisons, swaps,
        });
      }
    }
    sortedIndices = [...sortedIndices, n - 1 - i];
    steps.push({
      array: [...array], comparing: [], sorted: [...sortedIndices],
      codeLine: "outer", comparisons, swaps,
    });
  }

  sortedIndices = Array.from({ length: n }, (_, idx) => idx);
  steps.push({
    array: [...array], comparing: [], sorted: sortedIndices,
    done: true, codeLine: null, comparisons, swaps,
  });

  return steps;
}

// Speed presets (ms per step) — lower is faster
const SPEED_OPTIONS = [
  { label: "Slow", value: 900 },
  { label: "Medium", value: 450 },
  { label: "Fast", value: 150 },
];

export default function SortVisualizer({ onBackToDashboard }) {
  const [array, setArray] = useState(() => generateRandomArray());
  const [steps, setSteps] = useState(() => generateBubbleSortSteps(array));
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(450);
  const [customInput, setCustomInput] = useState("");
  const [inputError, setInputError] = useState("");

  const intervalRef = useRef(null);

  function handleNewArray() {
    const newArr = generateRandomArray();
    setArray(newArr);
    setSteps(generateBubbleSortSteps(newArr));
    setCurrentStep(0);
    setIsPlaying(false);
    setInputError("");
    setCustomInput("");
  }

  function handleUseCustomArray() {
    const parsed = customInput
      .split(",")
      .map((v) => v.trim())
      .filter((v) => v.length > 0)
      .map((v) => Number(v));

    if (parsed.length < 2) {
      setInputError("Please enter at least 2 numbers, separated by commas.");
      return;
    }
    if (parsed.some((v) => Number.isNaN(v))) {
      setInputError("Only numbers are allowed (e.g. 5, 12, 3, 8).");
      return;
    }
    if (parsed.length > 15) {
      setInputError("Please limit to 15 numbers for a readable visualization.");
      return;
    }

    setInputError("");
    setArray(parsed);
    setSteps(generateBubbleSortSteps(parsed));
    setCurrentStep(0);
    setIsPlaying(false);
  }

  function handleReset() {
    setCurrentStep(0);
    setIsPlaying(false);
  }

  function handleNextStep() {
    setIsPlaying(false);
    setCurrentStep((s) => Math.min(s + 1, steps.length - 1));
  }

  function handlePrevStep() {
    setIsPlaying(false);
    setCurrentStep((s) => Math.max(s - 1, 0));
  }

  function togglePlay() {
    if (currentStep >= steps.length - 1) {
      setCurrentStep(0);
    }
    setIsPlaying((p) => !p);
  }

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, steps, speed]);

  const step = steps[currentStep];
  const maxValue = Math.max(...array);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Bubble Sort Visualizer</h1>
          <button onClick={onBackToDashboard} className="text-sm text-indigo-600 hover:underline">
            ← Dashboard
          </button>
        </div>

        {/* Explanation panel */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="font-bold text-slate-800 mb-2">What is Bubble Sort?</h2>
          <p className="text-sm text-slate-600 mb-3">
            Bubble Sort repeatedly steps through the array, compares each pair of adjacent
            elements, and swaps them if they are in the wrong order. After each full pass,
            the largest remaining unsorted element "bubbles up" to its correct position at the end.
          </p>
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="bg-slate-100 rounded-lg px-3 py-1">
              <strong>Time:</strong> O(n²)
            </span>
            <span className="bg-slate-100 rounded-lg px-3 py-1">
              <strong>Space:</strong> O(1)
            </span>
            <span className="bg-slate-100 rounded-lg px-3 py-1">
              <strong>Stable:</strong> Yes
            </span>
          </div>
        </div>

        {/* Try it yourself panel */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="font-bold text-slate-800 mb-2">Try it yourself</h2>
          <p className="text-xs text-slate-500 mb-3">
            Enter your own numbers (comma-separated, max 15) and watch them get sorted.
          </p>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="e.g. 45, 12, 78, 3, 60"
              className="border rounded-lg px-3 py-2 text-sm flex-1 min-w-[200px]"
            />
            <button
              onClick={handleUseCustomArray}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium"
            >
              Sort My Array
            </button>
          </div>
          {inputError && <p className="text-red-500 text-xs mt-2">{inputError}</p>}
        </div>

        <div className="grid md:grid-cols-2 gap-6 items-start">
          {/* Visualization card */}
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <div className="flex items-end justify-center gap-2 h-64 mb-6">
              {step.array.map((value, idx) => {
                let barColor = "bg-indigo-400";
                if (step.sorted.includes(idx)) barColor = "bg-green-500";
                else if (step.comparing && step.comparing.includes(idx)) barColor = "bg-yellow-400";

                return (
                  <div key={idx} className="flex flex-col items-center">
                    <div
                      className={`${barColor} rounded-t-md w-8 transition-all duration-300`}
                      style={{ height: `${(value / maxValue) * 200}px` }}
                    ></div>
                    <span className="text-xs text-slate-500 mt-1">{value}</span>
                  </div>
                );
              })}
            </div>

            {step.done && (
              <p className="text-center text-green-600 font-medium mb-4">Sorting complete! 🎉</p>
            )}

            {/* Live stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-slate-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-indigo-600">{step.comparisons}</p>
                <p className="text-xs text-slate-500">Comparisons</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-amber-600">{step.swaps}</p>
                <p className="text-xs text-slate-500">Swaps</p>
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-4 text-xs text-slate-500 mb-4">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-indigo-400 inline-block"></span> Unsorted
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-yellow-400 inline-block"></span> Comparing
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-green-500 inline-block"></span> Sorted
              </span>
            </div>

            {/* Speed control */}
            <div className="flex items-center justify-center gap-2 mb-4">
              <span className="text-xs text-slate-500">Speed:</span>
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSpeed(opt.value)}
                  className={`px-3 py-1 rounded-md text-xs font-medium ${
                    speed === opt.value
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleNewArray}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-sm font-medium"
              >
                New Array
              </button>
              <button
                onClick={handlePrevStep}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-sm font-medium"
              >
                ◄ Prev
              </button>
              <button
                onClick={togglePlay}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium"
              >
                {isPlaying ? "Pause" : "Play"}
              </button>
              <button
                onClick={handleNextStep}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-sm font-medium"
              >
                Next ►
              </button>
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-sm font-medium"
              >
                Reset
              </button>
            </div>

            <p className="mt-4 text-center text-xs text-slate-400">
              Step {currentStep + 1} of {steps.length}
            </p>
          </div>

          {/* Code panel — VS Code style */}
          <div className="bg-[#1e1e2e] rounded-2xl shadow-sm overflow-hidden flex flex-col">
            <div className="flex items-center gap-2 px-4 py-3 bg-[#181825] border-b border-slate-700">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
              <span className="text-slate-400 text-xs ml-2">bubble_sort.py</span>
            </div>

            <div className="p-5 flex flex-col">
              <div className="font-mono text-sm overflow-x-auto">
                {BUBBLE_SORT_CODE.map((line, idx) => {
                  const isActive = step.codeLine === line.id;
                  return (
                    <div
                      key={line.id}
                      className={`flex items-center gap-3 px-2 py-1.5 rounded-md transition-colors ${
                        isActive ? "bg-indigo-500/25" : ""
                      }`}
                    >
                      <span className="text-slate-500 text-xs w-4 text-right select-none">
                        {idx + 1}
                      </span>
                      <span className="text-amber-400 w-3 text-xs">
                        {isActive ? "▶" : ""}
                      </span>
                      <span
                        className={`whitespace-pre ${
                          isActive ? "text-amber-300 font-semibold" : "text-slate-300"
                        }`}
                      >
                        {line.text}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 text-xs text-slate-300 border-t border-slate-700 pt-4 min-h-[32px]">
                {step.codeLine === "outer" && (
                  <p>Starting a new pass — the outer loop tracks how many full passes remain.</p>
                )}
                {step.codeLine === "compare" && (
                  <p>Comparing two adjacent elements to see if they're in the wrong order.</p>
                )}
                {step.codeLine === "swap" && (
                  <p>The left element was bigger — swapping them to fix the order.</p>
                )}
                {step.done && <p>All elements are now in sorted order.</p>}
                {!step.codeLine && !step.done && <p className="text-slate-500">—</p>}
              </div>

              <div className="mt-6 pt-4 text-xs text-slate-500 border-t border-slate-800">
                💡 <strong>Tip:</strong> Bubble Sort is easy to implement but inefficient for large
                datasets — better options like Merge Sort or Quick Sort run in O(n log n).
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
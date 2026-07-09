import { useState, useEffect, useRef } from "react";

// Generates a sorted random array (binary search requires sorted input)
function generateSortedArray(size = 10) {
  const arr = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
  return [...new Set(arr)].sort((a, b) => a - b);
}

// Code shown in the walkthrough panel
const BINARY_SEARCH_CODE = [
  { id: "init", text: "low, high = 0, len(arr) - 1" },
  { id: "loop", text: "while low <= high:" },
  { id: "mid", text: "    mid = (low + high) // 2", indent: 1 },
  { id: "check", text: "    if arr[mid] == target:", indent: 2 },
  { id: "found", text: "        return mid", indent: 3 },
  { id: "left", text: "    elif arr[mid] < target:", indent: 2 },
  { id: "moveRight", text: "        low = mid + 1", indent: 3 },
  { id: "right", text: "    else:", indent: 2 },
  { id: "moveLeft", text: "        high = mid - 1", indent: 3 },
  { id: "notfound", text: "return -1" },
];

// Pre-computes every step of the binary search process
function generateBinarySearchSteps(array, target) {
  const steps = [];
  let low = 0;
  let high = array.length - 1;
  let comparisons = 0;

  steps.push({
    low, high, mid: null, found: null,
    codeLine: "init", comparisons, message: "Starting search - low and high set to array bounds.",
  });

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons++;

    steps.push({
      low, high, mid, found: null,
      codeLine: "mid", comparisons, message: `Calculating mid = (${low} + ${high}) / 2 = ${mid}.`,
    });

    if (array[mid] === target) {
      steps.push({
        low, high, mid, found: mid,
        codeLine: "found", comparisons, message: `arr[${mid}] = ${target} — target found!`,
      });
      return steps;
    } else if (array[mid] < target) {
      steps.push({
        low, high, mid, found: null,
        codeLine: "moveRight", comparisons,
        message: `arr[${mid}] = ${array[mid]} is less than ${target} — searching right half.`,
      });
      low = mid + 1;
    } else {
      steps.push({
        low, high, mid, found: null,
        codeLine: "moveLeft", comparisons,
        message: `arr[${mid}] = ${array[mid]} is greater than ${target} — searching left half.`,
      });
      high = mid - 1;
    }
  }

  steps.push({
    low, high, mid: null, found: -1,
    codeLine: "notfound", comparisons, message: `Target ${target} not found in the array.`,
  });

  return steps;
}

const SPEED_OPTIONS = [
  { label: "Slow", value: 900 },
  { label: "Medium", value: 450 },
  { label: "Fast", value: 150 },
];

export default function BinarySearchVisualizer({ onBackToDashboard }) {
  const [array, setArray] = useState(() => generateSortedArray());
  const [target, setTarget] = useState(() => array[Math.floor(Math.random() * array.length)]);
  const [steps, setSteps] = useState(() => generateBinarySearchSteps(array, target));
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(450);
  const [customTarget, setCustomTarget] = useState("");
  const [inputError, setInputError] = useState("");

  const intervalRef = useRef(null);

  function handleNewArray() {
    const newArr = generateSortedArray();
    const newTarget = newArr[Math.floor(Math.random() * newArr.length)];
    setArray(newArr);
    setTarget(newTarget);
    setSteps(generateBinarySearchSteps(newArr, newTarget));
    setCurrentStep(0);
    setIsPlaying(false);
    setInputError("");
    setCustomTarget("");
  }

  function handleSearchCustomTarget() {
    const value = Number(customTarget);
    if (customTarget === "" || Number.isNaN(value)) {
      setInputError("Please enter a valid number.");
      return;
    }
    setInputError("");
    setTarget(value);
    setSteps(generateBinarySearchSteps(array, value));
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
  const isDone = step.found !== null && step.found !== undefined;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Binary Search Visualizer</h1>
          <button onClick={onBackToDashboard} className="text-sm text-indigo-600 hover:underline">
            Back to Dashboard
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="font-bold text-slate-800 mb-2">What is Binary Search?</h2>
          <p className="text-sm text-slate-600 mb-3">
            Binary Search finds a target value in a sorted array by repeatedly dividing the
            search range in half. It compares the target with the middle element - if they
            match, the search ends; otherwise it discards the half that cannot contain the target.
          </p>
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="bg-slate-100 rounded-lg px-3 py-1">
              <strong>Time:</strong> O(log n)
            </span>
            <span className="bg-slate-100 rounded-lg px-3 py-1">
              <strong>Space:</strong> O(1)
            </span>
            <span className="bg-slate-100 rounded-lg px-3 py-1">
              <strong>Requires:</strong> Sorted array
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="font-bold text-slate-800 mb-2">Try it yourself</h2>
          <p className="text-xs text-slate-500 mb-3">Enter a number to search for in the array.</p>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              value={customTarget}
              onChange={(e) => setCustomTarget(e.target.value)}
              placeholder="e.g. 42"
              className="border rounded-lg px-3 py-2 text-sm flex-1 min-w-[150px]"
            />
            <button
              onClick={handleSearchCustomTarget}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium"
            >
              Search
            </button>
          </div>
          {inputError && <p className="text-red-500 text-xs mt-2">{inputError}</p>}
        </div>

        <div className="grid md:grid-cols-2 gap-6 items-start">
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <p className="text-center text-sm text-slate-500 mb-4">
              Searching for <span className="font-bold text-indigo-600">{target}</span>
            </p>

            <div className="flex flex-wrap items-end justify-center gap-2 mb-6">
              {array.map((value, idx) => {
                let boxColor = "bg-slate-100 text-slate-600 border-slate-200";
                if (idx < step.low || idx > step.high) {
                  boxColor = "bg-slate-50 text-slate-300 border-slate-100";
                } else if (step.found === idx) {
                  boxColor = "bg-green-500 text-white border-green-500";
                } else if (step.mid === idx) {
                  boxColor = "bg-amber-400 text-white border-amber-400";
                }

                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div
                      className={`w-9 h-9 flex items-center justify-center rounded-md border text-xs font-semibold transition-colors ${boxColor}`}
                    >
                      {value}
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {step.low === idx && "low"}
                      {step.high === idx && step.low !== idx && "high"}
                    </span>
                  </div>
                );
              })}
            </div>

            {step.found !== null && step.found !== undefined && (
              <p className={`text-center font-medium mb-4 ${step.found === -1 ? "text-red-500" : "text-green-600"}`}>
                {step.found === -1 ? "Target not found" : `Found at index ${step.found}`}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 mb-4">
              <div className="bg-slate-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-indigo-600">{step.comparisons}</p>
                <p className="text-xs text-slate-500">Comparisons</p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4 text-xs text-slate-500 mb-4">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-amber-400 inline-block"></span> Mid
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-green-500 inline-block"></span> Found
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-slate-50 border border-slate-200 inline-block"></span> Out of range
              </span>
            </div>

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
                Prev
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
                Next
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

          <div className="bg-[#1e1e2e] rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-[#181825] border-b border-slate-700">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
              <span className="text-slate-400 text-xs ml-2">binary_search.py</span>
            </div>

            <div className="p-5">
              <div className="font-mono text-sm overflow-x-auto">
                {BINARY_SEARCH_CODE.map((line, idx) => {
                  const isActive = step.codeLine === line.id;
                  return (
                    <div
                      key={idx}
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
                <p>{step.message}</p>
              </div>

              <div className="mt-6 pt-4 text-xs text-slate-500 border-t border-slate-800">
                <strong>Tip:</strong> Binary Search only works on sorted data - if the array
                is unsorted, you must sort it first (adding O(n log n) overhead) or use Linear Search instead.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
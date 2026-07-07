import { useState, useEffect, useRef } from "react";

// Generates a random array of bar values to sort
function generateRandomArray(size = 8) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
}

// Pre-computes every step of the bubble sort process for a given array.
// Each step is a snapshot: { array, comparing: [i, j], sorted: [indices already fixed] }
function generateBubbleSortSteps(inputArray) {
  const steps = [];
  const array = [...inputArray];
  const n = array.length;
  let sortedIndices = [];

  steps.push({ array: [...array], comparing: [], sorted: [...sortedIndices] });

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({ array: [...array], comparing: [j, j + 1], sorted: [...sortedIndices] });

      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        steps.push({
          array: [...array],
          comparing: [j, j + 1],
          sorted: [...sortedIndices],
          swapped: true,
        });
      }
    }
    sortedIndices = [...sortedIndices, n - 1 - i];
    steps.push({ array: [...array], comparing: [], sorted: [...sortedIndices] });
  }

  sortedIndices = Array.from({ length: n }, (_, idx) => idx);
  steps.push({ array: [...array], comparing: [], sorted: sortedIndices, done: true });

  return steps;
}

export default function SortVisualizer({ onBackToDashboard }) {
  const [array, setArray] = useState(() => generateRandomArray());
  const [steps, setSteps] = useState(() => generateBubbleSortSteps(array));
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const speed = 450; // milliseconds per step during autoplay

  const intervalRef = useRef(null);

  function handleNewArray() {
    const newArr = generateRandomArray();
    setArray(newArr);
    setSteps(generateBubbleSortSteps(newArr));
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
  }, [isPlaying, steps]);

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

        <div className="bg-white rounded-2xl shadow-sm p-8">
          {/* Bars */}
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
      </div>
    </div>
  );
}
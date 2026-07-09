import { useState } from "react";

const STACK_CODE = [
  { id: "push", text: "def push(stack, value):" },
  { id: "pushOp", text: "    stack.append(value)", indent: 1 },
  { id: "pop", text: "def pop(stack):" },
  { id: "popCheck", text: "    if not stack:", indent: 1 },
  { id: "popEmpty", text: "        return None  # underflow", indent: 2 },
  { id: "popOp", text: "    return stack.pop()", indent: 1 },
];

const QUEUE_CODE = [
  { id: "enqueue", text: "def enqueue(queue, value):" },
  { id: "enqueueOp", text: "    queue.append(value)", indent: 1 },
  { id: "dequeue", text: "def dequeue(queue):" },
  { id: "dequeueCheck", text: "    if not queue:", indent: 1 },
  { id: "dequeueEmpty", text: "        return None  # underflow", indent: 2 },
  { id: "dequeueOp", text: "    return queue.pop(0)", indent: 1 },
];

export default function StackQueueVisualizer({ onBackToDashboard }) {
  const [mode, setMode] = useState("stack"); // "stack" | "queue"
  const [items, setItems] = useState([10, 20, 30]);
  const [inputValue, setInputValue] = useState("");
  const [activeLine, setActiveLine] = useState(null);
  const [message, setMessage] = useState("");
  const [lastAction, setLastAction] = useState(null); // { type: "add"/"remove", value }
  const [operationCount, setOperationCount] = useState(0);

  function switchMode(newMode) {
    setMode(newMode);
    setItems([10, 20, 30]);
    setActiveLine(null);
    setMessage("");
    setLastAction(null);
    setOperationCount(0);
    setInputValue("");
  }

  function handleAdd() {
    const value = Number(inputValue);
    if (inputValue === "" || Number.isNaN(value)) {
      setMessage("Please enter a valid number.");
      return;
    }
    if (items.length >= 8) {
      setMessage("Stack/Queue is full for this visualization (max 8 items).");
      return;
    }

    setActiveLine(mode === "stack" ? "pushOp" : "enqueueOp");
    setItems((prev) => [...prev, value]);
    setLastAction({ type: "add", value });
    setMessage(
      mode === "stack"
        ? `Pushed ${value} onto the top of the stack.`
        : `Enqueued ${value} at the back of the queue.`
    );
    setOperationCount((c) => c + 1);
    setInputValue("");
  }

  function handleRemove() {
    if (items.length === 0) {
      setActiveLine(mode === "stack" ? "popEmpty" : "dequeueEmpty");
      setMessage(mode === "stack" ? "Stack underflow - nothing to pop." : "Queue underflow - nothing to dequeue.");
      return;
    }

    if (mode === "stack") {
      const removed = items[items.length - 1];
      setActiveLine("popOp");
      setItems((prev) => prev.slice(0, -1));
      setLastAction({ type: "remove", value: removed });
      setMessage(`Popped ${removed} from the top of the stack.`);
    } else {
      const removed = items[0];
      setActiveLine("dequeueOp");
      setItems((prev) => prev.slice(1));
      setLastAction({ type: "remove", value: removed });
      setMessage(`Dequeued ${removed} from the front of the queue.`);
    }
    setOperationCount((c) => c + 1);
  }

  function handleReset() {
    setItems([10, 20, 30]);
    setActiveLine(null);
    setMessage("");
    setLastAction(null);
    setOperationCount(0);
  }

  const activeCode = mode === "stack" ? STACK_CODE : QUEUE_CODE;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Stack & Queue Visualizer</h1>
          <button onClick={onBackToDashboard} className="text-sm text-indigo-600 hover:underline">
            Back to Dashboard
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => switchMode("stack")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              mode === "stack" ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600 hover:bg-slate-300"
            }`}
          >
            Stack (LIFO)
          </button>
          <button
            onClick={() => switchMode("queue")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              mode === "queue" ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600 hover:bg-slate-300"
            }`}
          >
            Queue (FIFO)
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="font-bold text-slate-800 mb-2">
            {mode === "stack" ? "What is a Stack?" : "What is a Queue?"}
          </h2>
          <p className="text-sm text-slate-600 mb-3">
            {mode === "stack"
              ? "A stack follows Last In First Out (LIFO) - the last element added is the first one removed. Think of a stack of plates: you add and remove from the top."
              : "A queue follows First In First Out (FIFO) - the first element added is the first one removed. Think of a line of people: whoever arrives first leaves first."}
          </p>
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="bg-slate-100 rounded-lg px-3 py-1">
              <strong>Insertion:</strong> O(1)
            </span>
            <span className="bg-slate-100 rounded-lg px-3 py-1">
              <strong>Deletion:</strong> O(1)
            </span>
            <span className="bg-slate-100 rounded-lg px-3 py-1">
              <strong>Access:</strong> O(n)
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 items-start">
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <div className="flex flex-wrap gap-3 mb-4">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Enter a number"
                className="border rounded-lg px-3 py-2 text-sm flex-1 min-w-[120px]"
              />
              <button
                onClick={handleAdd}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium"
              >
                {mode === "stack" ? "Push" : "Enqueue"}
              </button>
              <button
                onClick={handleRemove}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white rounded-lg text-sm font-medium"
              >
                {mode === "stack" ? "Pop" : "Dequeue"}
              </button>
            </div>

            {message && <p className="text-xs text-slate-500 mb-4">{message}</p>}

            <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 mb-4 min-h-[220px] flex flex-col justify-end">
              {mode === "stack" ? (
                <div className="flex flex-col-reverse items-center gap-2">
                  {items.length === 0 && (
                    <p className="text-slate-300 text-sm text-center py-8">Stack is empty</p>
                  )}
                  {items.map((value, idx) => {
                    const isTop = idx === items.length - 1;
                    const isNewlyAdded = lastAction?.type === "add" && isTop;
                    return (
                      <div
                        key={idx}
                        className={`w-32 h-10 flex items-center justify-center rounded-md text-sm font-semibold border-2 transition-all ${
                          isTop
                            ? isNewlyAdded
                              ? "bg-green-100 border-green-400 text-green-700"
                              : "bg-amber-100 border-amber-400 text-amber-700"
                            : "bg-white border-slate-200 text-slate-600"
                        }`}
                      >
                        {value} {isTop && <span className="ml-2 text-[10px] opacity-70">top</span>}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-2 overflow-x-auto py-4">
                  {items.length === 0 && (
                    <p className="text-slate-300 text-sm text-center w-full py-8">Queue is empty</p>
                  )}
                  {items.map((value, idx) => {
                    const isFront = idx === 0;
                    const isBack = idx === items.length - 1;
                    const isNewlyAdded = lastAction?.type === "add" && isBack;
                    return (
                      <div
                        key={idx}
                        className={`min-w-[64px] h-10 flex flex-col items-center justify-center rounded-md text-sm font-semibold border-2 transition-all ${
                          isFront
                            ? "bg-amber-100 border-amber-400 text-amber-700"
                            : isNewlyAdded
                            ? "bg-green-100 border-green-400 text-green-700"
                            : "bg-white border-slate-200 text-slate-600"
                        }`}
                      >
                        {value}
                        <span className="text-[9px] opacity-70">
                          {isFront && "front"}
                          {isBack && !isFront && "back"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 mb-4">
              <div className="bg-slate-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-indigo-600">{operationCount}</p>
                <p className="text-xs text-slate-500">Operations performed</p>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-sm font-medium"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="bg-[#1e1e2e] rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-[#181825] border-b border-slate-700">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
              <span className="text-slate-400 text-xs ml-2">
                {mode === "stack" ? "stack_ops.py" : "queue_ops.py"}
              </span>
            </div>

            <div className="p-5">
              <div className="font-mono text-sm overflow-x-auto">
                {activeCode.map((line, idx) => {
                  const isActive = activeLine === line.id;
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
                {message ? <p>{message}</p> : <p className="text-slate-500">Try Push/Pop or Enqueue/Dequeue to see the code walkthrough.</p>}
              </div>

              <div className="mt-6 pt-4 text-xs text-slate-500 border-t border-slate-800">
                <strong>Tip:</strong>{" "}
                {mode === "stack"
                  ? "Stacks are used in undo/redo features, function call management, and expression parsing."
                  : "Queues are used in task scheduling, printer job management, and breadth-first search (BFS)."}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
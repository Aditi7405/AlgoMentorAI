import { useState } from "react";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Pure insert - returns a new tree with the value added (no duplicates)
function insertValue(node, value) {
  if (!node) return { value, left: null, right: null };
  if (value < node.value) return { ...node, left: insertValue(node.left, value) };
  if (value > node.value) return { ...node, right: insertValue(node.right, value) };
  return node; // value already exists, tree unchanged
}

// Returns the list of node values visited while looking for `value`
// (used for both insert and search animations)
function getTraversalPath(node, value) {
  const path = [];
  let current = node;
  while (current) {
    path.push(current.value);
    if (value === current.value) break;
    current = value < current.value ? current.left : current.right;
  }
  return path;
}

// Walks the tree and assigns (x, y) pixel coordinates to every node,
// plus a list of parent-child edges to draw.
function computeLayout(root) {
  const positions = {};
  const edges = [];
  let xCounter = 0;
  const horizontalSpacing = 60;
  const verticalSpacing = 70;

  function traverse(node, depth) {
    if (!node) return;
    traverse(node.left, depth + 1);

    positions[node.value] = {
      x: xCounter * horizontalSpacing + 40,
      y: depth * verticalSpacing + 40,
    };
    xCounter++;

    traverse(node.right, depth + 1);

    if (node.left) edges.push({ from: node.value, to: node.left.value });
    if (node.right) edges.push({ from: node.value, to: node.right.value });
  }

  traverse(root, 0);
  const width = Math.max(xCounter * horizontalSpacing + 40, 300);
  return { positions, edges, width };
}

// Code shown in the walkthrough panel, per operation type.
const SEARCH_CODE = [
  { id: "check", text: "if node is None:" },
  { id: "check", text: "    return None" },
  { id: "match", text: "if value == node.value:" },
  { id: "match", text: "    return node" },
  { id: "left", text: "elif value < node.value:" },
  { id: "left", text: "    return search(node.left, value)" },
  { id: "right", text: "else:" },
  { id: "right", text: "    return search(node.right, value)" },
];

const INSERT_CODE = [
  { id: "check", text: "if node is None:" },
  { id: "check", text: "    return Node(value)" },
  { id: "left", text: "if value < node.value:" },
  { id: "left", text: "    node.left = insert(node.left, value)" },
  { id: "right", text: "elif value > node.value:" },
  { id: "right", text: "    node.right = insert(node.right, value)" },
  { id: "match", text: "return node" },
];

export default function BSTVisualizer({ onBackToDashboard }) {
  const [tree, setTree] = useState(null);
  const [inputValue, setInputValue] = useState("");
  const [highlightedPath, setHighlightedPath] = useState([]);
  const [resultNode, setResultNode] = useState(null); // { value, found }
  const [statusMessage, setStatusMessage] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
  const [mode, setMode] = useState("insert"); // "insert" | "search" — drives the code panel
  const [activeLine, setActiveLine] = useState(null); // "check" | "left" | "right" | "match" | null
  const [comparisons, setComparisons] = useState(0);

  async function handleInsert() {
    const value = Number(inputValue);
    if (isAnimating || inputValue === "" || Number.isNaN(value)) return;

    setMode("insert");
    setIsAnimating(true);
    setResultNode(null);
    setStatusMessage("");
    setComparisons(0);

    const path = getTraversalPath(tree, value);
    setHighlightedPath([]);
    let count = 0;
    for (const v of path) {
      setActiveLine(v === value ? "match" : v < value ? "right" : "left");
      count++;
      setComparisons(count);
      setHighlightedPath((prev) => [...prev, v]);
      await sleep(500);
    }

    if (path.length > 0 && path[path.length - 1] === value) {
      setActiveLine("match");
      setStatusMessage(`${value} already exists in the tree.`);
    } else {
      setActiveLine("check");
      setTree((prevTree) => insertValue(prevTree, value));
      setStatusMessage(`${value} inserted successfully.`);
    }

    await sleep(400);
    setHighlightedPath([]);
    setActiveLine(null);
    setIsAnimating(false);
    setInputValue("");
  }

  async function handleSearch() {
    const value = Number(inputValue);
    if (isAnimating || inputValue === "" || Number.isNaN(value) || !tree) return;

    setMode("search");
    setIsAnimating(true);
    setResultNode(null);
    setStatusMessage("");
    setComparisons(0);

    const path = getTraversalPath(tree, value);
    setHighlightedPath([]);
    let count = 0;
    for (const v of path) {
      setActiveLine(v === value ? "match" : v < value ? "left" : "right");
      count++;
      setComparisons(count);
      setHighlightedPath((prev) => [...prev, v]);
      await sleep(500);
    }

    const found = path.length > 0 && path[path.length - 1] === value;
    setActiveLine(found ? "match" : "check");
    setResultNode({ value, found });
    setStatusMessage(found ? `${value} found in the tree!` : `${value} not found in the tree.`);

    await sleep(800);
    setHighlightedPath([]);
    setActiveLine(null);
    setIsAnimating(false);
  }

  function handleClearTree() {
    if (isAnimating) return;
    setTree(null);
    setHighlightedPath([]);
    setResultNode(null);
    setStatusMessage("");
    setInputValue("");
    setComparisons(0);
    setActiveLine(null);
  }

  const { positions, edges, width } = computeLayout(tree);
  const positionValues = Object.values(positions);
  const height = positionValues.length
    ? Math.max(...positionValues.map((p) => p.y)) + 80
    : 120;

  const activeCode = mode === "insert" ? INSERT_CODE : SEARCH_CODE;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-800">BST Visualizer</h1>
          <button onClick={onBackToDashboard} className="text-sm text-indigo-600 hover:underline">
            ← Dashboard
          </button>
        </div>

        {/* Explanation panel */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="font-bold text-slate-800 mb-2">What is a Binary Search Tree?</h2>
          <p className="text-sm text-slate-600 mb-3">
            A Binary Search Tree keeps every node's left subtree smaller and right subtree
            larger than the node itself. This ordering lets both insertion and search skip
            half the remaining tree at every step, instead of checking every element.
          </p>
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="bg-slate-100 rounded-lg px-3 py-1">
              <strong>Search/Insert:</strong> O(log n) avg, O(n) worst
            </span>
            <span className="bg-slate-100 rounded-lg px-3 py-1">
              <strong>Space:</strong> O(n)
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter a number"
              className="border border-slate-300 rounded-lg px-3 py-2 w-40 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isAnimating}
            />
            <button
              onClick={handleInsert}
              disabled={isAnimating}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
            >
              Insert
            </button>
            <button
              onClick={handleSearch}
              disabled={isAnimating}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-800 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
            >
              Search
            </button>
            <button
              onClick={handleClearTree}
              disabled={isAnimating}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 disabled:opacity-50 rounded-lg text-sm font-medium"
            >
              Clear Tree
            </button>
          </div>

          {statusMessage && <p className="text-sm text-slate-600 mb-4">{statusMessage}</p>}

          {/* Live stats */}
          <div className="mb-4">
            <span className="bg-slate-50 rounded-lg px-3 py-1.5 text-xs text-slate-600">
              <strong className="text-indigo-600">{comparisons}</strong> comparisons made
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg bg-slate-50">
            <svg width={Math.max(width, 300)} height={height}>
              {edges.map((edge, idx) => {
                const from = positions[edge.from];
                const to = positions[edge.to];
                return (
                  <line
                    key={idx}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke="#cbd5e1"
                    strokeWidth="2"
                  />
                );
              })}

              {Object.entries(positions).map(([value, pos]) => {
                const numValue = Number(value);
                let fill = "#818cf8"; // default indigo

                if (highlightedPath.includes(numValue)) fill = "#facc15"; // yellow while traversing
                if (resultNode && resultNode.value === numValue) {
                  fill = resultNode.found ? "#22c55e" : "#ef4444";
                }

                return (
                  <g key={value}>
                    <circle cx={pos.x} cy={pos.y} r="20" fill={fill} />
                    <text
                      x={pos.x}
                      y={pos.y + 5}
                      textAnchor="middle"
                      fontSize="12"
                      fill="white"
                      fontWeight="bold"
                    >
                      {value}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {!tree && (
            <p className="text-center text-slate-400 text-sm mt-4">
              Tree is empty. Insert a number to get started.
            </p>
          )}

          <div className="flex items-center justify-center gap-4 text-xs text-slate-500 mt-4">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-indigo-400 inline-block"></span> Node
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-yellow-400 inline-block"></span> Visiting
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span> Found
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span> Not Found
            </span>
          </div>
        </div>

        {/* Code panel — VS Code style */}
        <div className="bg-[#1e1e2e] rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 bg-[#181825] border-b border-slate-700">
            <span className="w-3 h-3 rounded-full bg-red-500"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
            <span className="w-3 h-3 rounded-full bg-green-500"></span>
            <span className="text-slate-400 text-xs ml-2">
              {mode === "insert" ? "bst_insert.py" : "bst_search.py"}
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
              {activeLine === "check" && (
                <p>Reached an empty spot — this is where insertion happens, or where search stops (not found).</p>
              )}
              {activeLine === "match" && (
                <p>Values are equal — the target node has been found (or already exists).</p>
              )}
              {activeLine === "left" && (
                <p>Target value is smaller — moving to the left subtree.</p>
              )}
              {activeLine === "right" && (
                <p>Target value is larger — moving to the right subtree.</p>
              )}
              {!activeLine && <p className="text-slate-500">Click Insert or Search to see the code walkthrough.</p>}
            </div>

            <div className="mt-6 pt-4 text-xs text-slate-500 border-t border-slate-800">
              💡 <strong>Tip:</strong> A balanced BST keeps operations at O(log n), but an
              unbalanced one (e.g. inserting sorted values in order) can degrade to O(n) —
              this is why self-balancing trees like AVL or Red-Black trees exist.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
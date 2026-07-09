# complexity_analyzer.py
import re


def _count_loop_nesting(code: str) -> int:
    """
    Roughly estimates the deepest level of nested loops by tracking
    indentation of 'for'/'while' lines. Works for Python-style indented code.
    """
    lines = code.split("\n")
    max_depth = 0
    stack = []

    for line in lines:
        stripped = line.strip()
        indent = len(line) - len(line.lstrip())

        while stack and indent <= stack[-1]:
            stack.pop()

        if re.match(r'^(for|while)\b', stripped):
            stack.append(indent)
            max_depth = max(max_depth, len(stack))

    return max_depth


def _detect_recursion(code: str) -> bool:
    """
    Detects recursion by checking if a defined function calls itself.
    """
    func_defs = re.findall(r'def\s+(\w+)\s*\(', code)

    for fname in set(func_defs):
        calls = re.findall(r'\b' + re.escape(fname) + r'\s*\(', code)
        if len(calls) > 1:
            return True
    return False


def _detect_extra_space_usage(code: str) -> bool:
    """
    Detects usage of common auxiliary data structures.
    """
    patterns = [
        r'\[\s*\]',
        r'\{\s*\}',
        r'\bset\(\)',
        r'\bdict\(\)',
    ]
    return any(re.search(p, code) for p in patterns)


def analyze_complexity(code: str):
    if not code or not code.strip():
        return {"error": "No code provided"}

    nesting_depth = _count_loop_nesting(code)
    has_recursion = _detect_recursion(code)
    uses_extra_space = _detect_extra_space_usage(code)

    # ---- Time complexity estimate ----
    if has_recursion and nesting_depth == 0:
        time_complexity = "O(2^n) or O(n) depending on recursion type"
        time_note = "Recursion detected without loops. If the function makes more than one recursive call per invocation, complexity is exponential. If it makes exactly one recursive call, it's linear."
    elif has_recursion and nesting_depth > 0:
        time_complexity = f"O(n^{nesting_depth} * recursion factor)"
        time_note = "Both loops and recursion detected — check if the loop and recursion can be merged or if memoization can help."
    elif nesting_depth >= 3:
        time_complexity = f"O(n^{nesting_depth})"
        time_note = f"{nesting_depth} levels of nested loops detected — this grows very fast for large inputs."
    elif nesting_depth == 2:
        time_complexity = "O(n^2)"
        time_note = "Two nested loops detected — quadratic time complexity."
    elif nesting_depth == 1:
        time_complexity = "O(n)"
        time_note = "Single loop detected — linear time complexity."
    else:
        time_complexity = "O(1)"
        time_note = "No loops or recursion detected — constant time complexity."

    if re.search(r'\.sort\(|\bsorted\(', code):
        time_note += " Note: a sort() call was detected, which is O(n log n) by itself."

    # ---- Space complexity estimate ----
    if uses_extra_space and has_recursion:
        space_complexity = "O(n)"
        space_note = "Extra data structures plus recursion call stack detected."
    elif uses_extra_space:
        space_complexity = "O(n)"
        space_note = "Additional list/set/dict structures detected — likely linear extra space."
    elif has_recursion:
        space_complexity = "O(n)"
        space_note = "Recursion detected — call stack grows with recursion depth."
    else:
        space_complexity = "O(1)"
        space_note = "No extra data structures or recursion detected — constant space."

    # ---- Optimization suggestions ----
    suggestions = []
    if nesting_depth >= 2:
        suggestions.append("Consider using a hash map/set to reduce nested loops to a single pass.")
    if has_recursion and not re.search(r'memo|cache|dp\[|lru_cache', code, re.IGNORECASE):
        suggestions.append("Recursion without memoization detected — consider adding memoization.")
    if re.search(r'\.sort\(|\bsorted\(', code) and nesting_depth >= 1:
        suggestions.append("Sorting inside a loop detected — try sorting once outside the loop.")
    if not suggestions:
        suggestions.append("No obvious optimization red flags found. Code looks reasonably efficient.")

    return {
        "time_complexity": time_complexity,
        "time_note": time_note,
        "space_complexity": space_complexity,
        "space_note": space_note,
        "loop_nesting_depth": nesting_depth,
        "recursion_detected": has_recursion,
        "suggestions": suggestions,
    }
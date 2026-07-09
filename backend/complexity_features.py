# complexity_features.py
import ast


class ComplexityFeatureExtractor(ast.NodeVisitor):
    def __init__(self):
        self.max_loop_depth = 0
        self.current_loop_depth = 0
        self.num_loops = 0
        self.num_conditionals = 0
        self.function_names = set()
        self.calls_per_function = {}
        self.uses_extra_structure = 0
        self.uses_sort = 0

    def visit_FunctionDef(self, node):
        self.function_names.add(node.name)
        self.generic_visit(node)

    def visit_For(self, node):
        self._enter_loop()
        self.generic_visit(node)
        self._exit_loop()

    def visit_While(self, node):
        self._enter_loop()
        self.generic_visit(node)
        self._exit_loop()

    def _enter_loop(self):
        self.num_loops += 1
        self.current_loop_depth += 1
        self.max_loop_depth = max(self.max_loop_depth, self.current_loop_depth)

    def _exit_loop(self):
        self.current_loop_depth -= 1

    def visit_If(self, node):
        self.num_conditionals += 1
        self.generic_visit(node)

    def visit_Call(self, node):
        # detect recursive calls: function calling its own name
        if isinstance(node.func, ast.Name):
            fname = node.func.id
            self.calls_per_function[fname] = self.calls_per_function.get(fname, 0) + 1
            if fname in ("sorted",):
                self.uses_sort = 1
        if isinstance(node.func, ast.Attribute) and node.func.attr == "sort":
            self.uses_sort = 1
        self.generic_visit(node)

    def visit_List(self, node):
        self.uses_extra_structure = 1
        self.generic_visit(node)

    def visit_Dict(self, node):
        self.uses_extra_structure = 1
        self.generic_visit(node)

    def visit_Set(self, node):
        self.uses_extra_structure = 1
        self.generic_visit(node)


def extract_features(code: str) -> dict:
    """
    Parses Python code and returns a numeric feature dict suitable for ML input.
    Returns None if the code can't be parsed (syntax error).
    """
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return None

    extractor = ComplexityFeatureExtractor()
    extractor.visit(tree)

    # recursion: a function's name is called more times than it's "expected"
    # to be called externally -> heuristic: called >=1 time from within its own body
    recursive_call_count = 0
    for fname in extractor.function_names:
        if extractor.calls_per_function.get(fname, 0) >= 1:
            recursive_call_count = max(
                recursive_call_count, extractor.calls_per_function[fname]
            )

    has_recursion = 1 if recursive_call_count > 0 else 0

    return {
        "num_loops": extractor.num_loops,
        "max_loop_depth": extractor.max_loop_depth,
        "num_conditionals": extractor.num_conditionals,
        "has_recursion": has_recursion,
        "num_recursive_calls": recursive_call_count,
        "uses_extra_structure": extractor.uses_extra_structure,
        "uses_sort": extractor.uses_sort,
    }
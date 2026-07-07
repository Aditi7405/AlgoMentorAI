TOPICS = {
    "arrays": {
        "id": "arrays",
        "title": "Arrays",
        "theory": (
            "An array is a collection of elements of the same type, stored in "
            "contiguous memory locations. Each element can be accessed using "
            "an index (starting from 0). The size of an array is fixed once "
            "it is created."
        ),
        "example": (
            "arr = [10, 20, 30, 40, 50]\n"
            "arr[0] -> 10  (first element)\n"
            "arr[2] -> 30  (third element)\n"
            "arr.length -> 5"
        ),
        "complexity": {
            "access": "O(1)",
            "search": "O(n)",
            "insertion": "O(n)",
            "deletion": "O(n)",
        },
        "mcqs": [
            {
                "question": "What is the index of the first element in an array?",
                "options": ["0", "1", "-1", "Depends"],
                "answer": "0",
            },
            {
                "question": "What is the time complexity to access an element in an array?",
                "options": ["O(1)", "O(n)", "O(log n)", "O(n^2)"],
                "answer": "O(1)",
            },
            {
                "question": "When can the size of an array change?",
                "options": [
                    "Never (fixed size)",
                    "Anytime",
                    "Only during insertion",
                    "Only during deletion",
                ],
                "answer": "Never (fixed size)",
            },
        ],
    },
    "linked-list": {
        "id": "linked-list",
        "title": "Linked List",
        "theory": (
            "A linked list is a linear data structure where each element "
            "(node) consists of two parts: the data and a pointer to the "
            "next node. Unlike arrays, memory is not contiguous, so the size "
            "can grow or shrink dynamically."
        ),
        "example": (
            "Node 1 [data: 10, next -> Node 2]\n"
            "Node 2 [data: 20, next -> Node 3]\n"
            "Node 3 [data: 30, next -> None]\n\n"
            "Head -> Node 1 -> Node 2 -> Node 3 -> None"
        ),
        "complexity": {
            "access": "O(n)",
            "search": "O(n)",
            "insertion": "O(1)",
            "deletion": "O(1)",
        },
        "mcqs": [
            {
                "question": "What does each node in a linked list contain?",
                "options": [
                    "Only data",
                    "Data and the address of the next node",
                    "Only an address",
                    "An index number",
                ],
                "answer": "Data and the address of the next node",
            },
            {
                "question": "What is the time complexity of inserting at the beginning of a linked list?",
                "options": ["O(1)", "O(n)", "O(log n)", "O(n^2)"],
                "answer": "O(1)",
            },
            {
                "question": "What does the 'next' of the last node point to?",
                "options": ["First node", "None/Null", "Itself", "A random node"],
                "answer": "None/Null",
            },
        ],
    },
    "stack": {
        "id": "stack",
        "title": "Stack",
        "theory": (
            "A stack is a linear data structure that follows the LIFO "
            "(Last In First Out) principle - the element inserted last is "
            "the first one to be removed. Think of a stack of plates: the "
            "plate on top is the one you pick up first."
        ),
        "example": (
            "push(10) -> Stack: [10]\n"
            "push(20) -> Stack: [10, 20]\n"
            "push(30) -> Stack: [10, 20, 30]\n"
            "pop()    -> removes 30, Stack: [10, 20]\n"
            "peek()   -> 20 (view top without removing)"
        ),
        "complexity": {
            "access": "O(n)",
            "search": "O(n)",
            "insertion": "O(1)",
            "deletion": "O(1)",
        },
        "mcqs": [
            {
                "question": "What principle does a stack follow?",
                "options": ["FIFO", "LIFO", "Random", "Priority based"],
                "answer": "LIFO",
            },
            {
                "question": "What is the operation to add an element to a stack called?",
                "options": ["Enqueue", "Push", "Insert", "Append"],
                "answer": "Push",
            },
            {
                "question": "What is the operation to remove an element from a stack called?",
                "options": ["Dequeue", "Pop", "Delete", "Remove"],
                "answer": "Pop",
            },
        ],
    },
    "queue": {
        "id": "queue",
        "title": "Queue",
        "theory": (
            "A queue is a linear data structure that follows the FIFO "
            "(First In First Out) principle - the element inserted first is "
            "the first one to be removed. Think of a line of people: "
            "whoever arrives first leaves first."
        ),
        "example": (
            "enqueue(10) -> Queue: [10]\n"
            "enqueue(20) -> Queue: [10, 20]\n"
            "enqueue(30) -> Queue: [10, 20, 30]\n"
            "dequeue()   -> removes 10, Queue: [20, 30]"
        ),
        "complexity": {
            "access": "O(n)",
            "search": "O(n)",
            "insertion": "O(1)",
            "deletion": "O(1)",
        },
        "mcqs": [
            {
                "question": "What principle does a queue follow?",
                "options": ["LIFO", "FIFO", "Random", "Priority based"],
                "answer": "FIFO",
            },
            {
                "question": "What is the operation to add an element to a queue called?",
                "options": ["Push", "Enqueue", "Insert", "Append"],
                "answer": "Enqueue",
            },
            {
                "question": "Which element is removed first from a queue?",
                "options": [
                    "The one inserted last",
                    "The one inserted first",
                    "A random element",
                    "The middle element",
                ],
                "answer": "The one inserted first",
            },
        ],
    },
    "trees": {
        "id": "trees",
        "title": "Trees",
        "theory": (
            "A tree is a hierarchical (non-linear) data structure where "
            "nodes are connected in a parent-child relationship. The "
            "topmost node is called the 'root'. Each node can have child "
            "nodes. A node with no children is called a 'leaf'."
        ),
        "example": (
            "        10 (root)\n"
            "       /  \\\n"
            "      5    15\n"
            "     / \\     \\\n"
            "    3   7     20\n\n"
            "5 and 15 are children of 10.\n"
            "3, 7, and 20 are leaf nodes (no children)."
        ),
        "complexity": {
            "access": "O(log n)",
            "search": "O(log n)",
            "insertion": "O(log n)",
            "deletion": "O(log n)",
        },
        "mcqs": [
            {
                "question": "What is the topmost node of a tree called?",
                "options": ["Leaf", "Root", "Child", "Parent"],
                "answer": "Root",
            },
            {
                "question": "What is a node with no children called?",
                "options": ["Root", "Parent", "Leaf", "Branch"],
                "answer": "Leaf",
            },
            {
                "question": "What is the search time complexity in a balanced Binary Search Tree?",
                "options": ["O(1)", "O(n)", "O(log n)", "O(n^2)"],
                "answer": "O(log n)",
            },
        ],
    },
    "graphs": {
        "id": "graphs",
        "title": "Graphs",
        "theory": (
            "A graph is a data structure consisting of nodes (vertices) and "
            "connections between them (edges). Unlike a tree, a graph has no "
            "fixed hierarchy - any node can connect to any other node. "
            "Social networks, maps, and computer networks are real-life "
            "examples of graphs."
        ),
        "example": (
            "Vertices: A, B, C, D\n"
            "Edges: A-B, B-C, C-D, D-A\n\n"
            "    A --- B\n"
            "    |      |\n"
            "    D --- C\n\n"
            "This is a cycle graph - starting from A, you can return to A."
        ),
        "complexity": {
            "access": "O(1) [in an adjacency list]",
            "search": "O(V + E)",
            "insertion": "O(1)",
            "deletion": "O(V + E)",
        },
        "mcqs": [
            {
                "question": "What are the nodes in a graph called?",
                "options": ["Edges", "Vertices", "Leaves", "Roots"],
                "answer": "Vertices",
            },
            {
                "question": "What are the connections in a graph called?",
                "options": ["Vertices", "Nodes", "Edges", "Branches"],
                "answer": "Edges",
            },
            {
                "question": "What is the key difference between a tree and a graph?",
                "options": [
                    "A tree has hierarchy, a graph does not",
                    "A graph has hierarchy, a tree does not",
                    "They are the same",
                    "A tree has no edges",
                ],
                "answer": "A tree has hierarchy, a graph does not",
            },
        ],
    },
    "dp-basics": {
        "id": "dp-basics",
        "title": "DP Basics",
        "theory": (
            "Dynamic Programming (DP) is a technique where a complex problem "
            "is broken down into smaller subproblems, and the results of "
            "those subproblems are stored (memoization) so the same "
            "subproblem doesn't need to be solved again. This greatly "
            "reduces time complexity when a problem has overlapping "
            "subproblems."
        ),
        "example": (
            "Fibonacci without DP: fib(5) repeatedly recalculates fib(3), "
            "fib(2), etc. (slow, O(2^n)).\n\n"
            "Fibonacci with DP (memoization):\n"
            "memo = {}\n"
            "fib(0) = 0, fib(1) = 1\n"
            "fib(n) = fib(n-1) + fib(n-2), store the result in memo\n\n"
            "Now if fib(3) is needed again, it's fetched directly from "
            "memo instead of being recalculated."
        ),
        "complexity": {
            "access": "O(1) [memo lookup]",
            "search": "Depends on problem",
            "insertion": "O(1) [storing in memo]",
            "deletion": "Generally not needed",
        },
        "mcqs": [
            {
                "question": "What is the main idea behind Dynamic Programming?",
                "options": [
                    "Solving the entire problem in one step",
                    "Storing subproblem results to reuse them",
                    "Making random guesses",
                    "Using only recursion without storage",
                ],
                "answer": "Storing subproblem results to reuse them",
            },
            {
                "question": "What is the technique of storing results called?",
                "options": ["Recursion", "Memoization", "Iteration", "Sorting"],
                "answer": "Memoization",
            },
            {
                "question": "DP is most useful for which type of problems?",
                "options": [
                    "Problems with overlapping subproblems",
                    "Problems where every subproblem is unique",
                    "Only sorting problems",
                    "Only searching problems",
                ],
                "answer": "Problems with overlapping subproblems",
            },
        ],
    },
}


def get_all_topics_summary():
    """Returns only id and title - used for the topic list page."""
    return [{"id": t["id"], "title": t["title"]} for t in TOPICS.values()]


def get_topic_detail(topic_id: str):
    """Returns full topic data (theory + example), without the MCQs."""
    topic = TOPICS.get(topic_id)
    if not topic:
        return None
    return {
        "id": topic["id"],
        "title": topic["title"],
        "theory": topic["theory"],
        "example": topic["example"],
        "complexity": topic["complexity"],
    }


def get_topic_quiz(topic_id: str):
    """Returns the MCQs for a topic (answers included - simple version)."""
    topic = TOPICS.get(topic_id)
    if not topic:
        return None
    return topic["mcqs"]
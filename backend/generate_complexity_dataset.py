# generate_complexity_dataset.py
import random
import csv

random.seed(42)

rows = []

def add_samples(label, n, loop_range, depth_range, cond_range, recursion_prob, extra_struct_prob, sort_prob):
    for _ in range(n):
        rows.append({
            "num_loops": random.randint(*loop_range),
            "max_loop_depth": random.randint(*depth_range),
            "num_conditionals": random.randint(*cond_range),
            "has_recursion": 1 if random.random() < recursion_prob else 0,
            "num_recursive_calls": random.randint(1, 3) if random.random() < recursion_prob else 0,
            "uses_extra_structure": 1 if random.random() < extra_struct_prob else 0,
            "uses_sort": 1 if random.random() < sort_prob else 0,
            "label": label,
        })

# O(1) — no loops, no recursion
add_samples("O(1)", 40, (0, 0), (0, 0), (0, 3), 0.0, 0.1, 0.0)

# O(n) — single loop, no recursion
add_samples("O(n)", 40, (1, 1), (1, 1), (0, 3), 0.0, 0.3, 0.0)

# O(n log n) — single loop + sort, or divide-conquer style recursion
add_samples("O(n log n)", 30, (0, 1), (0, 1), (0, 2), 0.3, 0.3, 0.7)

# O(n^2) — two nested loops
add_samples("O(n^2)", 40, (2, 2), (2, 2), (0, 3), 0.0, 0.3, 0.0)

# O(n^3) — three nested loops
add_samples("O(n^3)", 20, (3, 3), (3, 3), (0, 3), 0.0, 0.2, 0.0)

# O(2^n) — recursion with multiple recursive calls, no loops
add_samples("O(2^n)", 30, (0, 0), (0, 0), (0, 3), 1.0, 0.1, 0.0)

random.shuffle(rows)

with open("complexity_dataset.csv", "w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
    writer.writeheader()
    writer.writerows(rows)

print(f"Generated {len(rows)} samples -> complexity_dataset.csv")
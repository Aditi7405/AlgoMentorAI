import sqlite3
import random
from datetime import datetime, timedelta

conn = sqlite3.connect("algomentor.db")
cursor = conn.cursor()

topics = ["arrays", "linked_list", "stacks", "queues", "trees", "graphs", "sorting"]

# Existing user_ids nikal lo, warna dummy user_id 1-5 use karo
cursor.execute("SELECT DISTINCT id FROM users LIMIT 5;")
users = [row[0] for row in cursor.fetchall()]
if not users:
    users = [1, 2, 3, 4, 5]

rows_added = 0
for _ in range(60):
    user_id = random.choice(users)
    topic = random.choice(topics)
    total_questions = random.choice([3, 5, 10])
    score = random.randint(0, total_questions)
    days_ago = random.randint(0, 30)
    completed_at = (datetime.now() - timedelta(days=days_ago)).strftime("%Y-%m-%d %H:%M:%S")

    cursor.execute(
        "INSERT INTO progress (user_id, topic_id, score, total_questions, completed_at) VALUES (?, ?, ?, ?, ?)",
        (user_id, topic, score, total_questions, completed_at)
    )
    rows_added += 1

conn.commit()
conn.close()
print(f"{rows_added} dummy rows added successfully.")
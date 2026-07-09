import sqlite3

DB_PATH = "algomentor.db"


def get_adaptive_difficulty(user_id: int, topic_id: str) -> str:
    """
    Looks at the user's past performance on this topic (from the progress table)
    and decides what difficulty level new questions should be generated at.
    """
    if not user_id:
        return "medium"

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(
        "SELECT score, total_questions FROM progress WHERE user_id = ? AND topic_id = ?",
        (user_id, topic_id.lower().strip())
    )
    rows = cursor.fetchall()
    conn.close()

    if not rows:
        return "medium"  # no history yet for this topic, start neutral

    total_score = sum(r[0] for r in rows)
    total_qs = sum(r[1] for r in rows)

    if total_qs == 0:
        return "medium"

    avg_percentage = (total_score / total_qs) * 100

    if avg_percentage < 40:
        return "easy"
    elif avg_percentage <= 70:
        return "medium"
    else:
        return "hard"
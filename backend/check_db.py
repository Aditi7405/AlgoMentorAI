import sqlite3
conn = sqlite3.connect("algomentor.db")
cursor = conn.cursor()

cursor.execute("PRAGMA table_info(progress);")
print("Progress table columns:", cursor.fetchall())

cursor.execute("SELECT * FROM progress LIMIT 5;")
print("Sample data:", cursor.fetchall())

conn.close()
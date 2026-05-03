import sqlite3

DB = "scores.db"

def init_db():
    with sqlite3.connect(DB) as con:
        con.execute("""
            CREATE TABLE IF NOT EXISTS scores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                score INTEGER NOT NULL,
                taqwa INTEGER NOT NULL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        """)

def get_leaderboard():
    with sqlite3.connect(DB) as con:
        rows = con.execute(
            "SELECT name, score, taqwa FROM scores ORDER BY taqwa DESC, score DESC LIMIT 10"
        ).fetchall()
    return [{"name": r[0], "score": r[1], "taqwa": r[2]} for r in rows]

def save_score(name, score, taqwa):
    with sqlite3.connect(DB) as con:
        con.execute("INSERT INTO scores (name, score, taqwa) VALUES (?, ?, ?)", (name, score, taqwa))

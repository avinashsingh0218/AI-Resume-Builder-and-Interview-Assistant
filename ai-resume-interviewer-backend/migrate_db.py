"""
Safe database migration script.
Run once: python migrate_db.py

- Adds new columns to existing tables (is_verified, verification_token,
  verification_token_expiry to users; mock_type to interview_sessions)
- Creates new tables: reviews, mock_attempts
- Sets all existing users to is_verified=True so they're not locked out
"""

import sqlite3
import sys
import os

# Path to the database (relative to this script)
DB_PATH = os.path.join(os.path.dirname(__file__), "ai_resume.db")


def column_exists(cursor, table: str, column: str) -> bool:
    cursor.execute(f"PRAGMA table_info({table})")
    return any(row[1] == column for row in cursor.fetchall())


def table_exists(cursor, table: str) -> bool:
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name=?", (table,))
    return cursor.fetchone() is not None


def migrate():
    if not os.path.exists(DB_PATH):
        print(f"[ERROR] Database not found at: {DB_PATH}")
        print("Make sure you run this from the ai-resume-interviewer-backend directory.")
        sys.exit(1)

    print(f"[INFO] Connecting to database: {DB_PATH}")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # ── 1. Add is_verified to users ──────────────────────────────────────────
    if not column_exists(cursor, "users", "is_verified"):
        print("[MIGRATE] Adding users.is_verified ...")
        cursor.execute("ALTER TABLE users ADD COLUMN is_verified BOOLEAN DEFAULT 0")
        # Set all existing users as verified so they aren't locked out
        cursor.execute("UPDATE users SET is_verified = 1")
        print("[OK] All existing users marked as verified.")
    else:
        print("[SKIP] users.is_verified already exists.")

    # ── 2. Add verification_token to users ───────────────────────────────────
    if not column_exists(cursor, "users", "verification_token"):
        print("[MIGRATE] Adding users.verification_token ...")
        cursor.execute("ALTER TABLE users ADD COLUMN verification_token TEXT")
    else:
        print("[SKIP] users.verification_token already exists.")

    # ── 3. Add verification_token_expiry to users ────────────────────────────
    if not column_exists(cursor, "users", "verification_token_expiry"):
        print("[MIGRATE] Adding users.verification_token_expiry ...")
        cursor.execute("ALTER TABLE users ADD COLUMN verification_token_expiry DATETIME")
    else:
        print("[SKIP] users.verification_token_expiry already exists.")

    # ── 4. Add mock_type to interview_sessions ───────────────────────────────
    if table_exists(cursor, "interview_sessions"):
        if not column_exists(cursor, "interview_sessions", "mock_type"):
            print("[MIGRATE] Adding interview_sessions.mock_type ...")
            cursor.execute("ALTER TABLE interview_sessions ADD COLUMN mock_type TEXT DEFAULT 'Mock 1'")
        else:
            print("[SKIP] interview_sessions.mock_type already exists.")

    # ── 5. Create reviews table ───────────────────────────────────────────────
    if not table_exists(cursor, "reviews"):
        print("[MIGRATE] Creating reviews table ...")
        cursor.execute("""
            CREATE TABLE reviews (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL UNIQUE,
                rating INTEGER NOT NULL,
                comment TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """)
    else:
        print("[SKIP] reviews table already exists.")

    # ── 6. Create mock_attempts table ────────────────────────────────────────
    if not table_exists(cursor, "mock_attempts"):
        print("[MIGRATE] Creating mock_attempts table ...")
        cursor.execute("""
            CREATE TABLE mock_attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                session_id INTEGER,
                mock_type TEXT NOT NULL DEFAULT 'Mock 1',
                job_role TEXT,
                score REAL DEFAULT 0.0,
                time_taken INTEGER,
                feedback_summary TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id),
                FOREIGN KEY (session_id) REFERENCES interview_sessions(id)
            )
        """)
    else:
        print("[SKIP] mock_attempts table already exists.")

    conn.commit()
    conn.close()
    print("\n[SUCCESS] Migration complete. You're ready to start the server.")


if __name__ == "__main__":
    migrate()

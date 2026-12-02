import os
import mysql.connector
from dotenv import load_dotenv

load_dotenv()

def connect_db():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME")
    )

def save_result(filename, disease, confidence, risk, risk_level, user_id):
    db = None
    cursor = None

    try:
        db = connect_db()
        cursor = db.cursor()

        query = """
            INSERT INTO results
            (user_id, image, disease, confidence, risk, risk_level)
            VALUES (%s, %s, %s, %s, %s, %s)
        """

        values = (
            user_id,
            filename,
            disease,
            confidence,
            risk,
            risk_level
        )

        cursor.execute(query, values)
        db.commit()

        return True

    except mysql.connector.Error as error:
        if db:
            db.rollback()
        print("Database error:", error)
        raise

    finally:
        if cursor:
            cursor.close()

        if db and db.is_connected():
            db.close()
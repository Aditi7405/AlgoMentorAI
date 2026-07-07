# ml_predictor.py
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
import joblib
import sqlite3
import os

DB_PATH = "algomentor.db"
MODEL_PATH = "weak_topic_model.pkl"

def get_training_data():
    conn = sqlite3.connect(DB_PATH)
    query = """
        SELECT topic_id, score, total_questions,
               CASE WHEN (CAST(score AS FLOAT) / total_questions) < 0.5 THEN 1 ELSE 0 END as is_weak
        FROM progress
        WHERE total_questions > 0
    """
    df = pd.read_sql_query(query, conn)
    conn.close()
    return df

def train_model():
    df = get_training_data()
    if df.empty or len(df) < 10:
        print(f"Not enough data to train yet. Rows found: {len(df)}")
        return None

    df = pd.get_dummies(df, columns=["topic_id"], dtype=int)
    X = df.drop("is_weak", axis=1)
    y = df["is_weak"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = LogisticRegression(max_iter=500)
    model.fit(X_train, y_train)

    joblib.dump({"model": model, "columns": X.columns.tolist()}, MODEL_PATH)
    print(f"Model trained. Test accuracy: {model.score(X_test, y_test):.2f}")
    return model

def predict_weak_topic(topic_id: str, score: float, total_questions: float):
    if not os.path.exists(MODEL_PATH):
        return {"error": "Model not trained yet"}

    saved = joblib.load(MODEL_PATH)
    model = saved["model"]
    columns = saved["columns"]

    input_df = pd.DataFrame([{
        "score": score, "total_questions": total_questions
    }])
    for col in columns:
        if col.startswith("topic_id_"):
            input_df[col] = 1 if col == f"topic_id_{topic_id}" else 0

    input_df = input_df.reindex(columns=columns, fill_value=0)

    prediction = model.predict(input_df)[0]

    classes = list(model.classes_)
    proba_array = model.predict_proba(input_df)[0]
    if 1 in classes:
        probability = proba_array[classes.index(1)]
    else:
        probability = 0.0

    return {
        "is_weak_topic": bool(prediction),
        "confidence": round(float(probability), 2)
    }
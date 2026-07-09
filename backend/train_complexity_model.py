# train_complexity_model.py
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import pickle

FEATURE_COLUMNS = [
    "num_loops", "max_loop_depth", "num_conditionals",
    "has_recursion", "num_recursive_calls",
    "uses_extra_structure", "uses_sort",
]

def train_complexity_model():
    df = pd.read_csv("complexity_dataset.csv")

    X = df[FEATURE_COLUMNS]
    y = df["label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    preds = model.predict(X_test)
    acc = accuracy_score(y_test, preds)
    print(f"Model trained. Test accuracy: {acc:.2%}")

    with open("complexity_model.pkl", "wb") as f:
        pickle.dump(model, f)

    return acc

if __name__ == "__main__":
    train_complexity_model()
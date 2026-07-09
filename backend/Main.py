from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.sql import func
import hashlib
from adaptive_difficulty import get_adaptive_difficulty
from typing import Optional, List
from answer_analyzer import analyze_answer
from complexity_ml import predict_complexity_ml
from dsa_content import get_all_topics_summary, get_topic_detail, get_topic_quiz, TOPICS
from DoubtSolver import get_doubt_answer

from complexity_analyzer import analyze_complexity
from question_generator import generate_questions
from pydantic import BaseModel
from interview_simulator import generate_interview_question, evaluate_answer
from ml_predictor import train_model, predict_weak_topic
# ---------- DATABASE SETUP ----------
DATABASE_URL = "sqlite:///algomentor.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()


# ---------- TABLES ----------
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100))
    email = Column(String(150), unique=True)
    password = Column(String(255))


class Progress(Base):
    __tablename__ = "progress"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    topic_id = Column(String(100))
    score = Column(Integer)
    total_questions = Column(Integer)
    completed_at = Column(DateTime(timezone=True), server_default=func.now())


Base.metadata.create_all(bind=engine)


# ---------- REQUEST FORMATS ----------
class RegisterData(BaseModel):
    name: str
    email: str
    password: str


class LoginData(BaseModel):
    email: str
    password: str


class ProgressData(BaseModel):
    user_id: int
    topic_id: str
    score: int
    total_questions: int


class DoubtRequest(BaseModel):
    question: str


# ---------- APP SETUP ----------
app = FastAPI(title="AlgoMentor AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def simple_hash(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


# ---------- ROUTES: LOGIN/REGISTER ----------

@app.get("/")
def home():
    return {"message": "AlgoMentor AI backend is running"}


@app.post("/register")
def register(data: RegisterData):
    db = SessionLocal()
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        db.close()
        raise HTTPException(status_code=400, detail="Email is already registered")

    new_user = User(
        name=data.name,
        email=data.email,
        password=simple_hash(data.password)
    )
    db.add(new_user)
    db.commit()
    db.close()
    return {"message": "Registration successful!"}


@app.post("/login")
def login(data: LoginData):
    db = SessionLocal()
    user = db.query(User).filter(User.email == data.email).first()
    db.close()

    if not user:
        raise HTTPException(status_code=400, detail="Email not found")

    if user.password != simple_hash(data.password):
        raise HTTPException(status_code=400, detail="Incorrect password")

    return {
        "message": "Login successful!",
        "user": {"id": user.id, "name": user.name, "email": user.email}
    }


# ---------- ROUTES: DSA LEARNING MODULE ----------

@app.get("/topics")
def list_topics():
    return get_all_topics_summary()


@app.get("/topics/{topic_id}")
def topic_detail(topic_id: str):
    topic = get_topic_detail(topic_id)
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    return topic


@app.get("/topics/{topic_id}/quiz")
def topic_quiz(topic_id: str):
    quiz = get_topic_quiz(topic_id)
    if quiz is None:
        raise HTTPException(status_code=404, detail="Topic not found")
    return quiz


# ---------- ROUTES: PROGRESS TRACKING ----------

@app.post("/progress")
def save_progress(data: ProgressData):
    db = SessionLocal()
    new_progress = Progress(
        user_id=data.user_id,
        topic_id=data.topic_id,
        score=data.score,
        total_questions=data.total_questions,
    )
    db.add(new_progress)
    db.commit()
    db.close()
    return {"message": "Progress saved successfully!"}


@app.get("/progress/{user_id}")
def get_progress_summary(user_id: int):
    db = SessionLocal()
    records = db.query(Progress).filter(Progress.user_id == user_id).all()
    db.close()

    total_topics = len(TOPICS)

    best_per_topic = {}
    for r in records:
        percentage = round((r.score / r.total_questions) * 100) if r.total_questions else 0
        if r.topic_id not in best_per_topic or percentage > best_per_topic[r.topic_id]["percentage"]:
            best_per_topic[r.topic_id] = {
                "topic_id": r.topic_id,
                "title": TOPICS.get(r.topic_id, {}).get("title", r.topic_id),
                "score": r.score,
                "total_questions": r.total_questions,
                "percentage": percentage,
            }

    completed_topics = list(best_per_topic.values())
    topics_completed_count = len(completed_topics)

    if completed_topics:
        average_score = round(
            sum(t["percentage"] for t in completed_topics) / len(completed_topics)
        )
    else:
        average_score = 0

    weak_topics = [t["title"] for t in completed_topics if t["percentage"] < 50]

    # NAYA: har attempt ka poora history (chart ke liye)
    history = sorted(
        [
            {
                "topic_id": r.topic_id,
                "title": TOPICS.get(r.topic_id, {}).get("title", r.topic_id),
                "score": r.score,
                "total_questions": r.total_questions,
                "percentage": round((r.score / r.total_questions) * 100) if r.total_questions else 0,
                "completed_at": r.completed_at.strftime("%d %b, %H:%M") if r.completed_at else "",
            }
            for r in records
        ],
        key=lambda x: x["completed_at"]
    )

    return {
        "total_topics": total_topics,
        "topics_completed": topics_completed_count,
        "average_score": average_score,
        "completed_topics": completed_topics,
        "weak_topics": weak_topics,
        "history": history,
    }

# ---------- ROUTES: AI DOUBT SOLVER ----------

@app.post("/ask-doubt")
def ask_doubt(data: DoubtRequest):
    """Sends the student's question to Gemini and returns the answer."""
    if not data.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    try:
        answer = get_doubt_answer(data.question)
        return {"answer": answer}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")


class QuestionRequest(BaseModel):
    topic: str
    user_id: Optional[int] = None

@app.post("/api/generate-questions")
def generate_questions_endpoint(request: QuestionRequest):
    try:
        topic_id_normalized = request.topic.lower().strip().replace(" ", "_")
        difficulty = get_adaptive_difficulty(request.user_id, topic_id_normalized)
        questions = generate_questions(request.topic, difficulty)
        return {"questions": questions, "difficulty": difficulty}
    except Exception as e:
        return {"error": str(e)}


        # Add this import near your other imports in Main.py:



# --- Request models ---

class StartInterviewRequest(BaseModel):
    role: str 


class NextQuestionRequest(BaseModel):
    role: str
    asked_questions: list[str]  


class EvaluateAnswerRequest(BaseModel):
    question: str
    answer: str

@app.post("/api/interview/start")
def start_interview(request: StartInterviewRequest):
    try:
        result = generate_interview_question(request.role, [])
        return result  # {"question": "..."}
    except Exception as e:
        return {"error": str(e)}


@app.post("/api/interview/next-question")
def next_question(request: NextQuestionRequest):
    try:
        result = generate_interview_question(request.role, request.asked_questions)
        return result  # {"question": "..."}
    except Exception as e:
        return {"error": str(e)}


@app.post("/api/interview/evaluate")
def evaluate(request: EvaluateAnswerRequest):
    try:
        result = evaluate_answer(request.question, request.answer)
        return result  # {"score": int, "feedback": "...", "ideal_answer_summary": "..."}
    except Exception as e:
        return {"error": str(e)}
    

@app.post("/ml/train")
def train():
    result = train_model()
    if result is None:
        return {"status": "failed", "message": "Not enough data"}
    return {"status": "success", "message": "Model trained successfully"}

@app.get("/ml/predict")
def predict(topic_id: str, score: float, total_questions: float):
    return predict_weak_topic(topic_id, score, total_questions)


class AnswerRequest(BaseModel):
    answer: str
    expected_keywords: Optional[List[str]] = None

@app.post("/ml/analyze-answer")
def analyze(request: AnswerRequest):
    return analyze_answer(request.answer, request.expected_keywords)

class CodeRequest(BaseModel):
    code: str
@app.post("/ml/analyze-complexity-ml")
def analyze_code_ml(request: CodeRequest):
    return predict_complexity_ml(request.code)

@app.post("/ml/analyze-complexity")
def analyze_code_rule_based(request: CodeRequest):
    return analyze_complexity(request.code)
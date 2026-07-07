import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Topics from "./pages/Topics";
import TopicDetail from "./pages/TopicDetail";
import SortVisualizer from "./pages/SortVisualizer";
import BSTVisualizer from "./pages/BSTVisualizer";
import DoubtSolver from "./pages/doubt-solver";
import { getStoredUser } from "./api/auth";
import QuestionGenerator from "./pages/QuestionGenerator";
import InterviewSimulator from "./pages/InterviewSimulator";

export default function App() {
  // view: "login" | "register" | "dashboard" | "topics" | "topicDetail"
  //       | "sortVisualizer" | "bstVisualizer" | "doubtSolver"
  const [view, setView] = useState("login");
  const [user, setUser] = useState(null);
  const [selectedTopicId, setSelectedTopicId] = useState(null);

  useEffect(() => {
    const storedUser = getStoredUser();
    if (storedUser) {
      setUser(storedUser);
      setView("dashboard");
    }
  }, []);

  function handleLoginSuccess(loggedInUser) {
    setUser(loggedInUser);
    setView("dashboard");
  }

  function handleRegisterSuccess() {
    setView("login");
  }

  function handleLogout() {
    setUser(null);
    setView("login");
  }

  function handleSelectTopic(topicId) {
    setSelectedTopicId(topicId);
    setView("topicDetail");
  }

  if (view === "dashboard" && user) {
    return (
      <Dashboard
        user={user}
        onLogout={handleLogout}
        onGoToTopics={() => setView("topics")}
        onGoToSortVisualizer={() => setView("sortVisualizer")}
        onGoToBSTVisualizer={() => setView("bstVisualizer")}
        onGoToDoubtSolver={() => setView("doubtSolver")}
        onGoToQuestionGenerator={() => setView("questionGenerator")}
        onGoToInterviewSimulator={() => setView("interviewSimulator")}
      />
    );
  }

  if (view === "topics" && user) {
    return (
      <Topics
        onSelectTopic={handleSelectTopic}
        onBackToDashboard={() => setView("dashboard")}
      />
    );
  }

  if (view === "topicDetail" && user) {
    return (
      <TopicDetail
        topicId={selectedTopicId}
        user={user}
        onBackToTopics={() => setView("topics")}
      />
    );
  }

  if (view === "sortVisualizer" && user) {
    return <SortVisualizer onBackToDashboard={() => setView("dashboard")} />;
  }
  if (view === "bstVisualizer" && user) {
    return <BSTVisualizer onBackToDashboard={() => setView("dashboard")} />;
  }
  if (view === "doubtSolver" && user) {
    return <DoubtSolver onBackToDashboard={() => setView("dashboard")} />;
  }
  if (view === "register") {
    return <Register onRegisterSuccess={handleRegisterSuccess} goToLogin={() => setView("login")} />;
  }
  if (view === "questionGenerator" && user) {
  return <QuestionGenerator onBackToDashboard={() => setView("dashboard")} />;
}
if (view === "interviewSimulator" && user) {
  return <InterviewSimulator onBackToDashboard={() => setView("dashboard")} />;
}

  return <Login onLoginSuccess={handleLoginSuccess} goToRegister={() => setView("register")} />;
}
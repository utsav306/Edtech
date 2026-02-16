import React, { useState } from "react";
import {
  AssessmentProvider,
  useActiveQuestion,
  useAssessmentActions,
} from "./store/assessmentStore.jsx";
import QuestionSidebar from "./components/QuestionSidebar.jsx";
import McqEditor from "./components/McqEditor.jsx";
import OrderingEditor from "./components/OrderingEditor.jsx";
import HotspotEditor from "./components/HotspotEditor.jsx";
import MetadataPanel from "./components/MetadataPanel.jsx";
import WelcomeScreen from "./components/WelcomeScreen.jsx";
import AiSuggestPanel from "./components/AiSuggestPanel.jsx";
import "./App.css";

function AppContent() {
  const activeQuestion = useActiveQuestion();
  const { saveDraft } = useAssessmentActions();
  const [saveMessage, setSaveMessage] = useState("");
  const [publishMessage, setPublishMessage] = useState("");

  const handleSaveDraft = () => {
    const success = saveDraft();
    if (success) {
      setSaveMessage("Draft saved successfully!");
      setTimeout(() => setSaveMessage(""), 3000);
    } else {
      setSaveMessage("Failed to save draft");
      setTimeout(() => setSaveMessage(""), 3000);
    }
  };

  const handlePublish = () => {
    setPublishMessage("Publishing feature coming soon!");
    setTimeout(() => setPublishMessage(""), 3000);
  };

  return (
    <div
      className="min-h-screen"
      style={{
        background: "var(--color-bg-primary)",
        color: "var(--color-text-primary)",
      }}
    >
      {/* Header */}
      <header
        style={{
          borderBottom: "1px solid var(--color-border-subtle)",
          background: "var(--color-bg-secondary)",
          padding: "1.25rem 2rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h1
              className="text-gradient-primary"
              style={{
                fontSize: "1.75rem",
                fontWeight: "700",
                marginBottom: "0.25rem",
              }}
            >
              Assessment Authoring Studio
            </h1>
            <p
              style={{
                fontSize: "0.875rem",
                color: "var(--color-text-tertiary)",
              }}
            >
              Create engaging assessments with AI assistance
            </p>
          </div>
          <div
            style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}
          >
            {saveMessage && (
              <span
                style={{
                  fontSize: "0.875rem",
                  color: "var(--color-text-success)",
                  marginRight: "0.5rem",
                }}
              >
                {saveMessage}
              </span>
            )}
            {publishMessage && (
              <span
                style={{
                  fontSize: "0.875rem",
                  color: "var(--color-text-info)",
                  marginRight: "0.5rem",
                }}
              >
                {publishMessage}
              </span>
            )}
            <button className="btn btn-ghost" onClick={handleSaveDraft}>
              <span>💾</span>
              Save Draft
            </button>
            <button className="btn btn-primary" onClick={handlePublish}>
              <span>✓</span>
              Publish
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout - Three Panels */}
      <div
        style={{
          display: "flex",
          height: "calc(100vh - 85px)",
        }}
      >
        {/* Left Sidebar - Question List */}
        <QuestionSidebar />

        {/* Center Panel - Question Editor */}
        <div style={{ flex: 1, overflowY: "auto", padding: "2rem" }}>
          <div style={{ maxWidth: "56rem", margin: "0 auto" }}>
            {/* AI Suggest Panel */}
            <AiSuggestPanel />

            {/* Editor Content */}
            {activeQuestion ? (
              activeQuestion.type === "mcq" ? (
                <McqEditor />
              ) : activeQuestion.type === "ordering" ? (
                <OrderingEditor />
              ) : activeQuestion.type === "hotspot" ? (
                <HotspotEditor />
              ) : (
                <div
                  className="animate-fade-in"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "2rem",
                  }}
                >
                  <div
                    className="glass-panel"
                    style={{ padding: "2rem", textAlign: "center" }}
                  >
                    <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>
                      ❓
                    </div>
                    <h3
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: "600",
                        marginBottom: "0.5rem",
                      }}
                    >
                      Unknown Question Type
                    </h3>
                    <p style={{ color: "var(--color-text-secondary)" }}>
                      This question type is not supported
                    </p>
                  </div>
                </div>
              )
            ) : (
              <WelcomeScreen />
            )}
          </div>
        </div>

        {/* Right Sidebar - Metadata Panel */}
        <MetadataPanel />
      </div>
    </div>
  );
}

function App() {
  return (
    <AssessmentProvider>
      <AppContent />
    </AssessmentProvider>
  );
}

export default App;

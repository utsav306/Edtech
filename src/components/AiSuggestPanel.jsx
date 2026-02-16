import React, { useState } from "react";
import { useAssessment, ACTIONS } from "../store/assessmentStore.jsx";
import { getAiSuggestion } from "../utils/aiMockData.js";

export default function AiSuggestPanel() {
  const { dispatch } = useAssessment();
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      alert("Please enter a topic");
      return;
    }

    setIsGenerating(true);

    // Simulate AI thinking time with typing animation
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const suggestion = getAiSuggestion(topic);

    // Dispatch AI_POPULATE action to add the question
    dispatch({
      type: ACTIONS.AI_POPULATE,
      payload: suggestion,
    });

    setIsGenerating(false);
    setTopic("");
  };

  return (
    <div
      className="glass-panel"
      style={{
        padding: "1.5rem",
        marginBottom: "1.5rem",
        background:
          "linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)",
        borderColor: "var(--color-accent-purple)",
      }}
    >
      <div style={{ marginBottom: "1rem" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            marginBottom: "0.5rem",
          }}
        >
          <span style={{ fontSize: "1.5rem" }}>✨</span>
          <h3 style={{ fontSize: "1.125rem", fontWeight: "600" }}>
            AI Question Generator
          </h3>
        </div>
        <p
          style={{ fontSize: "0.875rem", color: "var(--color-text-tertiary)" }}
        >
          Enter a topic and let AI generate a question for you
        </p>
      </div>

      <div style={{ position: "relative" }}>
        <div
          style={{ display: "flex", gap: "0.75rem", marginBottom: "0.5rem" }}
        >
          <input
            type="text"
            className="input"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., Linear Programming, Photosynthesis, World War II..."
            style={{ flex: 1 }}
            disabled={isGenerating}
          />
          <button
            className="btn btn-primary"
            onClick={handleGenerate}
            disabled={isGenerating || !topic.trim()}
            style={{
              minWidth: "120px",
              background: isGenerating
                ? "var(--gradient-secondary)"
                : "var(--gradient-primary)",
            }}
          >
            {isGenerating ? (
              <>
                <span className="animate-pulse">⏳</span>
                Generating...
              </>
            ) : (
              <>
                <span>✨</span>
                Generate
              </>
            )}
          </button>
        </div>
      </div>

      {isGenerating && (
        <div
          className="animate-fade-in"
          style={{
            marginTop: "1rem",
            padding: "1rem",
            background: "rgba(139, 92, 246, 0.1)",
            borderRadius: "var(--radius-button)",
            fontSize: "0.875rem",
            color: "var(--color-accent-purple)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              marginBottom: "0.5rem",
            }}
          >
            <span className="animate-pulse">🤖</span>
            <strong>AI is thinking...</strong>
          </div>
          <div
            className="animate-pulse"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Analyzing topic, generating question stem, creating options, and
            adding metadata...
          </div>
        </div>
      )}

      <div
        style={{
          marginTop: "1rem",
          padding: "0.75rem",
          background: "rgba(59, 130, 246, 0.05)",
          borderRadius: "var(--radius-button)",
          fontSize: "0.75rem",
          color: "var(--color-text-tertiary)",
        }}
      >
        <strong>💡 Try these topics:</strong> Linear Programming,
        Photosynthesis, Cell Structure, World War II, Python Functions, Chemical
        Reactions
      </div>
    </div>
  );
}

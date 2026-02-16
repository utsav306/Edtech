import React from "react";
import { useAssessment, ACTIONS } from "../store/assessmentStore.jsx";

export default function WelcomeScreen() {
  const { dispatch } = useAssessment();

  const handleAddQuestion = (type) => {
    dispatch({ type: ACTIONS.ADD_QUESTION, payload: { type } });
  };

  return (
    <div
      className="glass-panel animate-fade-in"
      style={{ padding: "3rem 2rem", position: "relative", zIndex: 1 }}
    >
      <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
        <div style={{ fontSize: "4rem", marginBottom: "1.5rem" }}>🎯</div>
        <h3
          style={{
            fontSize: "1.5rem",
            fontWeight: "600",
            marginBottom: "0.75rem",
          }}
        >
          Welcome to Assessment Studio
        </h3>
        <p
          style={{
            color: "var(--color-text-secondary)",
            marginBottom: "2rem",
            fontSize: "1rem",
          }}
        >
          Start by adding your first question - click on a question type below
        </p>
        <div
          style={{
            display: "flex",
            gap: "1.5rem",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <div
            className="glass-panel glass-panel-hover"
            onClick={() => handleAddQuestion("mcq")}
            style={{
              padding: "2rem 2.5rem",
              textAlign: "center",
              cursor: "pointer",
              minWidth: "140px",
            }}
          >
            <div style={{ fontSize: "3rem", marginBottom: "0.75rem" }}>☑️</div>
            <div style={{ fontSize: "0.875rem", fontWeight: "500" }}>
              Multiple Choice
            </div>
          </div>
          <div
            className="glass-panel glass-panel-hover"
            onClick={() => handleAddQuestion("ordering")}
            style={{
              padding: "2rem 2.5rem",
              textAlign: "center",
              cursor: "pointer",
              minWidth: "140px",
            }}
          >
            <div style={{ fontSize: "3rem", marginBottom: "0.75rem" }}>🔢</div>
            <div style={{ fontSize: "0.875rem", fontWeight: "500" }}>
              Ordering
            </div>
          </div>
          <div
            className="glass-panel glass-panel-hover"
            onClick={() => handleAddQuestion("hotspot")}
            style={{
              padding: "2rem 2.5rem",
              textAlign: "center",
              cursor: "pointer",
              minWidth: "140px",
            }}
          >
            <div style={{ fontSize: "3rem", marginBottom: "0.75rem" }}>🎯</div>
            <div style={{ fontSize: "0.875rem", fontWeight: "500" }}>
              Hotspot
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

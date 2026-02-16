import React, { createContext, useContext, useReducer } from "react";
import { DEFAULT_QUESTION_TEMPLATES } from "../utils/constants";

/**
 * Assessment Store using React Context + useReducer
 * Manages global state for the assessment authoring interface
 */

const AssessmentContext = createContext(null);

// Initial state
const initialState = {
  assessment: {
    id: crypto.randomUUID(),
    title: "Untitled Assessment",
    mode: "formative", // 'formative' | 'summative'
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  questions: [],
  activeQuestionId: null,
};

// Action types
export const ACTIONS = {
  SET_ASSESSMENT_TITLE: "SET_ASSESSMENT_TITLE",
  SET_ASSESSMENT_MODE: "SET_ASSESSMENT_MODE",
  ADD_QUESTION: "ADD_QUESTION",
  UPDATE_QUESTION: "UPDATE_QUESTION",
  DELETE_QUESTION: "DELETE_QUESTION",
  REORDER_QUESTIONS: "REORDER_QUESTIONS",
  SET_ACTIVE_QUESTION: "SET_ACTIVE_QUESTION",
  AI_POPULATE: "AI_POPULATE",
  LOAD_STATE: "LOAD_STATE",
};

// Reducer function
function assessmentReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_ASSESSMENT_TITLE:
      return {
        ...state,
        assessment: {
          ...state.assessment,
          title: action.payload,
          updatedAt: new Date().toISOString(),
        },
      };

    case ACTIONS.SET_ASSESSMENT_MODE:
      return {
        ...state,
        assessment: {
          ...state.assessment,
          mode: action.payload,
          updatedAt: new Date().toISOString(),
        },
      };

    case ACTIONS.ADD_QUESTION: {
      const { type } = action.payload;
      const template = DEFAULT_QUESTION_TEMPLATES[type];
      const newQuestion = {
        id: crypto.randomUUID(),
        assessmentId: state.assessment.id,
        type,
        position: state.questions.length,
        ...template,
      };

      return {
        ...state,
        questions: [...state.questions, newQuestion],
        activeQuestionId: newQuestion.id,
        assessment: {
          ...state.assessment,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    case ACTIONS.UPDATE_QUESTION: {
      const { questionId, updates } = action.payload;
      return {
        ...state,
        questions: state.questions.map((q) =>
          q.id === questionId ? { ...q, ...updates } : q,
        ),
        assessment: {
          ...state.assessment,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    case ACTIONS.DELETE_QUESTION: {
      const questionId = action.payload;
      const filteredQuestions = state.questions.filter(
        (q) => q.id !== questionId,
      );

      // Reindex positions
      const reindexedQuestions = filteredQuestions.map((q, index) => ({
        ...q,
        position: index,
      }));

      // Set new active question
      let newActiveId = null;
      if (
        state.activeQuestionId === questionId &&
        reindexedQuestions.length > 0
      ) {
        newActiveId = reindexedQuestions[0].id;
      } else if (state.activeQuestionId !== questionId) {
        newActiveId = state.activeQuestionId;
      }

      return {
        ...state,
        questions: reindexedQuestions,
        activeQuestionId: newActiveId,
        assessment: {
          ...state.assessment,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    case ACTIONS.REORDER_QUESTIONS: {
      const { fromIndex, toIndex } = action.payload;
      const reordered = [...state.questions];
      const [moved] = reordered.splice(fromIndex, 1);
      reordered.splice(toIndex, 0, moved);

      // Update positions
      const repositioned = reordered.map((q, index) => ({
        ...q,
        position: index,
      }));

      return {
        ...state,
        questions: repositioned,
        assessment: {
          ...state.assessment,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    case ACTIONS.SET_ACTIVE_QUESTION:
      return {
        ...state,
        activeQuestionId: action.payload,
      };

    case ACTIONS.AI_POPULATE: {
      const aiData = action.payload;
      const newQuestion = {
        id: crypto.randomUUID(),
        assessmentId: state.assessment.id,
        position: state.questions.length,
        ...aiData,
      };

      return {
        ...state,
        questions: [...state.questions, newQuestion],
        activeQuestionId: newQuestion.id,
        assessment: {
          ...state.assessment,
          updatedAt: new Date().toISOString(),
        },
      };
    }

    case ACTIONS.LOAD_STATE:
      return action.payload;

    default:
      return state;
  }
}

// Provider component
export function AssessmentProvider({ children }) {
  const [state, dispatch] = useReducer(assessmentReducer, initialState);

  return (
    <AssessmentContext.Provider value={{ state, dispatch }}>
      {children}
    </AssessmentContext.Provider>
  );
}

// Custom hook to use the assessment context
export function useAssessment() {
  const context = useContext(AssessmentContext);
  if (!context) {
    throw new Error("useAssessment must be used within an AssessmentProvider");
  }
  return context;
}

// Selector hooks for convenience
export function useAssessmentInfo() {
  const { state } = useAssessment();
  return state.assessment;
}

export function useQuestions() {
  const { state } = useAssessment();
  return state.questions;
}

export function useActiveQuestion() {
  const { state } = useAssessment();
  return state.questions.find((q) => q.id === state.activeQuestionId) || null;
}

// LocalStorage utilities
const STORAGE_KEY = "assessment_draft";

export function saveToLocalStorage(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error("Failed to save to localStorage:", error);
    return false;
  }
}

export function loadFromLocalStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error("Failed to load from localStorage:", error);
    return null;
  }
}

export function useAssessmentActions() {
  const { state, dispatch } = useAssessment();

  const saveDraft = () => {
    const success = saveToLocalStorage(state);
    return success;
  };

  const loadDraft = () => {
    const savedState = loadFromLocalStorage();
    if (savedState) {
      dispatch({ type: ACTIONS.LOAD_STATE, payload: savedState });
      return true;
    }
    return false;
  };

  return { saveDraft, loadDraft };
}

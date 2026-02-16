import React, { useState } from 'react';
import { useAssessment, useQuestions, ACTIONS } from '../store/assessmentStore.jsx';
import { QUESTION_TYPES } from '../utils/constants';
import ValidationBadge from './ValidationBadge.jsx';
import { useValidation } from '../hooks/useValidation.js';

export default function QuestionSidebar() {
  const { state, dispatch } = useAssessment();
  const questions = useQuestions();
  const [showTypeSelector, setShowTypeSelector] = useState(false);

  const handleAddQuestion = (type) => {
    dispatch({ type: ACTIONS.ADD_QUESTION, payload: { type } });
    setShowTypeSelector(false);
  };

  const handleSelectQuestion = (questionId) => {
    dispatch({ type: ACTIONS.SET_ACTIVE_QUESTION, payload: questionId });
  };

  const handleDeleteQuestion = (questionId, e) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this question?')) {
      dispatch({ type: ACTIONS.DELETE_QUESTION, payload: questionId });
    }
  };

  const getQuestionIcon = (type) => {
    const questionType = QUESTION_TYPES.find(qt => qt.value === type);
    return questionType?.icon || '❓';
  };

  // Question Item Component with Validation
  const QuestionItem = ({ question, index }) => {
    const validation = useValidation(question);
    
    return (
      <div
        key={question.id}
        className="glass-panel glass-panel-hover"
        onClick={() => handleSelectQuestion(question.id)}
        style={{
          padding: '1rem',
          cursor: 'pointer',
          borderColor: state.activeQuestionId === question.id 
            ? 'var(--color-accent-blue)' 
            : 'var(--color-border-subtle)',
          borderWidth: '2px',
          position: 'relative'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.5rem' }}>{getQuestionIcon(question.type)}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ 
              fontSize: '0.75rem', 
              color: 'var(--color-text-tertiary)',
              marginBottom: '0.25rem'
            }}>
              Question {index + 1} • {question.type.toUpperCase()}
            </div>
            <div style={{ 
              fontSize: '0.875rem',
              fontWeight: '500',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {question.stem || 'Untitled Question'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <ValidationBadge isValid={validation.isValid} errors={validation.errors} position="left" />
            <button
              onClick={(e) => handleDeleteQuestion(question.id, e)}
              className="btn-ghost"
              style={{
                padding: '0.25rem 0.5rem',
                fontSize: '0.875rem',
                opacity: 0.6
              }}
              onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
              onMouseLeave={(e) => e.currentTarget.style.opacity = 0.6}
            >
              🗑️
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <aside className="animate-slide-in-left" style={{
      width: '300px',
      borderRight: '1px solid var(--color-border-subtle)',
      background: 'var(--color-bg-secondary)',
      padding: '1.5rem',
      overflowY: 'auto'
    }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ 
          fontSize: '1.125rem', 
          fontWeight: '600', 
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <span>📝</span>
          Questions
          <span style={{ 
            marginLeft: 'auto', 
            fontSize: '0.875rem',
            color: 'var(--color-text-tertiary)',
            fontWeight: '400'
          }}>
            {questions.length}
          </span>
        </h2>
        <button 
          className="btn btn-primary" 
          style={{ width: '100%' }}
          onClick={() => setShowTypeSelector(true)}
        >
          <span>+</span>
          Add Question
        </button>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {questions.length === 0 ? (
          <div className="glass-panel" style={{ 
            padding: '2rem 1rem', 
            textAlign: 'center',
            color: 'var(--color-text-tertiary)'
          }}>
            <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
              No questions yet
            </p>
            <p style={{ fontSize: '0.75rem' }}>
              Click "Add Question" to start
            </p>
          </div>
        ) : (
          questions.map((question, index) => (
            <QuestionItem key={question.id} question={question} index={index} />
          ))
        )}
      </div>

      {/* Type Selector Modal */}
      {showTypeSelector && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}
        onClick={() => setShowTypeSelector(false)}
        >
          <div 
            className="glass-panel animate-fade-in"
            style={{ 
              padding: '2rem',
              maxWidth: '500px',
              width: '90%'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ 
              fontSize: '1.25rem', 
              fontWeight: '600', 
              marginBottom: '1.5rem',
              textAlign: 'center'
            }}>
              Select Question Type
            </h3>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1rem'
            }}>
              {QUESTION_TYPES.map((qType) => (
                <button
                  key={qType.value}
                  className="glass-panel glass-panel-hover"
                  onClick={() => handleAddQuestion(qType.value)}
                  style={{
                    padding: '1.5rem 1rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    border: '2px solid var(--color-border-subtle)',
                    background: 'var(--color-surface-glass)'
                  }}
                >
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                    {qType.icon}
                  </div>
                  <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>
                    {qType.label}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--color-text-tertiary)' }}>
                    {qType.description}
                  </div>
                </button>
              ))}
            </div>
            <button
              className="btn btn-ghost"
              onClick={() => setShowTypeSelector(false)}
              style={{ width: '100%', marginTop: '1.5rem' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}

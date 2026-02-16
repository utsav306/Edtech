import React from 'react';
import { useAssessment, useActiveQuestion, ACTIONS } from '../store/assessmentStore.jsx';
import { useAssessmentInfo } from '../store/assessmentStore.jsx';
import { useValidation } from '../hooks/useValidation.js';

export default function McqEditor() {
  const { dispatch } = useAssessment();
  const question = useActiveQuestion();
  const assessment = useAssessmentInfo();
  const validation = useValidation(question);

  if (!question || question.type !== 'mcq') {
    return null;
  }

  const updateQuestion = (updates) => {
    dispatch({
      type: ACTIONS.UPDATE_QUESTION,
      payload: { questionId: question.id, updates }
    });
  };

  const handleStemChange = (e) => {
    updateQuestion({ stem: e.target.value });
  };

  const handleAddOption = () => {
    const newOption = {
      id: crypto.randomUUID(),
      text: '',
      isCorrect: false,
      feedback: ''
    };
    updateQuestion({ options: [...question.options, newOption] });
  };

  const handleOptionChange = (optionId, field, value) => {
    const updatedOptions = question.options.map(opt =>
      opt.id === optionId ? { ...opt, [field]: value } : opt
    );
    updateQuestion({ options: updatedOptions });
  };

  const handleSetCorrect = (optionId) => {
    const updatedOptions = question.options.map(opt => ({
      ...opt,
      isCorrect: opt.id === optionId
    }));
    updateQuestion({ options: updatedOptions });
  };

  const handleDeleteOption = (optionId) => {
    if (question.options.length <= 2) {
      alert('You must have at least 2 options');
      return;
    }
    const updatedOptions = question.options.filter(opt => opt.id !== optionId);
    updateQuestion({ options: updatedOptions });
  };

  const isFormative = assessment.mode === 'formative';

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
          {/* Header */}
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem',
              marginBottom: '0.5rem'
            }}>
              <span style={{ fontSize: '2rem' }}>☑️</span>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>
                Multiple Choice Question
              </h2>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-tertiary)' }}>
              Create a question with multiple options where one is correct
            </p>
          </div>

          {/* Question Stem */}
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: '500', 
              marginBottom: '0.5rem',
              color: 'var(--color-text-secondary)'
            }}>
              Question Stem <span style={{ color: 'var(--color-accent-rose)' }}>*</span>
            </label>
            <textarea
              className="textarea"
              value={question.stem}
              onChange={handleStemChange}
              placeholder="Enter your question here..."
              style={{ 
                minHeight: '120px',
                borderColor: !validation.isFieldValid('stem') ? 'var(--color-accent-rose)' : undefined
              }}
            />
            {!validation.isFieldValid('stem') && (
              <p style={{ 
                fontSize: '0.75rem', 
                color: 'var(--color-accent-rose)', 
                marginTop: '0.25rem' 
              }}>
                {validation.getFieldErrors('stem')[0]?.message}
              </p>
            )}
          </div>

          {/* Options */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              marginBottom: '1rem'
            }}>
              <label style={{ 
                fontSize: '0.875rem', 
                fontWeight: '500',
                color: 'var(--color-text-secondary)'
              }}>
                Answer Options <span style={{ color: 'var(--color-accent-rose)' }}>*</span>
              </label>
              <button
                className="btn btn-secondary"
                onClick={handleAddOption}
                style={{ fontSize: '0.875rem' }}
              >
                <span>+</span>
                Add Option
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {question.options.map((option, index) => (
                <div 
                  key={option.id}
                  className="glass-panel"
                  style={{ 
                    padding: '1.25rem',
                    borderColor: option.isCorrect ? 'var(--color-accent-emerald)' : 'var(--color-border-subtle)',
                    borderWidth: '2px'
                  }}
                >
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                    {/* Radio button for correct answer */}
                    <div style={{ paddingTop: '0.5rem' }}>
                      <input
                        type="radio"
                        name="correctAnswer"
                        checked={option.isCorrect}
                        onChange={() => handleSetCorrect(option.id)}
                        style={{ 
                          width: '1.25rem', 
                          height: '1.25rem',
                          cursor: 'pointer',
                          accentColor: 'var(--color-accent-emerald)'
                        }}
                      />
                    </div>

                    <div style={{ flex: 1 }}>
                      {/* Option Text */}
                      <div style={{ marginBottom: '0.75rem' }}>
                        <label style={{ 
                          display: 'block',
                          fontSize: '0.75rem',
                          color: 'var(--color-text-tertiary)',
                          marginBottom: '0.25rem'
                        }}>
                          Option {String.fromCharCode(65 + index)}
                        </label>
                        <input
                          type="text"
                          className="input"
                          value={option.text}
                          onChange={(e) => handleOptionChange(option.id, 'text', e.target.value)}
                          placeholder={`Enter option ${String.fromCharCode(65 + index)}`}
                          style={{
                            borderColor: !validation.isFieldValid(`options.${index}.text`) ? 'var(--color-accent-rose)' : undefined
                          }}
                        />
                        {!validation.isFieldValid(`options.${index}.text`) && (
                          <p style={{ 
                            fontSize: '0.7rem', 
                            color: 'var(--color-accent-rose)', 
                            marginTop: '0.25rem' 
                          }}>
                            {validation.getFieldErrors(`options.${index}.text`)[0]?.message}
                          </p>
                        )}
                      </div>

                      {/* Feedback (Formative Mode) */}
                      {isFormative && (
                        <div>
                          <label style={{ 
                            display: 'block',
                            fontSize: '0.75rem',
                            color: 'var(--color-text-tertiary)',
                            marginBottom: '0.25rem'
                          }}>
                            Feedback {isFormative && <span style={{ color: 'var(--color-accent-rose)' }}>*</span>}
                          </label>
                          <textarea
                            className="textarea"
                            value={option.feedback || ''}
                            onChange={(e) => handleOptionChange(option.id, 'feedback', e.target.value)}
                            placeholder="Provide feedback for this option..."
                            style={{ 
                              minHeight: '60px', 
                              fontSize: '0.875rem',
                              borderColor: !validation.isFieldValid(`options.${index}.feedback`) ? 'var(--color-accent-rose)' : undefined
                            }}
                          />
                          {!validation.isFieldValid(`options.${index}.feedback`) && (
                            <p style={{ 
                              fontSize: '0.7rem', 
                              color: 'var(--color-accent-rose)', 
                              marginTop: '0.25rem' 
                            }}>
                              {validation.getFieldErrors(`options.${index}.feedback`)[0]?.message}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDeleteOption(option.id)}
                      className="btn-ghost"
                      style={{
                        padding: '0.5rem',
                        fontSize: '1.25rem',
                        opacity: 0.6
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                      onMouseLeave={(e) => e.currentTarget.style.opacity = 0.6}
                    >
                      🗑️
                    </button>
                  </div>

                  {option.isCorrect && (
                    <div style={{ 
                      marginTop: '0.75rem',
                      padding: '0.5rem 0.75rem',
                      background: 'rgba(16, 185, 129, 0.1)',
                      borderRadius: 'var(--radius-button)',
                      fontSize: '0.75rem',
                      color: 'var(--color-accent-emerald)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <span>✓</span>
                      Correct Answer
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Helper Text */}
          <div style={{ 
            padding: '1rem',
            background: 'rgba(59, 130, 246, 0.1)',
            borderRadius: 'var(--radius-button)',
            fontSize: '0.875rem',
            color: 'var(--color-accent-blue)'
          }}>
            <strong>💡 Tip:</strong> Select the radio button to mark the correct answer.
            {isFormative && ' In formative mode, feedback is required for all options.'}
          </div>
      </div>
    );
  }

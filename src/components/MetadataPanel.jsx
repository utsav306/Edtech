import React from 'react';
import { useAssessment, useActiveQuestion, useAssessmentInfo, ACTIONS } from '../store/assessmentStore.jsx';
import { BLOOM_LEVELS, DIFFICULTY_LEVELS, ASSESSMENT_MODES } from '../utils/constants';

export default function MetadataPanel() {
  const { state, dispatch } = useAssessment();
  const question = useActiveQuestion();
  const assessment = useAssessmentInfo();

  const updateAssessment = (field, value) => {
    dispatch({
      type: field === 'title' ? ACTIONS.SET_ASSESSMENT_TITLE : ACTIONS.SET_ASSESSMENT_MODE,
      payload: value
    });
  };

  const updateQuestion = (updates) => {
    if (!question) return;
    dispatch({
      type: ACTIONS.UPDATE_QUESTION,
      payload: { questionId: question.id, updates }
    });
  };

  const handleTagsChange = (e) => {
    const tags = e.target.value.split(',').map(tag => tag.trim()).filter(Boolean);
    updateQuestion({ tags });
  };

  const isSummative = assessment.mode === 'summative';

  return (
    <aside className="animate-slide-in-right" style={{
      width: '360px',
      borderLeft: '1px solid var(--color-border-subtle)',
      background: 'var(--color-bg-secondary)',
      padding: '1.5rem',
      overflowY: 'auto'
    }}>
      <div>
        <h2 style={{ 
          fontSize: '1.125rem', 
          fontWeight: '600', 
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <span>⚙️</span>
          Assessment Settings
        </h2>
        
        {/* Assessment Title */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label style={{ 
            display: 'block', 
            fontSize: '0.875rem', 
            fontWeight: '500', 
            marginBottom: '0.5rem',
            color: 'var(--color-text-secondary)'
          }}>
            Title
          </label>
          <input 
            type="text" 
            className="input" 
            placeholder="Untitled Assessment"
            value={assessment.title}
            onChange={(e) => updateAssessment('title', e.target.value)}
          />
        </div>

        {/* Assessment Mode */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ 
            display: 'block', 
            fontSize: '0.875rem', 
            fontWeight: '500', 
            marginBottom: '0.5rem',
            color: 'var(--color-text-secondary)'
          }}>
            Assessment Mode
          </label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {ASSESSMENT_MODES.map(mode => (
              <button 
                key={mode.value}
                className={`btn ${assessment.mode === mode.value ? 'btn-secondary' : 'btn-ghost'}`}
                onClick={() => updateAssessment('mode', mode.value)}
                style={{ 
                  flex: 1,
                  ...(assessment.mode === mode.value && {
                    borderColor: mode.value === 'formative' ? 'var(--color-accent-blue)' : 'var(--color-accent-purple)',
                    color: mode.value === 'formative' ? 'var(--color-accent-blue)' : 'var(--color-accent-purple)'
                  })
                }}
              >
                {mode.value === 'formative' ? '📘' : '📕'} {mode.label}
              </button>
            ))}
          </div>
          <p style={{ 
            fontSize: '0.75rem', 
            color: 'var(--color-text-tertiary)', 
            marginTop: '0.5rem' 
          }}>
            {ASSESSMENT_MODES.find(m => m.value === assessment.mode)?.description}
          </p>
        </div>

        <div className="divider"></div>

        {/* Question Metadata Section */}
        <div style={{ marginTop: '1.5rem' }}>
          <h3 style={{ 
            fontSize: '0.875rem', 
            fontWeight: '600', 
            marginBottom: '1rem',
            color: 'var(--color-text-secondary)'
          }}>
            Question Metadata
          </h3>

          {!question ? (
            <div className="glass-panel" style={{ 
              padding: '2rem 1rem', 
              textAlign: 'center',
              color: 'var(--color-text-tertiary)'
            }}>
              <p style={{ fontSize: '0.875rem' }}>
                Select a question to edit metadata
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Difficulty */}
              <div>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  marginBottom: '0.5rem',
                  color: 'var(--color-text-secondary)'
                }}>
                  Difficulty
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {DIFFICULTY_LEVELS.map(level => (
                    <button
                      key={level.value}
                      className={`btn ${question.difficulty === level.value ? 'btn-secondary' : 'btn-ghost'}`}
                      onClick={() => updateQuestion({ difficulty: level.value })}
                      style={{ 
                        flex: 1,
                        fontSize: '0.75rem',
                        ...(question.difficulty === level.value && {
                          borderColor: level.color.replace('text-', 'var(--color-accent-').replace('-400', ')'),
                          color: level.color.replace('text-', 'var(--color-accent-').replace('-400', ')')
                        })
                      }}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bloom's Level */}
              <div>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  marginBottom: '0.5rem',
                  color: 'var(--color-text-secondary)'
                }}>
                  Bloom's Level {isSummative && <span style={{ color: 'var(--color-accent-rose)' }}>*</span>}
                </label>
                <select
                  className="input"
                  value={question.bloomsLevel || ''}
                  onChange={(e) => updateQuestion({ bloomsLevel: e.target.value })}
                  style={{
                    borderColor: isSummative && !question.bloomsLevel ? 'var(--color-accent-rose)' : undefined
                  }}
                >
                  <option value="">Select level...</option>
                  {BLOOM_LEVELS.map(level => (
                    <option key={level.value} value={level.value}>
                      {level.label} — {level.description}
                    </option>
                  ))}
                </select>
              </div>

              {/* Learning Objective (Summative) */}
              <div>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  marginBottom: '0.5rem',
                  color: 'var(--color-text-secondary)'
                }}>
                  Learning Objective {isSummative && <span style={{ color: 'var(--color-accent-rose)' }}>*</span>}
                </label>
                <textarea
                  className="textarea"
                  value={question.learningObjective || ''}
                  onChange={(e) => updateQuestion({ learningObjective: e.target.value })}
                  placeholder="What should students learn from this question?"
                  style={{ 
                    minHeight: '80px',
                    borderColor: isSummative && !question.learningObjective ? 'var(--color-accent-rose)' : undefined
                  }}
                />
                {isSummative && !question.learningObjective && (
                  <p style={{ 
                    fontSize: '0.75rem', 
                    color: 'var(--color-accent-rose)', 
                    marginTop: '0.25rem' 
                  }}>
                    Required for summative assessments
                  </p>
                )}
              </div>

              {/* Tags */}
              <div>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  marginBottom: '0.5rem',
                  color: 'var(--color-text-secondary)'
                }}>
                  Tags
                </label>
                <input
                  type="text"
                  className="input"
                  value={question.tags?.join(', ') || ''}
                  onChange={handleTagsChange}
                  placeholder="algebra, equations, linear (comma-separated)"
                />
                <p style={{ 
                  fontSize: '0.7rem', 
                  color: 'var(--color-text-tertiary)', 
                  marginTop: '0.25rem' 
                }}>
                  Separate tags with commas
                </p>
              </div>

              {/* Info Box */}
              {isSummative && (
                <div style={{ 
                  padding: '0.75rem',
                  background: 'rgba(139, 92, 246, 0.1)',
                  borderRadius: 'var(--radius-button)',
                  fontSize: '0.75rem',
                  color: 'var(--color-accent-purple)'
                }}>
                  <strong>📕 Summative Mode:</strong> Learning Objective and Bloom's Level are required fields.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

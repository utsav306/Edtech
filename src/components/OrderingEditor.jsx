import React from 'react';
import { useAssessment, useActiveQuestion, ACTIONS } from '../store/assessmentStore.jsx';

export default function OrderingEditor() {
  const { dispatch } = useAssessment();
  const question = useActiveQuestion();

  if (!question || question.type !== 'ordering') {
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

  const handleAddItem = () => {
    const newItem = {
      id: crypto.randomUUID(),
      text: '',
      correctPosition: question.items.length
    };
    updateQuestion({ items: [...question.items, newItem] });
  };

  const handleItemChange = (itemId, text) => {
    const updatedItems = question.items.map(item =>
      item.id === itemId ? { ...item, text } : item
    );
    updateQuestion({ items: updatedItems });
  };

  const handleMoveUp = (index) => {
    if (index === 0) return;
    const newItems = [...question.items];
    [newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]];
    
    // Update correctPosition for all items
    const updatedItems = newItems.map((item, idx) => ({
      ...item,
      correctPosition: idx
    }));
    updateQuestion({ items: updatedItems });
  };

  const handleMoveDown = (index) => {
    if (index === question.items.length - 1) return;
    const newItems = [...question.items];
    [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
    
    // Update correctPosition for all items
    const updatedItems = newItems.map((item, idx) => ({
      ...item,
      correctPosition: idx
    }));
    updateQuestion({ items: updatedItems });
  };

  const handleDeleteItem = (itemId) => {
    if (question.items.length <= 2) {
      alert('You must have at least 2 items');
      return;
    }
    const updatedItems = question.items
      .filter(item => item.id !== itemId)
      .map((item, idx) => ({ ...item, correctPosition: idx }));
    updateQuestion({ items: updatedItems });
  };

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
              <span style={{ fontSize: '2rem' }}>🔢</span>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>
                Ordering Question
              </h2>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-tertiary)' }}>
              Create a question where students arrange items in the correct sequence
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
              placeholder="Enter your question here (e.g., 'Arrange the following steps in the correct order...')"
              style={{ minHeight: '100px' }}
            />
          </div>

          {/* Items to Order */}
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
                Items to Order <span style={{ color: 'var(--color-accent-rose)' }}>*</span>
              </label>
              <button
                className="btn btn-secondary"
                onClick={handleAddItem}
                style={{ fontSize: '0.875rem' }}
              >
                <span>+</span>
                Add Item
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {question.items.map((item, index) => (
                <div 
                  key={item.id}
                  className="glass-panel"
                  style={{ 
                    padding: '1rem',
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'center'
                  }}
                >
                  {/* Position Number */}
                  <div style={{
                    width: '2.5rem',
                    height: '2.5rem',
                    borderRadius: '50%',
                    background: 'var(--gradient-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '600',
                    fontSize: '1rem',
                    flexShrink: 0
                  }}>
                    {index + 1}
                  </div>

                  {/* Item Text Input */}
                  <input
                    type="text"
                    className="input"
                    value={item.text}
                    onChange={(e) => handleItemChange(item.id, e.target.value)}
                    placeholder={`Enter item ${index + 1}`}
                    style={{ flex: 1 }}
                  />

                  {/* Reorder Buttons */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <button
                      onClick={() => handleMoveUp(index)}
                      disabled={index === 0}
                      className="btn-ghost"
                      style={{
                        padding: '0.25rem 0.5rem',
                        fontSize: '1rem',
                        opacity: index === 0 ? 0.3 : 0.6,
                        cursor: index === 0 ? 'not-allowed' : 'pointer'
                      }}
                      onMouseEnter={(e) => index !== 0 && (e.currentTarget.style.opacity = 1)}
                      onMouseLeave={(e) => index !== 0 && (e.currentTarget.style.opacity = 0.6)}
                    >
                      ▲
                    </button>
                    <button
                      onClick={() => handleMoveDown(index)}
                      disabled={index === question.items.length - 1}
                      className="btn-ghost"
                      style={{
                        padding: '0.25rem 0.5rem',
                        fontSize: '1rem',
                        opacity: index === question.items.length - 1 ? 0.3 : 0.6,
                        cursor: index === question.items.length - 1 ? 'not-allowed' : 'pointer'
                      }}
                      onMouseEnter={(e) => index !== question.items.length - 1 && (e.currentTarget.style.opacity = 1)}
                      onMouseLeave={(e) => index !== question.items.length - 1 && (e.currentTarget.style.opacity = 0.6)}
                    >
                      ▼
                    </button>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDeleteItem(item.id)}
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
            <strong>💡 Tip:</strong> The current order shown is the correct sequence. Use the ▲▼ buttons to reorder items.
          </div>
      </div>
    );
  }

import React, { useState, useRef } from 'react';
import { useAssessment, useActiveQuestion, ACTIONS } from '../store/assessmentStore.jsx';

export default function HotspotEditor() {
  const { dispatch } = useAssessment();
  const question = useActiveQuestion();
  const imageRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState(null);
  const [currentZone, setCurrentZone] = useState(null);

  if (!question || question.type !== 'hotspot') {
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

  const handleImageClick = (e) => {
    if (!imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (!isDrawing) {
      // Start drawing
      setIsDrawing(true);
      setStartPos({ x, y });
      setCurrentZone({ x, y, width: 0, height: 0 });
    } else {
      // Finish drawing
      if (currentZone && (Math.abs(currentZone.width) > 2 || Math.abs(currentZone.height) > 2)) {
        const newZone = {
          id: crypto.randomUUID(),
          x: Math.min(startPos.x, x),
          y: Math.min(startPos.y, y),
          width: Math.abs(x - startPos.x),
          height: Math.abs(y - startPos.y),
          label: `Zone ${(question.zones?.length || 0) + 1}`
        };
        updateQuestion({ zones: [...(question.zones || []), newZone] });
      }
      setIsDrawing(false);
      setStartPos(null);
      setCurrentZone(null);
    }
  };

  const handleMouseMove = (e) => {
    if (!isDrawing || !imageRef.current || !startPos) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setCurrentZone({
      x: Math.min(startPos.x, x),
      y: Math.min(startPos.y, y),
      width: Math.abs(x - startPos.x),
      height: Math.abs(y - startPos.y)
    });
  };

  const handleDeleteZone = (zoneId) => {
    const updatedZones = question.zones.filter(zone => zone.id !== zoneId);
    updateQuestion({ zones: updatedZones });
  };

  const handleZoneLabelChange = (zoneId, label) => {
    const updatedZones = question.zones.map(zone =>
      zone.id === zoneId ? { ...zone, label } : zone
    );
    updateQuestion({ zones: updatedZones });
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
              <span style={{ fontSize: '2rem' }}>🎯</span>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>
                Hotspot Question
              </h2>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--color-text-tertiary)' }}>
              Create a question where students click on correct areas of an image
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
              placeholder="Enter your question here (e.g., 'Click on the mitochondria in the cell diagram')"
              style={{ minHeight: '100px' }}
            />
          </div>

          {/* Image Area */}
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: '500', 
              marginBottom: '0.5rem',
              color: 'var(--color-text-secondary)'
            }}>
              Image & Hotspot Zones <span style={{ color: 'var(--color-accent-rose)' }}>*</span>
            </label>
            
            <div 
              style={{ 
                position: 'relative',
                background: 'var(--color-bg-tertiary)',
                borderRadius: 'var(--radius-card)',
                overflow: 'hidden',
                cursor: isDrawing ? 'crosshair' : 'pointer',
                userSelect: 'none'
              }}
              onClick={handleImageClick}
              onMouseMove={handleMouseMove}
            >
              {/* Placeholder Image */}
              <div
                ref={imageRef}
                style={{
                  width: '100%',
                  aspectRatio: '16/9',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}
              >
                <div style={{ 
                  textAlign: 'center',
                  color: 'white',
                  opacity: 0.7,
                  pointerEvents: 'none'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🖼️</div>
                  <div style={{ fontSize: '0.875rem' }}>
                    {isDrawing ? 'Click again to finish zone' : 'Click to start drawing a zone'}
                  </div>
                  <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                    {question.zones?.length || 0} zone(s) defined
                  </div>
                </div>

                {/* Render existing zones */}
                {question.zones?.map((zone) => (
                  <div
                    key={zone.id}
                    style={{
                      position: 'absolute',
                      left: `${zone.x}%`,
                      top: `${zone.y}%`,
                      width: `${zone.width}%`,
                      height: `${zone.height}%`,
                      border: '3px solid var(--color-accent-emerald)',
                      background: 'rgba(16, 185, 129, 0.2)',
                      pointerEvents: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <div style={{
                      background: 'var(--color-accent-emerald)',
                      color: 'white',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      {zone.label}
                    </div>
                  </div>
                ))}

                {/* Render current drawing zone */}
                {isDrawing && currentZone && (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${currentZone.x}%`,
                      top: `${currentZone.y}%`,
                      width: `${currentZone.width}%`,
                      height: `${currentZone.height}%`,
                      border: '3px dashed var(--color-accent-cyan)',
                      background: 'rgba(6, 182, 212, 0.2)',
                      pointerEvents: 'none'
                    }}
                  />
                )}
              </div>
            </div>

            <p style={{ 
              fontSize: '0.75rem', 
              color: 'var(--color-text-tertiary)', 
              marginTop: '0.5rem' 
            }}>
              Click once to start drawing a zone, then click again to finish. This is a placeholder image for demonstration.
            </p>
          </div>

          {/* Zones List */}
          {question.zones && question.zones.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ 
                display: 'block', 
                fontSize: '0.875rem', 
                fontWeight: '500', 
                marginBottom: '0.75rem',
                color: 'var(--color-text-secondary)'
              }}>
                Defined Zones ({question.zones.length})
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {question.zones.map((zone, index) => (
                  <div 
                    key={zone.id}
                    className="glass-panel"
                    style={{ 
                      padding: '1rem',
                      display: 'flex',
                      gap: '1rem',
                      alignItems: 'center'
                    }}
                  >
                    {/* Zone Icon */}
                    <div style={{
                      width: '2.5rem',
                      height: '2.5rem',
                      borderRadius: '0.5rem',
                      background: 'rgba(16, 185, 129, 0.2)',
                      border: '2px solid var(--color-accent-emerald)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '600',
                      fontSize: '0.875rem',
                      color: 'var(--color-accent-emerald)',
                      flexShrink: 0
                    }}>
                      {index + 1}
                    </div>

                    {/* Zone Label Input */}
                    <input
                      type="text"
                      className="input"
                      value={zone.label}
                      onChange={(e) => handleZoneLabelChange(zone.id, e.target.value)}
                      placeholder={`Zone ${index + 1} label`}
                      style={{ flex: 1 }}
                    />

                    {/* Zone Coordinates */}
                    <div style={{ 
                      fontSize: '0.75rem',
                      color: 'var(--color-text-tertiary)',
                      minWidth: '120px',
                      textAlign: 'right'
                    }}>
                      {zone.width.toFixed(1)}% × {zone.height.toFixed(1)}%
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDeleteZone(zone.id)}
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
          )}

          {/* Helper Text */}
          <div style={{ 
            padding: '1rem',
            background: 'rgba(59, 130, 246, 0.1)',
            borderRadius: 'var(--radius-button)',
            fontSize: '0.875rem',
            color: 'var(--color-accent-blue)'
          }}>
            <strong>💡 Tip:</strong> Click on the image to start drawing a rectangular zone. Click again to finish. You can define multiple correct zones.
          </div>
      </div>
    );
  }

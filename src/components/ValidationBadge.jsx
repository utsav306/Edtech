import React, { useState } from 'react';

export default function ValidationBadge({ isValid, errors = [], position = 'right' }) {
  const [showTooltip, setShowTooltip] = useState(false);

  if (isValid) {
    return (
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '1.25rem',
        height: '1.25rem',
        borderRadius: '50%',
        background: 'var(--color-accent-emerald)',
        color: 'white',
        fontSize: '0.75rem',
        fontWeight: '600'
      }}>
        ✓
      </span>
    );
  }

  return (
    <div 
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '1.25rem',
        height: '1.25rem',
        borderRadius: '50%',
        background: 'var(--color-accent-rose)',
        color: 'white',
        fontSize: '0.75rem',
        fontWeight: '600',
        cursor: 'help'
      }}>
        ✗
      </span>

      {/* Tooltip */}
      {showTooltip && errors.length > 0 && (
        <div style={{
          position: 'absolute',
          [position]: '100%',
          top: '50%',
          transform: 'translateY(-50%)',
          marginLeft: position === 'right' ? '0.5rem' : '0',
          marginRight: position === 'left' ? '0.5rem' : '0',
          background: 'var(--color-bg-primary)',
          border: '1px solid var(--color-border-subtle)',
          borderRadius: 'var(--radius-button)',
          padding: '0.75rem',
          minWidth: '200px',
          maxWidth: '300px',
          zIndex: 1000,
          boxShadow: 'var(--shadow-elevation-high)',
          fontSize: '0.75rem',
          whiteSpace: 'normal'
        }}>
          <div style={{ 
            fontWeight: '600', 
            marginBottom: '0.5rem',
            color: 'var(--color-accent-rose)'
          }}>
            Validation Errors:
          </div>
          <ul style={{ 
            margin: 0, 
            paddingLeft: '1.25rem',
            color: 'var(--color-text-secondary)'
          }}>
            {errors.map((error, index) => (
              <li key={index} style={{ marginBottom: '0.25rem' }}>
                {error.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

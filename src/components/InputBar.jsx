import React, { useRef, useEffect } from 'react';
import { PALETTE } from '../game/verbs.js';

const InputBar = ({ 
  value, 
  onChange, 
  onClear, 
  onSortKey,
  palette,
  placeholder = "type the answer…",
  showSortHint = true 
}) => {
  const inputRef = useRef(null);

  // Focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Handle keyboard events
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClear && onClear();
      return;
    }
    
    // Handle sort mode keys (R/I)
    if ((e.key === 'r' || e.key === 'R' || e.key === 'i' || e.key === 'I') && 
        !e.target.value && onSortKey) {
      e.preventDefault();
      onSortKey(e.key.toLowerCase());
      return;
    }
    
    // Handle Enter key
    if (e.key === 'Enter') {
      e.preventDefault();
      // Let the parent handle the submit logic
      return;
    }
  };

  // Handle input change
  const handleChange = (e) => {
    const val = e.target.value.toLowerCase().replace(/[^a-z]/g, '');
    onChange && onChange(val);
  };

  const pal = palette || PALETTE[0];

  return (
    <div style={{
      position: 'absolute',
      bottom: 18,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '88%',
      maxWidth: 420,
      background: 'rgba(255,255,255,0.04)',
      border: `1.5px solid ${pal.word}50`,
      borderRadius: 6,
      padding: '9px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      boxShadow: `0 0 22px ${pal.glow}28`,
      zIndex: 5
    }}>
      {/* Input indicator */}
      <span style={{color: pal.word, opacity: 0.45, fontSize: 13}}>▸</span>
      
      {/* Main input */}
      <input
        ref={inputRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        style={{
          background: 'transparent',
          border: 'none',
          outline: 'none',
          color: '#fff',
          fontSize: 17,
          width: '100%',
          letterSpacing: 2,
          caretColor: pal.word,
          fontFamily: "'Courier New', monospace"
        }}
        placeholder={placeholder}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        autoCapitalize="none"
      />
      
      {/* Helper text */}
      <span style={{color: 'rgba(255,255,255,0.12)', fontSize: 8, letterSpacing: 1, whiteSpace: 'nowrap'}}>
        ESC clear
      </span>
      
      {/* Sort mode hint */}
      {showSortHint && (
        <div style={{
          position: 'absolute',
          bottom: '100%',
          left: '50%',
          transform: 'translateX(-50%)',
          marginBottom: 8,
          background: 'rgba(0,0,0,0.8)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 4,
          padding: '4px 8px',
          fontSize: 7,
          letterSpacing: 1,
          color: 'rgba(255,255,255,0.6)',
          whiteSpace: 'nowrap',
          pointerEvents: 'none'
        }}>
          Press R (regular) or I (irregular) for yellow words
        </div>
      )}
    </div>
  );
};

export default InputBar;

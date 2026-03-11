'use client';

import { useState, useRef, useEffect } from 'react';

export default function TagSelector({ selectedTags = [], onChange }) {
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (input.length > 0) {
      fetch('/api/tags')
        .then(res => res.json())
        .then(tags => {
          const filtered = tags
            .filter(t => t.name.includes(input.toLowerCase()))
            .filter(t => !selectedTags.includes(t.name))
            .slice(0, 5);
          setSuggestions(filtered);
          setShowSuggestions(true);
        })
        .catch(() => {});
    } else {
      setShowSuggestions(false);
    }
  }, [input, selectedTags]);

  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const addTag = (tagName) => {
    const name = tagName.toLowerCase().trim();
    if (name && !selectedTags.includes(name)) {
      onChange([...selectedTags, name]);
      // Create tag in DB if new
      fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      }).catch(() => {});
    }
    setInput('');
    setShowSuggestions(false);
  };

  const removeTag = (tagName) => {
    onChange(selectedTags.filter(t => t !== tagName));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && input.trim()) {
      e.preventDefault();
      addTag(input);
    }
    if (e.key === 'Backspace' && !input && selectedTags.length > 0) {
      removeTag(selectedTags[selectedTags.length - 1]);
    }
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <div className="tags-container" style={{ marginBottom: selectedTags.length > 0 ? '8px' : 0 }}>
        {selectedTags.map(tag => (
          <span key={tag} className="tag tag-removable" onClick={() => removeTag(tag)}>
            {tag}
            <span className="tag-remove">✕</span>
          </span>
        ))}
      </div>
      <input
        type="text"
        className="form-input"
        placeholder="Type a tag and press Enter..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      {showSuggestions && suggestions.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          marginTop: '4px',
          zIndex: 10,
          overflow: 'hidden',
        }}>
          {suggestions.map(s => (
            <div
              key={s.name}
              onClick={() => addTag(s.name)}
              style={{
                padding: '8px 14px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                transition: 'background 0.15s',
              }}
              onMouseOver={(e) => e.target.style.background = 'rgba(0,240,255,0.08)'}
              onMouseOut={(e) => e.target.style.background = 'transparent'}
            >
              {s.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

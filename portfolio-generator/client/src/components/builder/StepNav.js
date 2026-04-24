import React from 'react';
import './StepNav.css';

export default function StepNav({ steps, current, onSelect, completed }) {
  return (
    <nav className="step-nav">
      {steps.map((step, i) => (
        <button
          key={step.id}
          className={`step-nav-item ${i === current ? 'active' : ''} ${i < current ? 'completed' : ''}`}
          onClick={() => onSelect(i)}
          title={step.desc || step.label}
        >
          <span className="step-nav-icon">{i < current ? '✓' : step.icon}</span>
          <span className="step-nav-label">{step.label}</span>
          {i < current && <span className="step-nav-check">✓</span>}
        </button>
      ))}
    </nav>
  );
}

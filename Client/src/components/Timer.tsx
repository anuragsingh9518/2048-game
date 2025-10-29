// client/src/components/Timer.tsx
import React from 'react';
import type { TimerProps } from '../types';
import './Timer.css'; // We'll create this CSS

const Timer: React.FC<TimerProps> = ({ timeLeft, label = '' }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="timer-display">
      {label && <span className="timer-label">{label}</span>}
      <span className="timer-value">
        {`${minutes}:${seconds < 10 ? '0' : ''}${seconds}`}
      </span>
    </div>
  );
};

export default Timer;
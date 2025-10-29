// client/src/components/GameContainer.tsx
import React from 'react';
import type { GameContainerProps } from '../types';
import GameGrid from './GameGrid';
import './GameContainer.css'; // We'll create this CSS

const GameContainer: React.FC<GameContainerProps> = ({
  playerType,
  score,
  grid,
  tiles,
  onKeyDown,
  disabled = false,
}) => {
  const title = playerType === 'my' ? 'Your Square on the left!' : 'Opponent Board';

  return (
    <div className={`game-container ${playerType}-player ${disabled ? 'disabled' : ''}`}>
      <div className="game-container-header">
        <span className="player-score-label">SCORE</span>
        <span className="player-score-value">{score}</span>
      </div>
      <GameGrid grid={grid} tiles={tiles} score={score} onKeyDown={onKeyDown} disabled={disabled} />
      <p className="board-description">{title}</p>
    </div>
  );
};

export default GameContainer;
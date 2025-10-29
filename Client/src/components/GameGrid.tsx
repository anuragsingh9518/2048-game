// client/src/components/GameGrid.tsx
import React, { useEffect } from 'react';
import type { GameGridProps } from '../types';
import Tile from './Tile';
import './GameGrid.css'; // We'll create this CSS

const GameGrid: React.FC<GameGridProps> = ({  tiles, onKeyDown, disabled = false }) => {

  useEffect(() => {
    if (!disabled && onKeyDown) {
      const handleKeyPress = (event: KeyboardEvent) => {
        const directions = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
        if (directions.includes(event.key)) {
          event.preventDefault(); // Prevent scrolling
          onKeyDown(event.key);
        }
      };

      window.addEventListener('keydown', handleKeyPress);
      return () => {
        window.removeEventListener('keydown', handleKeyPress);
      };
    }
  }, [onKeyDown, disabled]);


  return (
    <div className={`game-grid-container ${disabled ? 'disabled' : ''}`}>
      {/* Background cells */}
      {Array(4).fill(0).map((_, rowIndex) => (
        Array(4).fill(0).map((__, colIndex) => (
          <div key={`${rowIndex}-${colIndex}`} className="grid-cell"></div>
        ))
      ))}
      {/* Render actual tiles */}
     {tiles.map(tile => (
  <Tile key={tile.id} tile={tile} />
))}
    </div>
  );
};

export default GameGrid;
// client/src/components/Tile.tsx
import React from 'react';
import  type { TileData } from '../types';
import './Tile.css'; // We'll create this CSS

interface TileProps {
  tile: TileData;
}

const Tile: React.FC<TileProps> = ({ tile }) => {
  const { value, x, y } = tile;

  return (
    <div
      className={`tile tile-${value} tile-position-${x}-${y}`}
      style={{
        transform: `translate(${y * 106}px, ${x * 106}px)`, // Adjusted for gap+size
      }}
    >
      {value}
    </div>
  );
};

export default Tile;
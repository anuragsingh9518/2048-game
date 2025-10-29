// client/src/types.ts

export type Grid = number[][];

export interface TileData {
  id: string; // Unique ID for React keys and tracking
  value: number;
  x: number; // Row index
  y: number; // Column index
  isNew?: boolean; // For animation purposes (optional)
  isMerged?: boolean; // For animation purposes (optional)
}

// Props for GameGrid
export interface GameGridProps {
  grid: Grid;
  tiles: TileData[];
  score: number;
  onKeyDown?: (key: string) => void; // For keyboard input
  disabled?: boolean;
}

// Props for GameContainer (wraps GameGrid, score, title)
export interface GameContainerProps {
  playerType: 'my' | 'opponent';
  score: number;
  grid: Grid;
  tiles: TileData[];
  onKeyDown?: (key: string) => void;
  disabled?: boolean;
}

// Props for Timer
export interface TimerProps {
  timeLeft: number;
  label?: string; // e.g., "Time Left:"
}
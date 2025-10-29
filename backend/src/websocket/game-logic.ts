import { v4 as uuidv4 } from 'uuid';

export interface Tile {
  id: string;
  value: number;
}
// game-logic.ts
export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export function createEmptyGrid(size: number = 4): (Tile | null)[][] {
  return Array(size)
    .fill(null)
    .map(() => Array(size).fill(null));
}
export function addRandomTile(grid: (Tile | null)[][]): (Tile | null)[][] {
  const emptyCells: { r: number; c: number }[] = [];
  const size = grid.length;

  // find empty cells
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === null) emptyCells.push({ r, c });
    }
  }

  // no empty cell → return same grid
  if (emptyCells.length === 0) return grid;

  // random empty spot
  const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];

  // insert new tile
  grid[r][c] = { id: uuidv4(), value: Math.random() < 0.9 ? 2 : 4 };

  return grid; // ✅ important: return grid
}

export function checkGameOver(grid: (Tile | null)[][]): boolean {
  const size = grid.length;

  // If there's any empty cell, the game is not over
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === null) return false;
    }
  }

  // Check for any adjacent equal tiles (merge possible)
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const current = grid[r][c];
      if (!current) continue;

      const right = c < size - 1 ? grid[r][c + 1] : null;
      const down = r < size - 1 ? grid[r + 1][c] : null;

      if ((right && right.value === current.value) || (down && down.value === current.value)) {
        return false; // A valid move still exists
      }
    }
  }

  // No moves left → game over
  return true;
}
export function moveGrid(
  grid: (Tile | null)[][],
  direction: "UP" | "DOWN" | "LEFT" | "RIGHT"
): { grid: (Tile | null)[][]; scoreGain: number; moved: boolean } {
  const size = grid.length;
  let scoreGain = 0;
  let moved = false;

  const rotateRight = (g: (Tile | null)[][]) =>
    g[0].map((_, i) => g.map(row => row[i]).reverse());
  const rotateLeft = (g: (Tile | null)[][]) =>
    g[0].map((_, i) => g.map(row => row[row.length - 1 - i]));
  const flip = (g: (Tile | null)[][]) => g.map(row => [...row].reverse());

  // Copy grid to avoid mutating original
  let workingGrid = grid.map(row => [...row]);

  // Normalize direction so we only need to handle "LEFT"
  if (direction === "UP") workingGrid = rotateLeft(workingGrid);
  if (direction === "DOWN") workingGrid = rotateRight(workingGrid);
  if (direction === "RIGHT") workingGrid = flip(workingGrid);

  for (let r = 0; r < size; r++) {
    const row = workingGrid[r].filter(tile => tile !== null);
    for (let c = 0; c < row.length - 1; c++) {
      if (row[c] && row[c + 1] && row[c]!.value === row[c + 1]!.value) {
        const newValue = row[c]!.value * 2;
        row[c] = { id: crypto.randomUUID(), value: newValue };
        row.splice(c + 1, 1);
        scoreGain += newValue;
        moved = true;
      }
    }
    const newRow = Array(size).fill(null);
    row.forEach((tile, i) => (newRow[i] = tile));
    if (JSON.stringify(newRow) !== JSON.stringify(workingGrid[r])) moved = true;
    workingGrid[r] = newRow;
  }

  // Rotate back to original orientation
  if (direction === "UP") workingGrid = rotateRight(workingGrid);
  if (direction === "DOWN") workingGrid = rotateLeft(workingGrid);
  if (direction === "RIGHT") workingGrid = flip(workingGrid);

  return { grid: workingGrid, scoreGain, moved };
}

// Simplified game logic for one player's board
export class GameBoard {
  public grid: (Tile | null)[][];
  public score: number = 0;
  public hasAchieved2048: boolean = false;
  private size: number = 4;

  constructor() {
    this.grid = Array(this.size).fill(null).map(() => Array(this.size).fill(null));
    this.addRandomTile();
    this.addRandomTile();
  }

  // Core logic: slide and merge tiles to the left
  private moveLeft(): boolean {
    let boardChanged = false;
    for (let r = 0; r < this.size; r++) {
      let row = this.grid[r].filter(tile => tile !== null); // Get tiles with values
      for (let c = 0; c < row.length - 1; c++) {
        if (row[c]?.value === row[c + 1]?.value) {
          const newValue = row[c]!.value * 2;
          this.score += newValue;
          if (newValue === 2048) this.hasAchieved2048 = true;

          row[c] = { id: uuidv4(), value: newValue };
          row.splice(c + 1, 1); // Remove merged tile
          boardChanged = true;
        }
      }
      // Fill the rest of the row with nulls
      const newRow = Array(this.size).fill(null);
      row.forEach((tile, index) => newRow[index] = tile);
      this.grid[r] = newRow;
    }
    return boardChanged;
  }

  // To handle other directions, you can rotate the grid
  // e.g., for 'RIGHT', rotate 180 deg, move left, rotate back.
  // This is a common and efficient 2048 algorithm pattern.

  public applyMove(direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'): boolean {
     // NOTE: A full implementation would rotate the grid based on direction,
     // call moveLeft(), and then rotate back.
     const boardChanged = this.moveLeft(); // Simplified for this example
     if (boardChanged) {
        this.addRandomTile();
     }
     return boardChanged;
  }
  
  private addRandomTile(): void {
    const emptyTiles: { r: number, c: number }[] = [];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c] === null) {
          emptyTiles.push({ r, c });
        }
      }
    }
    if (emptyTiles.length > 0) {
      const { r, c } = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
      this.grid[r][c] = { id: uuidv4(), value: Math.random() < 0.9 ? 2 : 4 };
    }
  }
  
}
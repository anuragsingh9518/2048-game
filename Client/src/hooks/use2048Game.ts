// client/src/hooks/use2048Game.ts
import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Grid, TileData } from '../types';

// Helper to generate a random 2 or 4
const getRandomValue = () => (Math.random() < 0.9 ? 2 : 4);

// Helper to add a random tile to an empty spot
const addRandomTile = (currentGrid: Grid): Grid => {
  const newGrid = currentGrid.map(row => [...row]); // Deep copy
  const emptyCells: { x: number; y: number }[] = [];

  for (let x = 0; x < 4; x++) {
    for (let y = 0; y < 4; y++) {
      if (newGrid[x][y] === 0) {
        emptyCells.push({ x, y });
      }
    }
  }

  if (emptyCells.length > 0) {
    const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    newGrid[randomCell.x][randomCell.y] = getRandomValue();
  }
  return newGrid;
};

// Helper to convert a grid (number[][]) into a list of TileData
const getTilesFromGrid = (grid: Grid): TileData[] => {
  const tiles: TileData[] = [];
  grid.forEach((row, x) => {
    row.forEach((value, y) => {
      if (value !== 0) {
        tiles.push({ id: uuidv4(), value, x, y });
      }
    });
  });
  return tiles;
};

export const use2048Game = (initialGrid?: Grid) => {
  const [grid, setGrid] = useState<Grid>(
    initialGrid || (() => {
      let newGrid: Grid = Array(4).fill(0).map(() => Array(4).fill(0));
      newGrid = addRandomTile(newGrid);
      newGrid = addRandomTile(newGrid);
      return newGrid;
    })
  );
  const [score, setScore] = useState<number>(0);
  const [tiles, setTiles] = useState<TileData[]>(() => getTilesFromGrid(grid));

  // Placeholder for actual 2048 movement logic
  const move = useCallback((_direction: string) => {
    // In a real 2048 game, this function would:
    // 1. Create a deep copy of the current grid.
    // 2. Apply movement and merging logic based on the direction.
    // 3. Calculate score added from merges.
    // 4. If the grid changed, add a new random tile.
    // 5. Update `grid` and `score` state.

    let newGrid = grid.map(row => [...row]);
    let scoreAdded = 0;
    let gridChanged = false; // Check if any move actually happened

    // --- SIMPLIFIED DUMMY MOVEMENT FOR VISUALS ---
    // This just shuffles some numbers and adds score for demonstration
    if (Math.random() > 0.5) { // Simulate a chance of movement
      const r1 = Math.floor(Math.random() * 4);
      const c1 = Math.floor(Math.random() * 4);
      const r2 = Math.floor(Math.random() * 4);
      const c2 = Math.floor(Math.random() * 4);

      if (newGrid[r1][c1] !== 0 || newGrid[r2][c2] !== 0) {
        const temp = newGrid[r1][c1];
        newGrid[r1][c1] = newGrid[r2][c2];
        newGrid[r2][c2] = temp;
        gridChanged = true;
      }

      if (Math.random() > 0.7) { // Simulate a merge
        scoreAdded = getRandomValue(); // Just add a random score
        setScore(prev => prev + scoreAdded);
      }
    }
    // --- END SIMPLIFIED DUMMY MOVEMENT ---

    if (gridChanged || Math.random() < 0.5) { // Always add a new tile for visual changes
      newGrid = addRandomTile(newGrid);
      setGrid(newGrid);
      setTiles(getTilesFromGrid(newGrid));
    }
  }, [grid, score]); // Dependencies for useCallback

  // Effect to update tiles when grid changes (only if not handled in move)
  useEffect(() => {
    setTiles(getTilesFromGrid(grid));
  }, [grid]);


  return { grid, tiles, score, move, setGrid, setScore };
};
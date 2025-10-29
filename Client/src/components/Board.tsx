// Corrected version of your new Board.tsx component
import Tile from "./Tile";
import type { TileData } from "../types"; // Import the TileData type

interface BoardProps {
  grid: (number | null)[][];
}

const Board: React.FC<BoardProps> = ({ grid }) => {
  // Create an array of TileData objects from the grid
  const tiles: TileData[] = [];
  grid.forEach((row, i) => {
    row.forEach((cell, j) => {
      if (cell) { // Only create a tile if the cell has a value
        tiles.push({
          id: `${i}-${j}`,
          value: cell,
          x: i,
          y: j,
        });
      }
    });
  });

  return (
    <div className="grid grid-cols-4 gap-2 bg-gray-600 p-4 rounded-xl shadow-lg">
      {/* Background Cells (optional but good for styling) */}
      {Array(16).fill(0).map((_, i) => (
        <div key={i} className="h-24 bg-gray-500 rounded-lg"></div>
      ))}
      
      {/* Render the actual tiles over the background */}
      <div className="absolute">
        {tiles.map((tile) => (
          <Tile key={tile.id} tile={tile} />
        ))}
      </div>
    </div>
  );
};

export default Board;
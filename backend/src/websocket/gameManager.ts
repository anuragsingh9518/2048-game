import { Room, Player } from "../types/game.types.js";
import { broadcast } from "./wsutils.js";
import { createEmptyGrid, addRandomTile, moveGrid, checkGameOver, Direction } from "./game-logic.js";

export function startGame(room: Room) {
  if (room.started) return;
  room.started = true;
  room.startTime = Date.now();

  room.players.forEach(player => {
    let grid= createEmptyGrid();
//     addRandomTile(grid);
// addRandomTile(grid);

    grid = addRandomTile(addRandomTile(grid));
    player.grid = grid;
    player.score = 0;
  });
  

  broadcast(room, {
    type: "game_start",
    payload: {
      duration: 60,
      players: room.players.map(p => ({ id: p.id })),
    },
  });

  room.timer = setTimeout(() => {
    const winner = decideWinner(room);
    broadcast(room, {
      type: "game_over",
      payload: { winner: winner?.id, reason: "time_up" },
    });
  }, 60000);
}

export function handlePlayerMove(room: Room, player: Player, direction: Direction) {
  const { grid, scoreGain, moved } = moveGrid(player.grid, direction);

  if (!moved) return; // ignore invalid moves

  player.grid = grid;
  player.score += scoreGain;
if (grid.flat().some(tile => tile && tile.value === 2048)) {


    broadcast(room, {
      type: "game_over",
      payload: { winner: player.id, reason: "2048 tile reached" },
    });
    clearTimeout(room.timer);
    return;
  }

  if (checkGameOver(grid)) {
    broadcast(room, {
      type: "player_lost",
      payload: { playerId: player.id },
    });
  }

  broadcast(room, {
    type: "state_update",
    payload: {
      players: room.players.map(p => ({
        id: p.id,
        score: p.score,
        grid: p.grid,
      })),
    },
  });
}

function decideWinner(room: Room) {
  return room.players.reduce((a, b) => (a.score > b.score ? a : b));
}

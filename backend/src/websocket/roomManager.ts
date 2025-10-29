  import { WebSocket } from "ws";
  import { Room, Player, WSMessage } from "../types/game.types.js";
  import { generateId } from "../utils/generatedIds.js";
  import { startGame, handlePlayerMove } from "./gameManager.js";

  const rooms: Record<string, Room> = {};
  function handleJoinRoom(room: Room, player: Player) {
    room.players.push(player);

    // Broadcast to everyone that a new player joined
    broadcast(room, {
      type: "player_joined",
      payload: { playerId: player.id },
    });

    // ✅ Start game automatically when 2 players have joined
    if (room.players.length === 2 && !room.started) {
      startGame(room);
    }
  }

  export function createRoom(): Room {
    const id = generateId();
    const room: Room = { id, players: [], started: false };
    rooms[id] = room;
    return room;
  }

  export function joinRoom(roomId: string, socket: WebSocket): Room | null {
    const room = rooms[roomId];
    if (!room || room.players.length >= 2) return null;

    const player: Player = {
      id: generateId(),
      socket,
      score: 0,
      grid: [],
      ready: false,
    };

    room.players.push(player);
    if (room.players.length === 2) startGame(room);
    return room;
  }

  export function handleMessage(room: Room, player: Player, message: WSMessage) {
    switch (message.type) {
      case "move":
        handlePlayerMove(room, player, message.payload.direction);
        break;
    }
  }

  export function broadcast(room: Room, msg: WSMessage) {
    room.players.forEach(p => {
      if (p.socket.readyState === p.socket.OPEN) {
        p.socket.send(JSON.stringify(msg));
      }
    });
  }

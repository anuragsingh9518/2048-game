import { Room, WSMessage } from "../types/game.types.js";

export function broadcast(room: Room, msg: WSMessage) {
  room.players.forEach(p => {
    if (p.socket.readyState === p.socket.OPEN) {
      p.socket.send(JSON.stringify(msg));
    }
  });
}

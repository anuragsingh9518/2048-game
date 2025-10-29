import type { WebSocket } from "ws";  // ✅ Use ws type, not global WebSocket
import type { Tile } from "../websocket/game-logic.js";

export interface Player {
  id: string;
  socket: WebSocket;
  score: number;
  ready: boolean;  
   grid: (Tile | null)[][]; 
}

export interface Room {
  id: string;
  players: Player[];
  started: boolean;
  startTime?: number;
  timer?: NodeJS.Timeout;
}

export interface WSMessage {
  type: string;
  payload?: any;
}

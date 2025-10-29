
import { Router } from "express";
import { createRoom } from "../websocket/roomManager.js";

const router = Router();

router.post("/room", (_req, res) => {
  const room = createRoom();
  res.json({ roomId: room.id });
});

export default router;

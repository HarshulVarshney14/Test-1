import { io, Socket } from "socket.io-client";
let waSocketMap: Map<string, Socket> = new Map();

/**
 * WhatsApp sockets might be session-scoped. Use sessionId to identify.
 * Returns existing socket for sessionId or creates a new one.
 */
export function getWASocket(sessionId: string) {
  if (!sessionId) throw new Error("getWASocket: sessionId required");
  if (!waSocketMap.has(sessionId)) {
    const s = io(process.env.REACT_APP_SERVER as string, {
      path: "/socket.io/whatsappServer",
      query: { sessionId, token: localStorage.getItem("phoenixLoginToken") },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
    s.on("connect", () =>
      console.log(
        "[socket][connect] WA",
        sessionId,
        s.id,
        new Date().toISOString(),
      ),
    );
    waSocketMap.set(sessionId, s);
  }
  return waSocketMap.get(sessionId)!;
}

export function removeWASocket(sessionId: string) {
  const s = waSocketMap.get(sessionId);
  if (s) {
    s.close();
    waSocketMap.delete(sessionId);
    console.log("[socket] WhatsApp socket removed for", sessionId);
  }
}

export function connectToSocket5555(userId?: string) {
  const socket = io(process.env.REACT_APP_SERVER as string, {
    path: "/socket.io/messageServer",
    reconnection: true,
    // reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    autoConnect: true,
  });

  const registerUser = () => {
    if (userId) {
      socket.emit("register_user", userId);
      console.log("[training socket] register_user →", userId);
    }
  };

  socket.on("connect", () => {
    console.warn(
      "[training socket][connect] Connected to socket on port 5555",
      socket.id,
      new Date().toISOString(),
    );
    // Re-register on every connect (including reconnects after drop)
    // This ensures the userId room is always joined, even after a reconnect
    // during a long training run.
    registerUser();
  });

  socket.on("disconnect", () => {
    console.log("[socket][disconnect] Disconnected from socket on port 5555");
  });

  socket.on("error", (error: any) => {
    console.error("[socket][error] Error on socket:", error);
  });

  return socket;
}

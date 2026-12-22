// (WebSocket + Reconnect + Mute)
import { useEffect, useRef, useState } from "react";

export function useLiveUpdates({ token, onStockUpdate, onNewOrder, onUnauthorized }) {
  const [status, setStatus] = useState("connecting"); // live | reconnecting | offline
  const [muted, setMuted] = useState(() => localStorage.getItem("muted") === "1");
  const audioRef = useRef(null);

  useEffect(() => {
    audioRef.current = new Audio("/notification.wav");
  }, []);

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      localStorage.setItem("muted", next ? "1" : "0");
      return next;
    });
  };

  useEffect(() => {
    if (!token) return;
    let ws;
    let retryTimer;
    let closedByApp = false;

    function connect() {
      setStatus("connecting");
      ws = new WebSocket(`ws://localhost:4000/ws?token=${token}`);

      ws.onopen = () => setStatus("live");

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.type === "stock.updated") {
          onStockUpdate(msg.productId, msg.stock);
        } else if (msg.type === "order.created") {
          onNewOrder(msg.order);
          if (localStorage.getItem("muted") !== "1") {
            audioRef.current?.play().catch(() => {});
          }
        }
      };

      ws.onclose = (e) => {
        if (closedByApp) return;
        if (e.code === 4401) {
          onUnauthorized();
          return;
        }
        setStatus("reconnecting");
        retryTimer = setTimeout(connect, 2000);
      };
    }

    connect();
    return () => {
      closedByApp = true;
      clearTimeout(retryTimer);
      ws?.close();
    };
  }, [token]);

  return { status, muted, toggleMute };
}
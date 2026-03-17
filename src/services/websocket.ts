import { useMonitorStore } from '../store';

let ws: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

export function connectWebSocket() {
  if (ws && ws.readyState === WebSocket.OPEN) return;

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}/ws`;

  ws = new WebSocket(wsUrl);

  ws.onopen = () => {
    console.log('[WS] Connected');
    useMonitorStore.getState().setWsConnected(true);
  };

  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      handleMessage(msg);
    } catch {
      // ignore parse errors
    }
  };

  ws.onclose = () => {
    console.log('[WS] Disconnected');
    useMonitorStore.getState().setWsConnected(false);
    scheduleReconnect();
  };

  ws.onerror = () => {
    ws?.close();
  };
}

function handleMessage(msg: { type: string; data: Record<string, number | string> }) {
  const store = useMonitorStore.getState();

  switch (msg.type) {
    case 'metrics': {
      const d = msg.data as { cpu: number; memory: number; gateway: number; dns: number; internet: number };
      store.pushMetrics(d.cpu, d.memory, d.gateway, d.dns, d.internet);
      break;
    }
    case 'process': {
      const d = msg.data as { name: string; cpu: number; memory: number };
      store.updateProcess(d.name, d.cpu, d.memory);
      break;
    }
    case 'alert': {
      store.addAlert(msg.data as never);
      break;
    }
  }
}

function scheduleReconnect() {
  if (reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectWebSocket();
  }, 3000);
}

export function disconnectWebSocket() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  ws?.close();
  ws = null;
}

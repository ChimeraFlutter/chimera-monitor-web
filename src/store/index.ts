import { create } from 'zustand';
import type { MetricPoint, NetworkPoint, ProcessInfo, AlertInfo } from '../services/api';

interface MonitorState {
  // Auth
  token: string | null;
  username: string | null;
  setAuth: (token: string, username: string) => void;
  clearAuth: () => void;

  // Real-time data (from WebSocket)
  latestCPU: number;
  latestMemory: number;
  latestGateway: number;
  latestDNS: number;
  latestInternet: number;
  metricsHistory: MetricPoint[];
  networkHistory: NetworkPoint[];
  pushMetrics: (cpu: number, memory: number, gateway: number, dns: number, internet: number) => void;

  // Process
  processes: ProcessInfo[];
  setProcesses: (p: ProcessInfo[]) => void;
  updateProcess: (name: string, cpu: number, memory: number) => void;

  // Alerts
  alerts: AlertInfo[];
  setAlerts: (a: AlertInfo[]) => void;
  addAlert: (a: AlertInfo) => void;

  // WebSocket
  wsConnected: boolean;
  setWsConnected: (connected: boolean) => void;
}

const MAX_HISTORY = 300; // 5 minutes at 1/sec

export const useMonitorStore = create<MonitorState>((set, get) => ({
  // Auth
  token: localStorage.getItem('chimera-token'),
  username: localStorage.getItem('chimera-username'),
  setAuth: (token, username) => {
    localStorage.setItem('chimera-token', token);
    localStorage.setItem('chimera-username', username);
    set({ token, username });
  },
  clearAuth: () => {
    localStorage.removeItem('chimera-token');
    localStorage.removeItem('chimera-username');
    set({ token: null, username: null });
  },

  // Real-time data
  latestCPU: 0,
  latestMemory: 0,
  latestGateway: 0,
  latestDNS: 0,
  latestInternet: 0,
  metricsHistory: [],
  networkHistory: [],
  pushMetrics: (cpu, memory, gateway, dns, internet) => {
    const now = Date.now();
    const state = get();
    const metricsHistory = [...state.metricsHistory, { timestamp: now, cpu, memory }].slice(-MAX_HISTORY);
    const networkHistory = [...state.networkHistory, { timestamp: now, gateway, dns, internet }].slice(-MAX_HISTORY);
    set({
      latestCPU: cpu,
      latestMemory: memory,
      latestGateway: gateway,
      latestDNS: dns,
      latestInternet: internet,
      metricsHistory,
      networkHistory,
    });
  },

  // Process
  processes: [],
  setProcesses: (p) => set({ processes: p }),
  updateProcess: (name, cpu, memory) => {
    const processes = get().processes.map((p) =>
      p.name === name ? { ...p, cpuPercent: cpu, memoryMB: memory, exists: true } : p
    );
    set({ processes });
  },

  // Alerts
  alerts: [],
  setAlerts: (a) => set({ alerts: a }),
  addAlert: (a) => set({ alerts: [a, ...get().alerts] }),

  // WebSocket
  wsConnected: false,
  setWsConnected: (connected) => set({ wsConnected: connected }),
}));

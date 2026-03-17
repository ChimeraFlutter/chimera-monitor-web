import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// 请求拦截器：自动添加 Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('chimera-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：处理 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('chimera-token');
      window.location.hash = '#/login';
    }
    return Promise.reject(err);
  }
);

// --- Auth ---
export async function login(username: string, password: string) {
  const res = await api.post('/auth/login', { username, password });
  return res.data as { token: string; username: string; role: string };
}

// --- Metrics ---
export async function getSystemMetrics() {
  const res = await api.get('/metrics/system');
  return res.data;
}

export async function getRealtimeMetrics() {
  const res = await api.get('/metrics/realtime');
  return res.data as { metrics: MetricPoint[]; network: NetworkPoint[] };
}

// --- Process ---
export async function getProcessList() {
  const res = await api.get('/process/list');
  return res.data as { processes: ProcessInfo[]; timestamp: number };
}

// --- Traces ---
export async function getSlowRequests(threshold = 3000, limit = 50) {
  const res = await api.get('/traces/slow', { params: { threshold, limit } });
  return res.data as { requests: SlowRequest[]; total: number; threshold: number };
}

export async function queryTraces(params?: { traceType?: string; status?: string; limit?: number }) {
  const res = await api.get('/traces', { params });
  return res.data as { traces: TraceInfo[]; total: number };
}

export async function getTraceDetail(traceId: string) {
  const res = await api.get(`/traces/${traceId}`);
  return res.data;
}

// --- Alerts ---
export async function getAlerts(status = 'active') {
  const res = await api.get('/alerts', { params: { status } });
  return res.data as { alerts: AlertInfo[]; total: number };
}

// --- Report ---
export async function generateReport(date?: string) {
  const res = await api.post('/report/generate', { date });
  return res.data as { markdown: string; date: string; timestamp: number };
}

// --- Types ---
export interface MetricPoint {
  timestamp: number;
  cpu: number;
  memory: number;
}

export interface NetworkPoint {
  timestamp: number;
  gateway: number;
  dns: number;
  internet: number;
}

export interface ProcessInfo {
  name: string;
  exists: boolean;
  cpuPercent: number;
  memoryMB: number;
  threads: number;
  uptimeSec: number;
}

export interface SlowRequest {
  callId: string;
  url: string;
  method: string;
  startTime: number;
  endTime: number;
  duration: number;
  statusCode?: number;
  error?: string;
}

export interface TraceInfo {
  traceId: string;
  traceType: string;
  startTime: number;
  endTime?: number;
  status: string;
  duration?: number;
}

export interface AlertInfo {
  id: number;
  timestamp: number;
  level: string;
  type: string;
  message: string;
  value: number;
  threshold: number;
  resolved: boolean;
}

export default api;

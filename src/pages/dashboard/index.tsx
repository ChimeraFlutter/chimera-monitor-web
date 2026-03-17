import { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Typography, Tag } from 'antd';
import {
  DashboardOutlined,
  CloudOutlined,
  AlertOutlined,
  HddOutlined,
} from '@ant-design/icons';
import { useMonitorStore } from '../../store';
import { getSystemMetrics, getAlerts, type AlertInfo } from '../../services/api';

const { Title } = Typography;

export default function Dashboard() {
  const { latestCPU, latestMemory, latestGateway, latestDNS, latestInternet, metricsHistory, networkHistory } =
    useMonitorStore();
  const [diskInfo, setDiskInfo] = useState<{ mount: string; totalGB: number; freeGB: number; freePercent: number }[]>(
    []
  );
  const [alerts, setAlerts] = useState<AlertInfo[]>([]);

  useEffect(() => {
    // 初始加载
    getSystemMetrics().then((data) => {
      if (data.disk) setDiskInfo(data.disk);
    });
    getAlerts('active').then((data) => {
      setAlerts(data.alerts || []);
    });

    // 定时刷新磁盘和告警
    const interval = setInterval(() => {
      getSystemMetrics().then((data) => {
        if (data.disk) setDiskInfo(data.disk);
      });
      getAlerts('active').then((data) => {
        setAlerts(data.alerts || []);
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <Title level={4} style={{ color: '#fff', marginBottom: 24 }}>
        <DashboardOutlined /> 实时监控
      </Title>

      {/* 核心指标卡片 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="CPU 使用率"
              value={latestCPU}
              precision={1}
              suffix="%"
              valueStyle={{ color: latestCPU > 80 ? '#ff4d4f' : latestCPU > 50 ? '#faad14' : '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="内存使用率"
              value={latestMemory}
              precision={1}
              suffix="%"
              valueStyle={{ color: latestMemory > 85 ? '#ff4d4f' : latestMemory > 60 ? '#faad14' : '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="网关延迟"
              value={latestGateway}
              suffix="ms"
              prefix={<CloudOutlined />}
              valueStyle={{ color: latestGateway > 100 ? '#ff4d4f' : '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="互联网延迟"
              value={latestInternet}
              suffix="ms"
              prefix={<CloudOutlined />}
              valueStyle={{ color: latestInternet > 200 ? '#ff4d4f' : '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 实时趋势图 */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title="CPU / 内存趋势" size="small">
            <SimpleChart data={metricsHistory as never[]} keys={['cpu', 'memory']} colors={['#1677ff', '#52c41a']} />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="网络延迟趋势" size="small">
            <SimpleChart data={networkHistory as never[]} keys={['gateway', 'dns', 'internet']} colors={['#faad14', '#1677ff', '#52c41a']} />
          </Card>
        </Col>
      </Row>

      {/* 磁盘 + 告警 */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title={<><HddOutlined /> 磁盘状态</>} size="small">
            {diskInfo.map((d) => (
              <div key={d.mount} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <span>{d.mount}</span>
                <span>
                  {d.freeGB.toFixed(1)}GB / {d.totalGB.toFixed(1)}GB
                  <Tag color={d.freePercent < 10 ? 'red' : d.freePercent < 25 ? 'orange' : 'green'} style={{ marginLeft: 8 }}>
                    {d.freePercent.toFixed(0)}% 可用
                  </Tag>
                </span>
              </div>
            ))}
            {diskInfo.length === 0 && <span style={{ color: 'rgba(255,255,255,0.3)' }}>加载中...</span>}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title={<><AlertOutlined /> 活跃告警 ({alerts.length})</>} size="small">
            {alerts.slice(0, 5).map((a) => (
              <div key={a.id} style={{ padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <Tag color={a.level === 'critical' ? 'red' : a.level === 'error' ? 'orange' : 'gold'}>
                  {a.level.toUpperCase()}
                </Tag>
                <span style={{ color: 'rgba(255,255,255,0.85)' }}>{a.message}</span>
              </div>
            ))}
            {alerts.length === 0 && <span style={{ color: 'rgba(255,255,255,0.3)' }}>暂无活跃告警</span>}
          </Card>
        </Col>
      </Row>
    </div>
  );
}

// 简单的 SVG 折线图组件
function SimpleChart({
  data,
  keys,
  colors,
}: {
  data: { [key: string]: number }[];
  keys: string[];
  colors: string[];
}) {
  if (data.length < 2) {
    return <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)' }}>等待数据...</div>;
  }

  const width = 500;
  const height = 160;
  const padding = { top: 10, right: 10, bottom: 20, left: 40 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  // 取最近 60 个点
  const points = data.slice(-60);

  // 计算 Y 轴范围
  let maxVal = 0;
  for (const p of points) {
    for (const k of keys) {
      if ((p[k] ?? 0) > maxVal) maxVal = p[k] ?? 0;
    }
  }
  maxVal = Math.max(maxVal * 1.2, 10);

  const xScale = (i: number) => padding.left + (i / (points.length - 1)) * chartW;
  const yScale = (v: number) => padding.top + chartH - (v / maxVal) * chartH;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 160 }}>
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((r) => (
        <g key={r}>
          <line
            x1={padding.left} y1={padding.top + chartH * (1 - r)}
            x2={width - padding.right} y2={padding.top + chartH * (1 - r)}
            stroke="rgba(255,255,255,0.06)" strokeWidth={1}
          />
          <text x={padding.left - 4} y={padding.top + chartH * (1 - r) + 4}
            fill="rgba(255,255,255,0.3)" fontSize={10} textAnchor="end">
            {(maxVal * r).toFixed(0)}
          </text>
        </g>
      ))}

      {/* Lines */}
      {keys.map((key, ki) => {
        const pathData = points
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(p[key] ?? 0)}`)
          .join(' ');
        return <path key={key} d={pathData} fill="none" stroke={colors[ki]} strokeWidth={1.5} opacity={0.8} />;
      })}

      {/* Legend */}
      {keys.map((key, ki) => (
        <g key={key} transform={`translate(${padding.left + ki * 80}, ${height - 4})`}>
          <rect width={10} height={3} fill={colors[ki]} rx={1} />
          <text x={14} y={4} fill="rgba(255,255,255,0.5)" fontSize={10}>{key}</text>
        </g>
      ))}
    </svg>
  );
}

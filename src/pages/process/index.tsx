import { useEffect, useState } from 'react';
import { Row, Col, Card, Tag, Statistic, Typography, Spin } from 'antd';
import {
  AppstoreOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { getProcessList, type ProcessInfo } from '../../services/api';
import { useMonitorStore } from '../../store';

const { Title } = Typography;

export default function ProcessPage() {
  const [loading, setLoading] = useState(true);
  const { processes, setProcesses } = useMonitorStore();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getProcessList();
        setProcesses(data.processes);
      } finally {
        setLoading(false);
      }
    };
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, [setProcesses]);

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;

  return (
    <div>
      <Title level={4} style={{ color: '#fff', marginBottom: 24 }}>
        <AppstoreOutlined /> 进程监控
      </Title>
      <Row gutter={[16, 16]}>
        {processes.map((p) => (
          <Col xs={24} sm={12} md={12} lg={6} key={p.name}>
            <ProcessCard process={p} />
          </Col>
        ))}
      </Row>
    </div>
  );
}

function ProcessCard({ process }: { process: ProcessInfo }) {
  const formatUptime = (sec: number) => {
    if (sec <= 0) return '-';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  return (
    <Card
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>{process.name}</span>
          {process.exists ? (
            <Tag icon={<CheckCircleOutlined />} color="success">运行中</Tag>
          ) : (
            <Tag icon={<CloseCircleOutlined />} color="error">已停止</Tag>
          )}
        </div>
      }
      size="small"
    >
      <Row gutter={[8, 16]}>
        <Col span={12}>
          <Statistic
            title="CPU"
            value={process.exists ? process.cpuPercent : 0}
            precision={1}
            suffix="%"
            valueStyle={{
              fontSize: 20,
              color: process.cpuPercent > 50 ? '#ff4d4f' : '#52c41a',
            }}
          />
        </Col>
        <Col span={12}>
          <Statistic
            title="内存"
            value={process.exists ? process.memoryMB : 0}
            precision={0}
            suffix="MB"
            valueStyle={{ fontSize: 20 }}
          />
        </Col>
        <Col span={12}>
          <Statistic title="线程数" value={process.exists ? process.threads : 0} valueStyle={{ fontSize: 18 }} />
        </Col>
        <Col span={12}>
          <Statistic
            title="运行时长"
            value={formatUptime(process.uptimeSec)}
            prefix={<ClockCircleOutlined />}
            valueStyle={{ fontSize: 18 }}
          />
        </Col>
      </Row>
    </Card>
  );
}

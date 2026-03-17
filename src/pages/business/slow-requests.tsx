import { useEffect, useState } from 'react';
import { Table, Card, InputNumber, Button, Space, Tag, Typography, message } from 'antd';
import { ThunderboltOutlined, DownloadOutlined, ReloadOutlined } from '@ant-design/icons';
import { getSlowRequests, type SlowRequest } from '../../services/api';
import dayjs from 'dayjs';

const { Title } = Typography;

export default function SlowRequests() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SlowRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [threshold, setThreshold] = useState(3000);
  const [limit, setLimit] = useState(50);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getSlowRequests(threshold, limit);
      setData(res.requests || []);
      setTotal(res.total || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const exportCSV = () => {
    if (data.length === 0) {
      message.warning('暂无数据可导出');
      return;
    }

    const headers = ['CallID', 'URL', 'Method', 'Duration(ms)', 'StatusCode', 'StartTime', 'Error'];
    const rows = data.map((r) => [
      r.callId,
      r.url,
      r.method,
      r.duration,
      r.statusCode ?? '',
      dayjs(r.startTime).format('YYYY-MM-DD HH:mm:ss'),
      r.error ?? '',
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slow-requests-${dayjs().format('YYYYMMDD-HHmmss')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('导出成功');
  };

  const columns = [
    {
      title: 'CallID',
      dataIndex: 'callId',
      key: 'callId',
      width: 140,
      ellipsis: true,
    },
    {
      title: 'URL',
      dataIndex: 'url',
      key: 'url',
      ellipsis: true,
    },
    {
      title: '方法',
      dataIndex: 'method',
      key: 'method',
      width: 80,
      render: (v: string) => <Tag color="blue">{v}</Tag>,
    },
    {
      title: '耗时',
      dataIndex: 'duration',
      key: 'duration',
      width: 120,
      sorter: (a: SlowRequest, b: SlowRequest) => a.duration - b.duration,
      render: (v: number) => {
        const sec = v / 1000;
        const color = sec > 10 ? 'red' : sec > 5 ? 'orange' : 'gold';
        return <Tag color={color}>{sec.toFixed(2)}s</Tag>;
      },
    },
    {
      title: '状态码',
      dataIndex: 'statusCode',
      key: 'statusCode',
      width: 80,
      render: (v: number | undefined) => {
        if (!v) return '-';
        return <Tag color={v >= 400 ? 'red' : 'green'}>{v}</Tag>;
      },
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      key: 'startTime',
      width: 180,
      render: (v: number) => dayjs(v).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '错误',
      dataIndex: 'error',
      key: 'error',
      width: 200,
      ellipsis: true,
      render: (v: string | undefined) => v || '-',
    },
  ];

  return (
    <div>
      <Title level={4} style={{ color: '#fff', marginBottom: 24 }}>
        <ThunderboltOutlined /> 慢请求分析
      </Title>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <span>阈值:</span>
          <InputNumber
            value={threshold}
            onChange={(v) => setThreshold(v ?? 3000)}
            min={100}
            max={60000}
            step={500}
            addonAfter="ms"
            style={{ width: 150 }}
          />
          <span>条数:</span>
          <InputNumber
            value={limit}
            onChange={(v) => setLimit(v ?? 50)}
            min={10}
            max={200}
            step={10}
            style={{ width: 100 }}
          />
          <Button type="primary" icon={<ReloadOutlined />} onClick={loadData} loading={loading}>
            查询
          </Button>
          <Button icon={<DownloadOutlined />} onClick={exportCSV}>
            导出 CSV
          </Button>
          <Tag>共 {total} 条</Tag>
        </Space>
      </Card>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="callId"
        loading={loading}
        size="small"
        pagination={{ pageSize: 20, showSizeChanger: true, showTotal: (t) => `共 ${t} 条` }}
        scroll={{ x: 900 }}
      />
    </div>
  );
}

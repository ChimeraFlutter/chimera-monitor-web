import { useState } from 'react';
import { Card, Button, Space, Segmented, Input, Spin, Typography, message, DatePicker } from 'antd';
import {
  FileMarkdownOutlined,
  EyeOutlined,
  EditOutlined,
  CopyOutlined,
  DownloadOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { generateReport } from '../../services/api';
import MarkdownPreview from '../../components/MarkdownPreview';
import dayjs from 'dayjs';

const { Title } = Typography;
const { TextArea } = Input;

export default function MarkdownReport() {
  const [loading, setLoading] = useState(false);
  const [markdown, setMarkdown] = useState('');
  const [mode, setMode] = useState<'preview' | 'edit'>('preview');
  const [date, setDate] = useState(dayjs());

  const loadReport = async () => {
    setLoading(true);
    try {
      const data = await generateReport(date.format('YYYY-MM-DD'));
      setMarkdown(data.markdown);
    } catch {
      message.error('生成报告失败');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      message.success('已复制到剪贴板');
    } catch {
      message.error('复制失败');
    }
  };

  const handleDownload = () => {
    if (!markdown) {
      message.warning('暂无报告内容');
      return;
    }
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `monitor-report-${date.format('YYYYMMDD')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('下载成功');
  };

  return (
    <div>
      <Title level={4} style={{ color: '#fff', marginBottom: 24 }}>
        <FileMarkdownOutlined /> 诊断报告
      </Title>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <DatePicker value={date} onChange={(d) => d && setDate(d)} />
          <Button type="primary" icon={<ReloadOutlined />} onClick={loadReport} loading={loading}>
            生成报告
          </Button>
          <Segmented
            value={mode}
            onChange={(v) => setMode(v as 'preview' | 'edit')}
            options={[
              { label: <><EyeOutlined /> 预览</>, value: 'preview' },
              { label: <><EditOutlined /> 编辑</>, value: 'edit' },
            ]}
          />
          <Button icon={<CopyOutlined />} onClick={handleCopy} disabled={!markdown}>
            复制
          </Button>
          <Button icon={<DownloadOutlined />} onClick={handleDownload} disabled={!markdown}>
            下载 .md
          </Button>
        </Space>
      </Card>

      <Card>
        {loading ? (
          <Spin size="large" style={{ display: 'block', margin: '60px auto' }} />
        ) : markdown ? (
          mode === 'preview' ? (
            <MarkdownPreview content={markdown} />
          ) : (
            <TextArea
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              autoSize={{ minRows: 20 }}
              style={{
                fontFamily: 'monospace',
                background: 'rgba(0,0,0,0.2)',
                color: 'rgba(255,255,255,0.85)',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            />
          )
        ) : (
          <div style={{ textAlign: 'center', padding: 60, color: 'rgba(255,255,255,0.3)' }}>
            点击"生成报告"按钮开始
          </div>
        )}
      </Card>
    </div>
  );
}

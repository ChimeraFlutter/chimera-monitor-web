import { useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { Layout, Menu, Tag, Avatar, Dropdown, type MenuProps } from 'antd';
import {
  DashboardOutlined,
  AppstoreOutlined,
  ThunderboltOutlined,
  FileMarkdownOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useMonitorStore } from '../store';
import { connectWebSocket, disconnectWebSocket } from '../services/websocket';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: <Link to="/dashboard">实时监控</Link> },
  { key: '/process', icon: <AppstoreOutlined />, label: <Link to="/process">进程监控</Link> },
  { key: '/slow-requests', icon: <ThunderboltOutlined />, label: <Link to="/slow-requests">慢请求分析</Link> },
  { key: '/reports', icon: <FileMarkdownOutlined />, label: <Link to="/reports">诊断报告</Link> },
];

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { token, username, wsConnected, clearAuth } = useMonitorStore();

  useEffect(() => {
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }
    connectWebSocket();
    return () => disconnectWebSocket();
  }, [token, navigate]);

  const userMenu: MenuProps['items'] = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: () => {
        clearAuth();
        navigate('/login', { replace: true });
      },
    },
  ];

  if (!token) return null;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={220} theme="dark">
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: '#fff', fontSize: 18, fontWeight: 700 }}>Chimera Monitor</span>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: '#141414',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 16,
          }}
        >
          <Tag color={wsConnected ? 'green' : 'red'}>{wsConnected ? 'WS 已连接' : 'WS 断开'}</Tag>
          <Dropdown menu={{ items: userMenu }} placement="bottomRight">
            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, color: '#fff' }}>
              <Avatar icon={<UserOutlined />} size="small" />
              <span>{username || 'Admin'}</span>
            </div>
          </Dropdown>
        </Header>
        <Content style={{ margin: 16, padding: 24, background: '#1f1f1f', borderRadius: 8, overflow: 'auto' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

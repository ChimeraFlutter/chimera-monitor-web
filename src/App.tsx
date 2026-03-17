import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import Login from './pages/user/Login';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/dashboard';
import ProcessPage from './pages/process';
import SlowRequests from './pages/business/slow-requests';
import MarkdownReport from './pages/reports/markdown-report';

function App() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 8,
        },
      }}
    >
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="process" element={<ProcessPage />} />
            <Route path="slow-requests" element={<SlowRequests />} />
            <Route path="reports" element={<MarkdownReport />} />
          </Route>
        </Routes>
      </HashRouter>
    </ConfigProvider>
  );
}

export default App;

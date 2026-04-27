import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import SplashScreen from './components/SplashScreen';
import DemoGuide from './components/DemoGuide';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Tasks from './pages/Tasks';
import TaskDetail from './pages/TaskDetail';
import Reports from './pages/Reports';

function RequireAuth({ children }) {
  const role = localStorage.getItem('role');
  if (!role) return <Navigate to="/" replace />;
  return children;
}

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}

export default function App() {
  const [splash, setSplash] = useState(null);
  const navigate = useNavigate();

  // Re-read role each render so DemoGuide appears as soon as splash completes
  const loggedInRole = localStorage.getItem('role');

  return (
    <>
      {splash && (
        <SplashScreen
          role={splash}
          onDone={() => {
            setSplash(null);
            const role = localStorage.getItem('role');
            navigate(role === 'SiteEngineer' ? '/tasks' : '/dashboard');
          }}
        />
      )}
      <Routes>
        <Route path="/" element={<Login onSplash={(role) => setSplash(role)} />} />
        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <Layout><Dashboard /></Layout>
            </RequireAuth>
          }
        />
        <Route
          path="/projects"
          element={
            <RequireAuth>
              <Layout><Projects /></Layout>
            </RequireAuth>
          }
        />
        <Route
          path="/tasks"
          element={
            <RequireAuth>
              <Layout><Tasks /></Layout>
            </RequireAuth>
          }
        />
        <Route
          path="/tasks/:id"
          element={
            <RequireAuth>
              <Layout><TaskDetail /></Layout>
            </RequireAuth>
          }
        />
        <Route
          path="/reports"
          element={
            <RequireAuth>
              <Layout><Reports /></Layout>
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      {loggedInRole && <DemoGuide />}
    </>
  );
}

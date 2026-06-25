import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Tasks from './pages/Tasks';
import Workspace from './pages/Workspace';
import AdminDashboard from './pages/admin/AdminDashboard';
import AssignTasksPage from './pages/admin/AssignTasksPage';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute requireRole="expert">
            <Tasks />
          </ProtectedRoute>
        }
      />
      <Route
        path="/workspace"
        element={
          <ProtectedRoute requireRole="expert">
            <Workspace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute requireRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/tasks"
        element={
          <ProtectedRoute requireRole="admin">
            <AssignTasksPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

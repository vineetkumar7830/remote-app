import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../shared/components/Layout';
import SessionsPage from '../modules/Sessions/SessionsPage';
import RemoteControlPage from '../modules/RemoteControl/RemoteControlPage';
import SettingsPage from '../modules/Settings/SettingsPage';
import UsageLogsPage from '../modules/Analytics/UsageLogsPage';
import UsersPage from '../modules/Users/UsersPage';
import LoginPage from '../modules/Auth/LoginPage';

const ProtectedRoute = ({ children }) => {
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return children;
};

const AppRouter = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />

                <Route path="/" element={
                    <ProtectedRoute>
                        <Layout />
                    </ProtectedRoute>
                }>
                    <Route index element={<Navigate to="/sessions" replace />} />
                    <Route path="sessions" element={<SessionsPage />} />
                    <Route path="remote-control/:sessionId" element={<RemoteControlPage />} />
                    <Route path="users" element={<UsersPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route path="analytics" element={<UsageLogsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
};

export default AppRouter;

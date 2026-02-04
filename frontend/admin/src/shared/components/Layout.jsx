import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Shield, Activity, Users, BarChart3, Settings, LogOut } from 'lucide-react';

const Layout = () => {
    const location = useLocation();

    const handleLogout = () => {
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('adminUser');
        window.location.href = '/login';
    };

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '2.5rem' }}>
                    <div style={{
                        background: 'var(--gradient)',
                        padding: '8px',
                        borderRadius: '12px',
                        boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)'
                    }}>
                        <Shield color="white" size={28} />
                    </div>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.5px' }}>RemoteNode</h2>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    <SidebarLink to="/sessions" icon={<Activity size={20} />} label="Live Sessions" active={location.pathname === '/sessions'} />
                    <SidebarLink to="/users" icon={<Users size={20} />} label="All Users" active={location.pathname === '/users'} />
                    <SidebarLink to="/analytics" icon={<BarChart3 size={20} />} label="Usage Logs" active={location.pathname === '/analytics'} />
                    <SidebarLink to="/settings" icon={<Settings size={20} />} label="Security Settings" active={location.pathname === '/settings'} />
                </nav>

                <div style={{ marginTop: 'auto' }}>
                    <div style={{
                        padding: '1.2rem',
                        background: 'rgba(255,255,255,0.03)',
                        borderRadius: '1rem',
                        border: '1px solid var(--glass-border)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--gradient)' }}></div>
                            <div>
                                <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>Super Admin</p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>admin@remote.node</p>
                            </div>
                        </div>
                        <button className="logout-btn" onClick={handleLogout} style={{ width: '100%' }}>
                            <LogOut size={18} /> Logout
                        </button>
                    </div>
                </div>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
};

const SidebarLink = ({ to, icon, label, active }) => (
    <Link to={to} style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px',
        borderRadius: '8px',
        background: active ? 'var(--primary)' : 'transparent',
        color: active ? 'white' : 'var(--text-muted)',
        textDecoration: 'none',
        cursor: 'pointer'
    }}>
        {icon} <span>{label}</span>
    </Link>
);

export default Layout;

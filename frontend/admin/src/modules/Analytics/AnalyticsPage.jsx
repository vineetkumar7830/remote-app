import React from 'react';
import { BarChart3, Clock, MapPin, Activity } from 'lucide-react';

const AnalyticsPage = () => {
    return (
        <div>
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Analytics & Logs</h1>
                <p style={{ color: 'var(--text-muted)' }}>Historical device activity and interaction heatmaps</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <StatCard icon={<Activity color="var(--primary)" />} label="Total Sessions" value="1,284" />
                <StatCard icon={<Clock color="#22c55e" />} label="Avg. Session Time" value="12m 45s" />
                <StatCard icon={<MapPin color="#f59e0b" />} label="Top Region" value="North America" />
            </div>

            <div className="glass-card">
                <h3 style={{ marginBottom: '1.5rem', fontWeight: 600 }}>Interaction Heatmap (Mock)</h3>
                <div style={{ height: '300px', background: 'linear-gradient(45deg, #1e293b, #0f172a)', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', width: '40px', height: '40px', background: 'rgba(239, 68, 68, 0.4)', borderRadius: '50%', filter: 'blur(15px)', top: '20%', left: '30%' }} />
                    <div style={{ position: 'absolute', width: '60px', height: '60px', background: 'rgba(34, 197, 94, 0.3)', borderRadius: '50%', filter: 'blur(20px)', top: '60%', left: '70%' }} />
                    <div style={{ position: 'absolute', width: '30px', height: '30px', background: 'rgba(59, 130, 246, 0.5)', borderRadius: '50%', filter: 'blur(10px)', top: '40%', left: '50%' }} />
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', zIndex: 1 }}>Interaction data visualized here</p>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value }) => (
    <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>{icon}</div>
        <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{label}</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>{value}</p>
        </div>
    </div>
);

export default AnalyticsPage;

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Clock } from 'lucide-react';
import { setSessions, setSelectedSessionId, setScreenshotInterval } from '../../store/slices/sessionSlice';
import socketService from '../../SocketService';

const SessionsPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { activeSessions, screenshotInterval } = useSelector(state => state.sessions);

    useEffect(() => {
        console.log('SessionsPage mounted, setting up socket listeners');
        socketService.on('sessions:update', (sessions) => {
            console.log('Received sessions update:', sessions);
            dispatch(setSessions(sessions));
        });

        // Request initial session list
        console.log('Emitting sessions:get');
        socketService.emit('sessions:get');

        return () => {
            console.log('SessionsPage unmounted, cleaning up socket listeners');
            socketService.off('sessions:update');
        };
    }, [dispatch]);

    const handleSessionClick = (id) => {
        dispatch(setSelectedSessionId(id));

        // Dynamic: Check if session exists, if not add it temporarily for UX
        const exists = activeSessions.find(s => s.id === id);
        if (!exists) {
            const newSession = { id, name: `Device-${id}`, status: 'Connecting...', ip: 'Dynamic' };
            dispatch(setSessions([...activeSessions, newSession]));
        }

        navigate(`/remote-control/${id}`);
    };

    return (
        <div>
            <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Live Monitoring</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Real-time remote access dashboard</p>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div className="search-box" style={{ background: 'var(--glass)', padding: '8px', borderRadius: '8px', display: 'flex', gap: '8px' }}>
                        <input
                            type="text"
                            placeholder="Enter Device ID"
                            id="deviceIdInput"
                            style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', width: '120px' }}
                        />
                        <button
                            onClick={() => {
                                const id = document.getElementById('deviceIdInput').value;
                                if (id) handleSessionClick(id);
                            }}
                            style={{ background: 'var(--primary)', border: 'none', borderRadius: '4px', color: '#fff', cursor: 'pointer', padding: '0 8px' }}
                        >
                            Connect
                        </button>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <div className="interval-selector" style={{ background: 'var(--glass)', padding: '4px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Clock size={16} color="var(--primary)" />
                        <select
                            value={screenshotInterval}
                            onChange={(e) => dispatch(setScreenshotInterval(Number(e.target.value)))}
                            style={{ background: 'none', border: 'none', color: '#fff', outline: 'none', cursor: 'pointer' }}
                        >
                            <option value={1}>1 Min</option>
                            <option value={5}>5 Mins</option>
                            <option value={10}>10 Mins</option>
                        </select>
                    </div>
                </div>
            </header>

            <div className="sessions-grid">
                {activeSessions.length > 0 ? activeSessions.map((session) => (
                    <motion.div
                        key={session.sessionId || session.id}
                        className="glass-card"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ y: -5, boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}
                        onClick={() => handleSessionClick(session.sessionId || session.id)}
                        style={{ cursor: 'pointer', position: 'relative', overflow: 'hidden' }}
                    >
                        <div className="card-shine"></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', position: 'relative' }}>
                            <h3 style={{ fontWeight: 700, letterSpacing: '0.5px' }}>{session.deviceType || session.name || 'Unknown Device'}</h3>
                            <span className={`status-badge ${session.status === 'active' ? 'status-active' : 'status-inactive'}`}>
                                {session.status}
                            </span>
                        </div>
                        <div className="remote-viewer" style={{
                            background: 'linear-gradient(45deg, #000, #1e293b)',
                            borderRadius: '12px',
                            height: '160px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '1px solid rgba(255,255,255,0.05)'
                        }}>
                            <Activity size={32} color="rgba(99, 102, 241, 0.3)" />
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', position: 'absolute' }}>Standby...</p>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.2rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <div style={{ width: 6, height: 6, borderRadius: '50%', background: session.status === 'active' ? '#10b981' : '#ef4444' }}></div>
                                {session.status === 'active' ? 'Live' : 'Offline'}
                            </span>
                            <span style={{ fontWeight: 600, color: 'var(--primary)' }}>ID: {session.sessionId || session.id}</span>
                        </div>
                    </motion.div>
                )) : (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem' }}>
                        <p style={{ color: 'var(--text-muted)' }}>No active sessions found. Connect a device to get started.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SessionsPage;

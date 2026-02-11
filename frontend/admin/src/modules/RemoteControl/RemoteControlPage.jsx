import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Monitor, Maximize, RefreshCw, Power, Camera, MousePointer2, Keyboard, ShieldCheck, History, Database, Contact, Image as ImageIcon, Download, Copy, Check } from 'lucide-react';
import socketService from '../../SocketService';
import axios from 'axios';

import { CONFIG } from '../../shared/constants/config';

const RemoteControlPage = () => {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const viewportRef = useRef(null);
    const [status, setStatus] = useState('Standby');
    const [screenshot, setScreenshot] = useState(null);
    const [isCapturing, setIsCapturing] = useState(false);
    const [copiedId, setCopiedId] = useState(null);
    const [sessionData, setSessionData] = useState({
        contacts: [],
        media: [],
        screenshots: [],
        activityLogs: []
    });
    const [activeTab, setActiveTab] = useState('live');
    const [isControlEnabled, setIsControlEnabled] = useState(false);

    const downloadFile = (dataUrl, filename) => {
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = filename || `download-${Date.now()}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const copyToClipboard = (text, id) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    useEffect(() => {
        // Join as Admin to avoid overwriting hostId
        socketService.emit('session:join', { sessionId, deviceType: 'System Admin' });

        const handleConnect = () => setStatus('Authorized');

        const handleNewScreenshot = (data) => {
            setScreenshot(data.image);
            setIsCapturing(false);
            setStatus('Live');
            setSessionData(prev => ({
                ...prev,
                screenshots: [...(prev.screenshots || []), { url: data.image, timestamp: data.timestamp || new Date() }]
            }));
        };

        const handleAccessResponse = (data) => {
            console.log('Received access:response:', data);
            if (data.accepted) {
                setStatus('Full Control');
                setIsControlEnabled(true);
                fetchSessionLogs();
            } else {
                setStatus('Denied');
                alert("Access was denied by the device.");
            }
        };

        const handleNewContacts = (data) => {
            setSessionData(prev => ({ ...prev, contacts: data.contacts || [] }));
        };

        const handleNewMedia = (data) => {
            setSessionData(prev => ({ ...prev, media: data.media || [] }));
        };

        const handleNewActivity = (log) => {
            console.log('Received activity:', log);
            setSessionData(prev => ({
                ...prev,
                activityLogs: [log, ...(prev?.activityLogs || [])]
            }));
        };

        socketService.on('connect', handleConnect);
        socketService.on('screenshot:new', handleNewScreenshot);
        socketService.on('access:response', handleAccessResponse);
        socketService.on('contacts:new', handleNewContacts);
        socketService.on('media:new', handleNewMedia);
        socketService.on('activity:new', handleNewActivity);

        fetchSessionLogs();

        return () => {
            socketService.off('connect', handleConnect);
            socketService.off('screenshot:new', handleNewScreenshot);
            socketService.off('access:response', handleAccessResponse);
            socketService.off('contacts:new', handleNewContacts);
            socketService.off('media:new', handleNewMedia);
            socketService.off('activity:new', handleNewActivity);
        };
    }, [sessionId]);

    const fetchSessionLogs = async () => {
        try {
            const res = await axios.get(`${CONFIG.API_BASE_URL}/sessions/${sessionId}`);
            if (res.data) {
                console.log('Fetched session data:', res.data);
                if (res.data.screenshots?.length > 0) {
                    setScreenshot(res.data.screenshots[res.data.screenshots.length - 1].url);
                }

                // Fetch activities separately for persistence
                const actRes = await axios.get(`${CONFIG.API_BASE_URL}/sessions/${sessionId}/activities`);
                setSessionData({
                    ...res.data,
                    activityLogs: actRes.data || res.data.activityLogs
                });
            } else {
                // If session is deleted, try to fetch only activities for history
                const actRes = await axios.get(`${CONFIG.API_BASE_URL}/sessions/${sessionId}/activities`);
                if (actRes.data?.length > 0) {
                    setSessionData(prev => ({ ...prev, activityLogs: actRes.data }));
                    setStatus('Session Ended (Viewing Logs)');
                }
            }
        } catch (err) {
            console.error('Fetch logs error:', err);
            // Try fetching activities even on error (e.g. 404 for session)
            try {
                const actRes = await axios.get(`${CONFIG.API_BASE_URL}/sessions/${sessionId}/activities`);
                if (actRes.data?.length > 0) {
                    setSessionData(prev => ({ ...prev, activityLogs: actRes.data }));
                    setStatus('Session Data Loaded');
                }
            } catch (e) { }
        }
    };

    const requestAccess = () => {
        setStatus('Requesting...');
        socketService.emit('access:request', { targetId: sessionId, fromId: 'AdminPanel', deviceType: 'System Administrator' });
    };

    const takeScreenshot = () => {
        setIsCapturing(true);
        socketService.emit('control:screenshot', { sessionId });
    };

    const handleScreenClick = (e) => {
        if (!isControlEnabled || !viewportRef.current) {
            if (!isControlEnabled) alert("Please 'Grant Access' first to control the device.");
            return;
        }

        const rect = viewportRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        socketService.emit('control:mouse', {
            sessionId,
            x: Math.round(x),
            y: Math.round(y),
            type: 'click'
        });

        const dot = document.createElement('div');
        dot.style.position = 'absolute';
        dot.style.left = `${e.clientX - rect.left - 5}px`;
        dot.style.top = `${e.clientY - rect.top - 5}px`;
        dot.style.width = '10px';
        dot.style.height = '10px';
        dot.style.background = '#6366f1';
        dot.style.borderRadius = '50%';
        dot.style.pointerEvents = 'none';
        dot.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 3 }], { duration: 500 });
        viewportRef.current.appendChild(dot);
        setTimeout(() => dot.remove(), 500);
    };

    const updateInterval = (seconds) => {
        socketService.emit('config:update', { sessionId, screenshotInterval: seconds });
        setSessionData(prev => ({ ...prev, screenshotInterval: seconds }));
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
        >
            <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <button onClick={() => navigate('/sessions')} className="glass-card" style={{ padding: '12px', cursor: 'pointer', color: 'white' }}>
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Control Room</h1>
                        <p style={{ color: 'var(--text-muted)' }}>Node ID: <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{sessionId}</span> • {status}</p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    {!isControlEnabled && (
                        <button onClick={requestAccess} className="glass-card" style={{ padding: '10px 20px', background: 'var(--primary)', color: 'white', fontWeight: 700, border: 'none', cursor: 'pointer', borderRadius: '10px' }}>
                            Grant Access
                        </button>
                    )}
                    <div className="glass-card" style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ShieldCheck size={18} color={isControlEnabled ? "#22c55e" : "#64748b"} />
                        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{isControlEnabled ? 'Control Active' : 'Read Only'}</span>
                    </div>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '1.5rem', flex: 1 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="glass-card" style={{ flex: 1, padding: 0, overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', display: 'flex', gap: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
                            <TabBtn active={activeTab === 'live'} onClick={() => setActiveTab('live')} icon={<Monitor size={16} />} label="Live View" />
                            <TabBtn active={activeTab === 'history'} onClick={() => setActiveTab('history')} icon={<History size={16} />} label="History" />
                            <TabBtn active={activeTab === 'contacts'} onClick={() => setActiveTab('contacts')} icon={<Contact size={16} />} label="Contacts" />
                            <TabBtn active={activeTab === 'media'} onClick={() => setActiveTab('media')} icon={<ImageIcon size={16} />} label="Media" />
                        </div>

                        <div
                            ref={viewportRef}
                            onClick={handleScreenClick}
                            style={{
                                flex: 1,
                                background: '#000',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                position: 'relative',
                                cursor: isControlEnabled ? 'crosshair' : 'not-allowed',
                                overflow: 'hidden'
                            }}
                        >
                            {activeTab === 'live' && (
                                <AnimatePresence mode="wait">
                                    {screenshot ? (
                                        <motion.img
                                            key={screenshot}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            src={screenshot}
                                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', pointerEvents: 'none' }}
                                        />
                                    ) : (
                                        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                            <Monitor size={64} style={{ marginBottom: '1.5rem', opacity: 0.1, color: 'var(--primary)' }} />
                                            <p style={{ fontWeight: 700 }}>Awaiting Permission...</p>
                                        </div>
                                    )}
                                </AnimatePresence>
                            )}

                            {activeTab === 'history' && (
                                <div style={{ width: '100%', height: '100%', overflowY: 'auto', padding: '2rem' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1.5rem' }}>
                                        {sessionData?.screenshots?.length > 0 ? sessionData.screenshots.map((s, i) => (
                                            <div key={i} className="glass-card" style={{ padding: '8px', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', position: 'relative' }}>
                                                <img src={s.url || s} style={{ width: '100%', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }} />
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', padding: '0 4px' }}>
                                                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                                                        {s.timestamp ? new Date(s.timestamp).toLocaleTimeString() : 'Capture'}
                                                    </p>
                                                    <button
                                                        onClick={() => downloadFile(s.url || s, `screenshot-${i}.jpg`)}
                                                        style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '4px' }}
                                                    >
                                                        <Download size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        )) : <p style={{ textAlign: 'center', gridColumn: '1/-1', color: 'var(--text-muted)' }}>No historical captures found.</p>}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'contacts' && (
                                <div style={{ width: '100%', height: '100%', overflowY: 'auto', padding: '2rem' }}>
                                    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                                        {sessionData?.contacts?.length > 0 ? sessionData.contacts.map((c, i) => (
                                            <div key={i} className="glass-card" style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{c.name?.[0]}</div>
                                                    <div>
                                                        <p style={{ fontWeight: 700 }}>{c.name}</p>
                                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{c.phone}</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => copyToClipboard(`${c.name}: ${c.phone}`, i)}
                                                    style={{ background: 'none', border: 'none', color: copiedId === i ? '#10b981' : 'var(--primary)', cursor: 'pointer' }}
                                                >
                                                    {copiedId === i ? <Check size={18} /> : <Copy size={18} />}
                                                </button>
                                            </div>
                                        )) : <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No contact logs retrieved yet.</p>}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'media' && (
                                <div style={{ width: '100%', height: '100%', overflowY: 'auto', padding: '2rem' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1.5rem' }}>
                                        {sessionData?.media?.length > 0 ? sessionData.media.map((m, i) => (
                                            <div key={i} className="glass-card" style={{ padding: '8px', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                                                <img src={m.url} style={{ width: '100%', borderRadius: '8px', objectFit: 'cover', height: '120px' }} />
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>{new Date(m.timestamp).toLocaleDateString()}</p>
                                                    <button
                                                        onClick={() => downloadFile(m.url, `media-${i}.jpg`)}
                                                        style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}
                                                    >
                                                        <Download size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        )) : <p style={{ textAlign: 'center', gridColumn: '1/-1', color: 'var(--text-muted)' }}>No media records found.</p>}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="glass-card">
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Database size={18} color="var(--primary)" /> System Node
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                            <ActionButton icon={<Camera size={18} />} label="Instant Snapshot" description="Force device record" onClick={takeScreenshot} loading={isCapturing} />
                            <ActionButton icon={<MousePointer2 size={18} />} label="Remote Pointer" description={isControlEnabled ? "Control Injection Active" : "Locked (Need Grant)"} active={isControlEnabled} />
                            <div style={{ marginTop: '10px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                                <p style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '8px' }}>Auto-Sync Interval</p>
                                <select
                                    style={{ width: '100%', background: '#0f172a', color: 'white', border: '1px solid #1e293b', padding: '8px', borderRadius: '8px', fontSize: '0.8rem' }}
                                    value={sessionData?.screenshotInterval || 60}
                                    onChange={(e) => updateInterval(parseInt(e.target.value))}
                                >
                                    <option value={30}>30 Seconds</option>
                                    <option value={60}>1 Minute</option>
                                    <option value={120}>2 Minutes</option>
                                    <option value={300}>5 Minutes</option>
                                    <option value={600}>10 Minutes</option>
                                </select>
                            </div>
                            <ActionButton icon={<Power size={18} />} label="Close Link" description="Terminate background session" danger onClick={() => navigate('/sessions')} />
                        </div>
                    </div>

                    <div className="glass-card" style={{ flex: 1, maxHeight: '400px', overflowY: 'auto' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <History size={18} color="var(--primary)" /> Activity Feed
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {sessionData?.activityLogs?.length > 0 ? sessionData.activityLogs.slice(0, 50).map((log, i) => (
                                <div key={i} style={{ borderLeft: '2px solid rgba(99, 102, 241, 0.3)', paddingLeft: '15px', paddingBottom: '5px' }}>
                                    <p style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>{log.action?.replace('_', ' ').toUpperCase()}</p>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.details}</p>
                                    <p style={{ fontSize: '0.65rem', color: 'var(--primary)', marginTop: '4px', fontStyle: 'italic' }}>{new Date(log.timestamp).toLocaleTimeString()}</p>
                                </div>
                            )) : <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No activity logged yet.</p>}
                        </div>
                    </div>

                    <div className="glass-card" style={{ background: 'var(--gradient)', border: 'none' }}>
                        <p style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', color: 'white', marginBottom: '10px' }}>Link Quality</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <TelecomRow label="Encryption" value="AES-256 Bit" />
                            <TelecomRow label="Sync Engine" value="Real-Time" />
                            <TelecomRow label="Latency" value="18ms" />
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const TabBtn = ({ active, onClick, icon, label }) => (
    <button onClick={onClick} style={{
        background: active ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
        color: active ? 'white' : '#94a3b8',
        border: 'none',
        padding: '10px 18px',
        borderRadius: '10px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '0.85rem',
        fontWeight: 700,
        transition: '0.3s'
    }}>
        {icon} {label}
    </button>
);

const ActionButton = ({ icon, label, description, onClick, danger, loading, active }) => (
    <div onClick={onClick} style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px',
        background: active ? 'rgba(99, 102, 241, 0.1)' : 'rgba(255,255,255,0.03)',
        borderRadius: '12px',
        border: `1px solid ${active ? 'var(--primary)' : 'rgba(255,255,255,0.05)'}`,
        cursor: 'pointer',
        transition: 'all 0.2s',
        opacity: loading ? 0.6 : 1
    }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
        <div style={{ color: danger ? '#ef4444' : 'var(--primary)', background: danger ? 'rgba(239, 68, 68, 0.1)' : 'rgba(99, 102, 241, 0.1)', padding: '8px', borderRadius: '8px' }}>{icon}</div>
        <div>
            <p style={{ fontSize: '0.9rem', fontWeight: 700 }}>{label}</p>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{description}</p>
        </div>
    </div>
);

const TelecomRow = ({ label, value }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
        <span style={{ opacity: 0.8, color: 'white' }}>{label}:</span>
        <span style={{ fontWeight: 800, color: 'white' }}>{value}</span>
    </div>
);

export default RemoteControlPage;

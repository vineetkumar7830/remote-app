import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { History, Search, Filter, Download, Trash2, ExternalLink, Calendar, Monitor } from 'lucide-react';
import axios from 'axios';
import { CONFIG } from '../../shared/constants/config';

const UsageLogsPage = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${CONFIG.API_BASE_URL}/sessions`);
            setLogs(res.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching logs:', err);
            setLoading(false);
        }
    };

    const deleteLog = async (id) => {
        if (!window.confirm('Clear this session record?')) return;
        try {
            await axios.delete(`${CONFIG.API_BASE_URL}/sessions/${id}`);
            setLogs(logs.filter(l => l._id !== id && l.sessionId !== id));
        } catch (err) {
            alert('Failed to delete');
        }
    };

    const filteredLogs = logs.filter(log => {
        const matchesSearch = log.sessionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.deviceType?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || log.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Historical Logs</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Audit trail for all device connections and data syncs</p>
                </div>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="glass-card"
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', color: 'white', padding: '0 15px', borderRadius: '12px', outline: 'none', cursor: 'pointer' }}
                    >
                        <option value="all" style={{ background: '#020617' }}>All Status</option>
                        <option value="active" style={{ background: '#020617' }}>Active Nodes</option>
                        <option value="inactive" style={{ background: '#020617' }}>Terminated</option>
                    </select>

                    <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.03)', padding: '0 15px', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                        <Search size={18} color="var(--text-muted)" />
                        <input
                            type="text"
                            placeholder="Search Node ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ background: 'transparent', border: 'none', color: 'white', padding: '12px', outline: 'none', fontSize: '0.9rem' }}
                        />
                    </div>
                    <button className="glass-card" style={{ padding: '12px', color: 'white', cursor: 'pointer' }} onClick={fetchLogs}>
                        <Download size={18} />
                    </button>
                </div>
            </header>

            <div className="glass-card" style={{ padding: '1.5rem' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                <th style={{ padding: '15px' }}>Session Node</th>
                                <th style={{ padding: '15px' }}>Device Details</th>
                                <th style={{ padding: '15px' }}>Activity Summary</th>
                                <th style={{ padding: '15px' }}>Timestamp</th>
                                <th style={{ padding: '15px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>Retrieving archive...</td></tr>
                            ) : filteredLogs.length > 0 ? filteredLogs.map((log) => (
                                <motion.tr
                                    key={log._id}
                                    style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}
                                    whileHover={{ background: 'rgba(255,255,255,0.04)' }}
                                >
                                    <td style={{ padding: '15px', borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ background: 'var(--primary)', padding: '8px', borderRadius: '10px' }}>
                                                <Monitor size={18} color="white" />
                                            </div>
                                            <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>{log.sessionId}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px' }}>
                                        <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>{log.deviceType}</p>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.status === 'active' ? 'Live Node' : 'Terminated'}</p>
                                    </td>
                                    <td style={{ padding: '15px' }}>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <Badge count={log.screenshots?.length || 0} color="#6366f1" label="CAM" />
                                            <Badge count={log.contacts?.length || 0} color="#22c55e" label="CON" />
                                            <Badge count={log.media?.length || 0} color="#f59e0b" label="MED" />
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                            <Calendar size={14} />
                                            {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'N/A'}
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px', textAlign: 'right', borderTopRightRadius: '12px', borderBottomRightRadius: '12px' }}>
                                        <button
                                            onClick={() => deleteLog(log.sessionId)}
                                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', opacity: 0.6 }}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </motion.tr>
                            )) : (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No logs archived yet.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const Badge = ({ count, color, label }) => (
    <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        background: `${color}15`,
        color: color,
        padding: '2px 8px',
        borderRadius: '6px',
        fontSize: '0.7rem',
        fontWeight: 900
    }}>
        {label}: {count}
    </div>
);

export default UsageLogsPage;

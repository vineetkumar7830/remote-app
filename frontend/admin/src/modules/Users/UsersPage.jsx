import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Search, MoreHorizontal, X, Trash2, Mail, Shield, UserPlus } from 'lucide-react';
import axios from 'axios';
import { CONFIG } from '../../shared/constants/config';

const API_URL = `${CONFIG.API_BASE_URL}/users`;

const UsersPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [editingUser, setEditingUser] = useState(null);

    const [newUser, setNewUser] = useState({
        name: '',
        email: '',
        role: 'Viewer',
        password: ''
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axios.get(API_URL);
            setUsers(res.data);
            setLoading(false);
        } catch (err) {
            console.error('Fetch users error:', err);
            setLoading(false);
        }
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        try {
            if (editingUser) {
                const res = await axios.put(`${API_URL}/${editingUser._id}`, newUser);
                setUsers(users.map(u => u._id === editingUser._id ? res.data : u));
            } else {
                const res = await axios.post(API_URL, newUser);
                setUsers([...users, res.data]);
            }
            setNewUser({ name: '', email: '', role: 'Viewer', password: '' });
            setEditingUser(null);
            setIsModalOpen(false);
        } catch (err) {
            alert('Operation failed');
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await axios.delete(`${API_URL}/${id}`);
            setUsers(users.filter(u => u._id !== id));
        } catch (err) {
            alert('Delete failed');
        }
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setNewUser({
            name: user.name,
            email: user.email,
            role: user.role,
            password: ''
        });
        setIsModalOpen(true);
    };

    const filteredUsers = users.filter(user =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-1px' }}>User Matrix</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Real-time management of system access nodes</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="glass-card"
                    style={{
                        background: 'var(--primary)',
                        color: 'white',
                        border: 'none',
                        padding: '12px 24px',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        boxShadow: '0 10px 20px rgba(99, 102, 241, 0.2)'
                    }}
                >
                    <UserPlus size={18} />
                    Add Operator
                </button>
            </header>

            <div className="glass-card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <Search size={20} color="var(--text-muted)" style={{ marginLeft: '10px' }} />
                    <input
                        type="text"
                        placeholder="Scan users by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'white',
                            marginLeft: '15px',
                            outline: 'none',
                            width: '100%',
                            fontSize: '1rem',
                            fontWeight: 500
                        }}
                    />
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                <th style={{ padding: '15px', fontWeight: 700, textTransform: 'uppercase' }}>Operator</th>
                                <th style={{ padding: '15px', fontWeight: 700, textTransform: 'uppercase' }}>Privilege</th>
                                <th style={{ padding: '15px', fontWeight: 700, textTransform: 'uppercase' }}>Status</th>
                                <th style={{ padding: '15px' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Syncing with Database...</td></tr>
                            ) : filteredUsers.map(user => (
                                <motion.tr
                                    layout
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    key={user._id}
                                    className="user-row"
                                    style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}
                                >
                                    <td style={{ padding: '15px', borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                                                {user.name?.[0]?.toUpperCase() || 'U'}
                                            </div>
                                            <div>
                                                <p style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>{user.name}</p>
                                                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            <span style={{
                                                background: user.role === 'Super Admin' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(99, 102, 241, 0.1)',
                                                color: user.role === 'Super Admin' ? '#f59e0b' : '#818cf8',
                                                padding: '2px 10px',
                                                borderRadius: '6px',
                                                fontSize: '0.65rem',
                                                fontWeight: 800,
                                                textTransform: 'uppercase',
                                                width: 'fit-content'
                                            }}>{user.role}</span>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Created {new Date().toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px' }}>
                                        <div
                                            onClick={async () => {
                                                const newStatus = user.status === 'Active' ? 'Suspended' : 'Active';
                                                try {
                                                    await axios.put(`${API_URL}/${user._id}`, { status: newStatus });
                                                    setUsers(users.map(u => u._id === user._id ? { ...u, status: newStatus } : u));
                                                } catch (e) { alert('Update failed'); }
                                            }}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                color: user.status === 'Suspended' ? '#ef4444' : '#22c55e',
                                                fontSize: '0.85rem',
                                                fontWeight: 600,
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <span style={{
                                                width: '6px',
                                                height: '6px',
                                                borderRadius: '50%',
                                                background: user.status === 'Suspended' ? '#ef4444' : '#22c55e',
                                                boxShadow: `0 0 10px ${user.status === 'Suspended' ? '#ef4444' : '#22c55e'}`
                                            }} />
                                            {user.status || 'Active'}
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px', textAlign: 'right', borderTopRightRadius: '12px', borderBottomRightRadius: '12px' }}>
                                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                            <button
                                                onClick={() => openEditModal(user)}
                                                style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', transition: '0.2s', padding: '8px', borderRadius: '8px' }}
                                            >
                                                <MoreHorizontal size={18} />
                                            </button>
                                            <button
                                                onClick={() => deleteUser(user._id)}
                                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', opacity: 0.6, transition: '0.2s', padding: '8px', borderRadius: '8px' }}
                                                onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                                                onMouseLeave={(e) => e.currentTarget.style.opacity = 0.6}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="glass-card"
                            style={{ width: '100%', maxWidth: '450px', position: 'relative', padding: '2.5rem' }}
                        >
                            <button onClick={() => { setIsModalOpen(false); setEditingUser(null); }} style={{ position: 'absolute', right: '20px', top: '20px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>

                            <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', fontWeight: 800 }}>{editingUser ? 'Modify Access' : 'New Operator'}</h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>{editingUser ? `Updating credentials for ${editingUser.name}` : 'Deploy a new clearance level to the system'}</p>

                            <form onSubmit={handleAddUser}>
                                <div style={{ marginBottom: '1.2rem' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Full Identity</label>
                                    <input
                                        type="text"
                                        required
                                        value={newUser.name}
                                        onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                                        placeholder="Name"
                                        style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', padding: '14px', borderRadius: '12px', color: 'white', outline: 'none' }}
                                    />
                                </div>
                                <div style={{ marginBottom: '1.2rem' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Neural Address (Email)</label>
                                    <input
                                        type="email"
                                        required
                                        value={newUser.email}
                                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                        placeholder="email@system.node"
                                        style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', padding: '14px', borderRadius: '12px', color: 'white', outline: 'none' }}
                                    />
                                </div>
                                <div style={{ marginBottom: '1.2rem' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Security Key</label>
                                    <input
                                        type="password"
                                        required
                                        value={newUser.password}
                                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                        placeholder="••••••••"
                                        style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', padding: '14px', borderRadius: '12px', color: 'white', outline: 'none' }}
                                    />
                                </div>
                                <div style={{ marginBottom: '2.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Access Layer (Role)</label>
                                    <select
                                        value={newUser.role}
                                        onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                                        style={{ width: '100%', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', padding: '14px', borderRadius: '12px', color: 'white', outline: 'none', cursor: 'pointer' }}
                                    >
                                        <option value="Viewer" style={{ background: '#020617' }}>Viewer</option>
                                        <option value="Developer" style={{ background: '#020617' }}>Developer</option>
                                        <option value="Super Admin" style={{ background: '#020617' }}>Super Admin</option>
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    style={{ width: '100%', background: 'var(--primary)', color: 'white', border: 'none', padding: '16px', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 10px 20px rgba(99, 102, 241, 0.3)' }}
                                >
                                    Authorize Deployment
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <style>{`
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .user-row { transition: all 0.3s ease; border: 1px solid transparent; }
                .user-row:hover { background: rgba(255,255,255,0.05) !important; transform: scale(1.01); border-color: rgba(99, 102, 241, 0.2); }
            `}</style>
        </div>
    );
};

export default UsersPage;

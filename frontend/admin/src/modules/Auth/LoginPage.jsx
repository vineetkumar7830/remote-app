import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react';

const LoginPage = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulating login - In a real app, this would be an API call
        setTimeout(() => {
            localStorage.setItem('isAuthenticated', 'true');
            localStorage.setItem('adminUser', JSON.stringify({ name: 'System Admin', role: 'Super Admin' }));
            navigate('/sessions');
            setIsLoading(false);
        }, 1500);
    };

    return (
        <div style={styles.container}>
            <div style={styles.backgroundGlow} />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="glass-card"
                style={styles.loginCard}
            >
                <div style={styles.header}>
                    <div style={styles.logoWrapper}>
                        <Shield color="var(--primary)" size={32} />
                    </div>
                    <h1 style={styles.title}>SecureNode Admin</h1>
                    <p style={styles.subtitle}>Enter your credentials to access the nexus</p>
                </div>

                <form onSubmit={handleLogin} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Admin Email</label>
                        <div style={styles.inputWrapper}>
                            <User size={18} style={styles.inputIcon} />
                            <input
                                type="email"
                                placeholder="admin@securenode.io"
                                style={styles.input}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Secret Key</label>
                        <div style={styles.inputWrapper}>
                            <Lock size={18} style={styles.inputIcon} />
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••••••"
                                style={styles.input}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={styles.eyeBtn}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        style={styles.loginBtn}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <div style={styles.loader} />
                        ) : (
                            <>
                                Authenticate Access <ArrowRight size={18} style={{ marginLeft: '8px' }} />
                            </>
                        )}
                    </motion.button>
                </form>

                <div style={styles.footer}>
                    <p style={styles.footerText}>AES-256 Bit Encrypted Authentication</p>
                    <div style={styles.systemStatus}>
                        <div style={styles.statusDot} />
                        <span>Security Protocols Active</span>
                    </div>
                </div>
            </motion.div>

            <p style={styles.copyright}>© 2026 SecureNode Advanced Systems. All Rights Reserved.</p>
        </div>
    );
};

const styles = {
    container: {
        height: '100vh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-dark)',
        position: 'relative',
        overflow: 'hidden',
    },
    backgroundGlow: {
        position: 'absolute',
        width: '600px',
        height: '600px',
        background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%)',
        filter: 'blur(60px)',
        zIndex: 0,
    },
    loginCard: {
        width: '100%',
        maxWidth: '450px',
        padding: '3rem',
        zIndex: 1,
        textAlign: 'center',
    },
    header: {
        marginBottom: '2.5rem',
    },
    logoWrapper: {
        width: '64px',
        height: '64px',
        borderRadius: '16px',
        background: 'rgba(99, 102, 241, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 1.5rem',
        border: '1px solid rgba(99, 102, 241, 0.2)',
    },
    title: {
        fontSize: '2rem',
        fontWeight: '900',
        color: '#fff',
        marginBottom: '0.5rem',
        letterSpacing: '-1px',
    },
    subtitle: {
        color: 'var(--text-muted)',
        fontSize: '0.9rem',
    },
    form: {
        textAlign: 'left',
    },
    inputGroup: {
        marginBottom: '1.5rem',
    },
    label: {
        display: 'block',
        fontSize: '0.8rem',
        fontWeight: '700',
        color: 'var(--primary)',
        marginBottom: '0.6rem',
        textTransform: 'uppercase',
        letterSpacing: '1px',
    },
    inputWrapper: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
    },
    inputIcon: {
        position: 'absolute',
        left: '16px',
        color: '#64748b',
    },
    input: {
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '12px',
        padding: '14px 14px 14px 48px',
        color: '#fff',
        fontSize: '1rem',
        outline: 'none',
        transition: 'all 0.3s',
    },
    eyeBtn: {
        position: 'absolute',
        right: '16px',
        background: 'none',
        border: 'none',
        color: '#64748b',
        cursor: 'pointer',
    },
    loginBtn: {
        width: '100%',
        background: 'var(--gradient)',
        border: 'none',
        borderRadius: '12px',
        padding: '16px',
        color: '#fff',
        fontSize: '1rem',
        fontWeight: '800',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: '1rem',
        boxShadow: '0 10px 20px rgba(99, 102, 241, 0.3)',
    },
    loader: {
        width: '20px',
        height: '20px',
        border: '2px solid rgba(255,255,255,0.3)',
        borderTop: '2px solid #fff',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
    },
    footer: {
        marginTop: '2.5rem',
        paddingTop: '2rem',
        borderTop: '1px solid rgba(255,255,255,0.05)',
    },
    footerText: {
        fontSize: '0.7rem',
        color: 'var(--text-muted)',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '1.5px',
        marginBottom: '10px',
    },
    systemStatus: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        fontSize: '0.75rem',
        color: 'var(--success)',
        fontWeight: '600',
    },
    statusDot: {
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        backgroundColor: 'var(--success)',
        boxShadow: '0 0 10px var(--success)',
    },
    copyright: {
        position: 'absolute',
        bottom: '2rem',
        fontSize: '0.7rem',
        color: 'var(--text-muted)',
        fontWeight: '600',
    }
};

export default LoginPage;

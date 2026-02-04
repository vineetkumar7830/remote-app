import React from 'react';
import { Settings, Shield, Bell, Network } from 'lucide-react';

const SettingsPage = () => {
    return (
        <div>
            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Security Settings</h1>
                <p style={{ color: 'var(--text-muted)' }}>Global access policies and security configurations</p>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px' }}>
                <SettingSection icon={<Shield />} title="Permission Defaults">
                    <ToggleOption label="Auto-request Screen" defaultChecked />
                    <ToggleOption label="Allow Remote Keyboard" />
                    <ToggleOption label="Strict Biometric Check" defaultChecked />
                </SettingSection>

                <SettingSection icon={<Bell />} title="Notifications">
                    <ToggleOption label="Alert on New Session" defaultChecked />
                    <ToggleOption label="Log All Captures" defaultChecked />
                </SettingSection>

                <SettingSection icon={<Network />} title="Signaling Persistence">
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
                        Determine how long session data persists in memory.
                    </p>
                    <select style={{ background: 'var(--glass)', border: '1px solid var(--glass-border)', color: '#fff', padding: '8px', borderRadius: '4px', width: '200px' }}>
                        <option>Ephemeral (Session Only)</option>
                        <option>24 Hours Persistence</option>
                        <option>Permanent Audit Log</option>
                    </select>
                </SettingSection>
            </div>
        </div>
    );
};

const SettingSection = ({ icon, title, children }) => (
    <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1.5rem' }}>
            <span style={{ color: 'var(--primary)' }}>{icon}</span>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{title}</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {children}
        </div>
    </div>
);

const ToggleOption = ({ label, defaultChecked }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '1rem' }}>{label}</span>
        <div style={{
            width: '44px', height: '22px',
            background: defaultChecked ? 'var(--primary)' : '#334155',
            borderRadius: '11px', position: 'relative', cursor: 'pointer'
        }}>
            <div style={{
                width: '18px', height: '18px', background: '#fff',
                borderRadius: '50%', position: 'absolute', top: '2px',
                left: defaultChecked ? '24px' : '2px', transition: '0.2s'
            }} />
        </div>
    </div>
);

export default SettingsPage;

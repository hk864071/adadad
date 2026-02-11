/**
 * Settings Page - Web Desktop Version
 * User preferences and account management
 */
import { useState } from 'react';
import { useAppStore } from '../stores';
import './SettingsPage.css';

interface SettingsPageProps {
    user: {
        name: string;
        email?: string | null;
        avatarMode?: 'light' | 'dark' | null;
        characterId?: string;
        tribeId?: string;
    };
    onLogout: () => void;
    onUpdateProfile: (data: { name?: string }) => void;
}

const SettingsPage = ({ user, onLogout, onUpdateProfile }: SettingsPageProps) => {
    const [name, setName] = useState(user.name);
    const [isEditing, setIsEditing] = useState(false);
    const [notifications, setNotifications] = useState(true);
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [micInputDevice, setMicInputDevice] = useState('default');

    const handleSaveProfile = () => {
        onUpdateProfile({ name });
        setIsEditing(false);
    };

    return (
        <div className="settings-page">
            <div className="settings-header">
                <h1>⚙️ Settings</h1>
                <p>Manage your account preferences</p>
            </div>

            <div className="settings-grid">
                {/* Profile Settings */}
                <div className="settings-card">
                    <div className="card-header">
                        <h3>Profile</h3>
                    </div>
                    <div className="settings-content">
                        <div className="setting-item">
                            <label>Display Name</label>
                            <div className="input-group">
                                <input
                                    type="text"
                                    className="input"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={!isEditing}
                                />
                                {isEditing ? (
                                    <button className="btn btn-primary btn-sm" onClick={handleSaveProfile}>
                                        Save
                                    </button>
                                ) : (
                                    <button className="btn btn-secondary btn-sm" onClick={() => setIsEditing(true)}>
                                        Edit
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="setting-item">
                            <label>Email</label>
                            <input
                                type="text"
                                className="input"
                                value={user.email || 'Guest User'}
                                disabled
                            />
                        </div>
                    </div>
                </div>

                {/* Audio Settings */}
                <div className="settings-card">
                    <div className="card-header">
                        <h3>Audio & Voice</h3>
                    </div>
                    <div className="settings-content">
                        <div className="setting-item">
                            <label>Microphone Input</label>
                            <select
                                className="input"
                                value={micInputDevice}
                                onChange={(e) => setMicInputDevice(e.target.value)}
                            >
                                <option value="default">Default Microphone</option>
                                <option value="mic1">Headset Microphone (Built-in)</option>
                            </select>
                        </div>
                        <div className="setting-toggle">
                            <span>Enable Sound Effects</span>
                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={soundEnabled}
                                    onChange={(e) => setSoundEnabled(e.target.checked)}
                                />
                                <span className="slider round"></span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* App Settings */}
                <div className="settings-card">
                    <div className="card-header">
                        <h3>Application</h3>
                    </div>
                    <div className="settings-content">
                        <div className="setting-toggle">
                            <span>Push Notifications</span>
                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={notifications}
                                    onChange={(e) => setNotifications(e.target.checked)}
                                />
                                <span className="slider round"></span>
                            </label>
                        </div>
                        <div className="setting-item">
                            <label>Theme</label>
                            <div className="theme-options">
                                <button className="theme-btn active">Dark</button>
                                <button className="theme-btn" disabled>Light (Coming Soon)</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Character Selection */}
                <div className="settings-card game-card">
                    <div className="card-header">
                        <h3>🎮 Character Selection</h3>
                    </div>
                    <div className="settings-content">
                        <div className="setting-item">
                            <label>Your Character</label>
                            <p className="setting-description">
                                {user.characterId
                                    ? `Selected: ${user.characterId} (${user.tribeId || 'Unknown Tribe'})`
                                    : 'No character selected yet'}
                            </p>
                        </div>
                        <button
                            className="btn btn-primary btn-full"
                            onClick={() => useAppStore.getState().setView('character-selection')}
                        >
                            🎭 Select / Change Character
                        </button>
                    </div>
                </div>

                {/* Danger Zone */}
                <div className="settings-card danger">
                    <div className="card-header">
                        <h3>Account Actions</h3>
                    </div>
                    <div className="settings-content">
                        <button className="btn btn-secondary btn-full" onClick={onLogout}>
                            Sign Out
                        </button>
                        <button className="btn btn-danger btn-full">
                            Delete Account
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;

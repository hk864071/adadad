/**
 * Web Layout Component - Sidebar Navigation
 */
import type { ReactNode } from 'react';
import './WebLayout.css';

interface WebLayoutProps {
    children: ReactNode;
    activeTab: 'dashboard' | 'rooms' | 'leaderboard' | 'skills' | 'settings';
    onTabChange: (tab: 'dashboard' | 'rooms' | 'leaderboard' | 'skills' | 'settings') => void;
    user?: {
        name: string;
        level: number;
        stage: number;
    } | null;
    headerTitle?: string;
    onlineCount?: number;
}

const WebLayout = ({
    children,
    activeTab,
    onTabChange,
    user,
    headerTitle = 'Dashboard',
    onlineCount = 0,
}: WebLayoutProps) => {

    const navItems = [
        { id: 'dashboard' as const, label: 'Dashboard', icon: '🏠' },
        { id: 'rooms' as const, label: 'Voice Rooms', icon: '🎤' },
        { id: 'leaderboard' as const, label: 'Leaderboard', icon: '🏆' },
        { id: 'skills' as const, label: 'Skills', icon: '⚡' },
    ];

    return (
        <div className="web-layout">
            {/* Sidebar */}
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        <span className="logo-icon">🗣️</span>
                        <h1>LISA</h1>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-section-title">Main Menu</div>
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                            onClick={() => onTabChange(item.id)}
                        >
                            <span className="nav-item-icon">{item.icon}</span>
                            <span>{item.label}</span>
                        </button>
                    ))}

                    <div className="nav-section-title">Account</div>
                    <button
                        className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
                        onClick={() => onTabChange('settings')}
                    >
                        <span className="nav-item-icon">⚙️</span>
                        <span>Settings</span>
                    </button>
                </nav>

                {/* User Card */}
                {user && (
                    <div className="sidebar-user">
                        <div className="sidebar-user-card">
                            <div className="sidebar-user-avatar">
                                👤
                            </div>
                            <div className="sidebar-user-info">
                                <div className="sidebar-user-name">{user.name}</div>
                                <div className="sidebar-user-level">
                                    Level {user.level} • Stage {user.stage}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </aside>

            {/* Main Content */}
            <main className="main-content">
                {/* Header */}
                <header className="web-header">
                    <div className="header-left">
                        <h2 className="header-title">{headerTitle}</h2>
                    </div>
                    <div className="header-right">
                        <div className="header-online">
                            <span className="online-dot"></span>
                            <span>{onlineCount.toLocaleString()} online</span>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <div className="content-container">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default WebLayout;

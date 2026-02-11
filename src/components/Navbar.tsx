import './Navbar.css';

interface NavbarProps {
    activeTab: 'rooms' | 'skills' | 'inventory' | 'profile';
    onTabChange: (tab: 'rooms' | 'skills' | 'inventory' | 'profile') => void;
}

const Navbar = ({ activeTab, onTabChange }: NavbarProps) => {
    const tabs = [
        { id: 'rooms' as const, icon: '🏰', label: 'Rooms' },
        { id: 'skills' as const, icon: '⚔️', label: 'Skills' },
        { id: 'inventory' as const, icon: '🎒', label: 'Bag' },
        { id: 'profile' as const, icon: '👤', label: 'Profile' },
    ];

    return (
        <nav className="navbar">
            <div className="navbar-content">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => onTabChange(tab.id)}
                    >
                        <span className="nav-icon">{tab.icon}</span>
                        <span className="nav-label">{tab.label}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
};

export default Navbar;

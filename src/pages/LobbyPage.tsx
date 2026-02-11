/**
 * Lobby Page - Web Desktop Version
 * Browse and join voice rooms
 */
import { useState, useEffect } from 'react';
import './LobbyPage.css';
import { getRooms } from '../lib/supabase';

interface LobbyPageProps {
    user: { role: 'student' | 'teacher' };
    onJoinRoom: (roomId: string) => void;
    onBack: () => void;
}

interface Room {
    id: string;
    name: string;
    topic: string;
    category: string;
    participants: number;
    maxParticipants: number;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    isLive: boolean;
    emoji: string;
}

const LobbyPage = ({ user, onJoinRoom }: LobbyPageProps) => {
    const [activeCategory, setActiveCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);

    const categories = [
        { id: 'all', label: 'All Rooms', emoji: '🌐' },
        { id: 'fantasy', label: 'Fantasy', emoji: '🏰' },
        { id: 'daily-life', label: 'Daily Life', emoji: '☕' },
        { id: 'business', label: 'Business', emoji: '💼' },
        { id: 'debate', label: 'Debate', emoji: '⚔️' },
        { id: 'education', label: 'Education', emoji: '📚' },
    ];

    useEffect(() => {
        const fetchRooms = async () => {
            setLoading(true);
            try {
                const { data } = await getRooms(activeCategory);
                if (data) {
                    // Map or use data directly. If getRooms returns specific shape, adapt here.
                    // Since getRooms currently returns mock empty array in mock mode, 
                    // we might need to rely on that or handle empty state.
                    // For now, assuming data matches Room interface or close to it.
                    // If empty, we show empty state.
                    setRooms(data as unknown as Room[]);
                }
            } catch (error) {
                console.error('Error fetching rooms:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchRooms();
    }, [activeCategory]);

    // Filter rooms further by search query
    const filteredRooms = rooms.filter((room) => {
        const matchesSearch = room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            room.topic.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
    });

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case 'Beginner': return 'green';
            case 'Intermediate': return 'gold';
            case 'Advanced': return 'purple';
            default: return 'purple';
        }
    };

    return (
        <div className="lobby-page">
            {/* Header with Search */}
            <div className="lobby-header">
                <div className="lobby-title">
                    <h1>Voice Rooms</h1>
                    <p>
                        {user.role === 'teacher'
                            ? 'Manage your active rooms or create a new one'
                            : 'Join a conversation and start speaking'}
                    </p>
                </div>
                <div className="header-actions" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div className="lobby-search">
                        <input
                            type="text"
                            className="input"
                            placeholder="Search rooms..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    {user.role === 'teacher' && (
                        <button
                            className="btn btn-primary"
                            onClick={() => console.log('Create Room')}
                        >
                            <span>➕</span> Create Room
                        </button>
                    )}
                </div>
            </div>

            {/* Category Tabs */}
            <div className="category-tabs">
                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        className={`category-tab ${activeCategory === cat.id ? 'active' : ''}`}
                        onClick={() => setActiveCategory(cat.id)}
                    >
                        <span className="category-emoji">{cat.emoji}</span>
                        <span className="category-label">{cat.label}</span>
                    </button>
                ))}
            </div>

            {/* Stats Bar */}
            <div className="lobby-stats">
                <div className="lobby-stat">
                    <span className="stat-value">{filteredRooms.length}</span>
                    <span className="stat-label">Rooms Available</span>
                </div>
                <div className="lobby-stat">
                    <span className="stat-value">
                        {filteredRooms.reduce((sum, r) => sum + (Number(r.participants) || 0), 0)}
                    </span>
                    <span className="stat-label">People Speaking</span>
                </div>
                {filteredRooms.length > 0 && (
                    <div className="lobby-stat live">
                        <span className="online-dot"></span>
                        <span className="stat-label">Live Now</span>
                    </div>
                )}
            </div>

            {/* Room Grid */}
            {loading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading rooms...</p>
                </div>
            ) : filteredRooms.length > 0 ? (
                <div className="room-grid">
                    {filteredRooms.map((room) => (
                        <div
                            key={room.id}
                            className="room-card-web"
                            onClick={() => onJoinRoom(room.id)}
                        >
                            <div className="room-card-thumbnail">
                                <span className="room-emoji">{room.emoji}</span>
                                {room.isLive && (
                                    <div className="room-card-live">
                                        <span className="online-dot"></span>
                                        LIVE
                                    </div>
                                )}
                            </div>
                            <div className="room-card-content">
                                <h3 className="room-card-title">{room.name}</h3>
                                <p className="room-card-topic">{room.topic}</p>
                                <div className="room-card-meta">
                                    <div className="room-card-participants">
                                        <span>👥</span>
                                        {room.participants}/{room.maxParticipants}
                                    </div>
                                    <span className={`room-card-difficulty ${getDifficultyColor(room.difficulty)}`}>
                                        {room.difficulty}
                                    </span>
                                </div>
                            </div>
                            {user.role === 'teacher' && (
                                <div className="room-card-actions" style={{ padding: '0 1rem 1rem' }}>
                                    <button className="btn btn-ghost btn-sm" style={{ width: '100%' }}>
                                        Manage
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state">
                    <div className="empty-icon">🔍</div>
                    <h3>No rooms found</h3>
                    <p>
                        {user.role === 'teacher'
                            ? 'Create a room to get started!'
                            : 'Try a different category or search term'}
                    </p>
                    {user.role === 'teacher' && (
                        <button className="btn btn-primary" style={{ marginTop: '1rem' }}>
                            Create First Room
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default LobbyPage;

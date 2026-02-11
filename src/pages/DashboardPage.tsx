import { useState, useEffect } from 'react';
import './DashboardPage.css';
import { getRooms, getQuests } from '../lib/supabase';

interface DashboardUser {
    id: string;
    name: string;
    totalSeconds: number;
    level: number;
    stage: number;
    stars: number;
    avatarMode: 'light' | 'dark' | null;
    streakDays: number;
    role?: 'student' | 'teacher';
}

interface DashboardPageProps {
    user: DashboardUser;
    onEnterRoom: () => void;
}

// Helper functions
const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
};

const getStageName = (stage: number): string => {
    const stages = ['Seedling', 'Sprout', 'Blooming', 'Legendary'];
    return stages[Math.min(stage - 1, 3)] || 'Seedling';
};

const getProgressToNextLevel = (totalSeconds: number, level: number): number => {
    // Simple progress calculation
    const secondsForLevel = level <= 30 ? 3600 : level <= 60 ? 5400 : 7200;
    const progress = (totalSeconds % secondsForLevel) / secondsForLevel * 100;
    return Math.min(progress, 100);
};

const DashboardPage = ({ user, onEnterRoom }: DashboardPageProps) => {
    const progress = getProgressToNextLevel(user.totalSeconds, user.level);
    const stageName = getStageName(user.stage);

    // State for real data
    const [featuredRooms, setFeaturedRooms] = useState<any[]>([]);
    const [quests, setQuests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch active rooms (limit to 3 for dashboard)
                const { data: roomsData } = await getRooms();
                if (roomsData) {
                    setFeaturedRooms(roomsData.slice(0, 3));
                }

                // Fetch daily quests
                if (user.role === 'student') {
                    const { data: questsData } = await getQuests('daily');
                    if (questsData) {
                        setQuests(questsData);
                    }
                }
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user.role]);

    return (
        <div className="dashboard-page">
            {loading && (
                <div className="loading-overlay" style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div className="spinner"></div>
                </div>
            )}
            {/* Welcome Section */}
            <section className="dashboard-welcome">
                <div className="welcome-content">
                    <h1>Welcome back, {user.role === 'teacher' ? 'Teacher' : ''} {user.name}! 👋</h1>
                    <p>
                        {user.role === 'teacher'
                            ? 'Ready to inspire your students today?'
                            : 'Keep speaking to evolve your character. You\'re doing great!'}
                    </p>
                </div>
                <div className="welcome-actions">
                    {user.role === 'teacher' ? (
                        <button className="btn btn-primary btn-lg" onClick={() => console.log('Create Room clicked')}>
                            <span>➕</span>
                            Create Room
                        </button>
                    ) : (
                        <button className="btn btn-primary btn-lg" onClick={onEnterRoom}>
                            <span>🎤</span>
                            Start Speaking
                        </button>
                    )}
                </div>
            </section>

            {/* Stats Grid - Common for all */}
            <section className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-card-icon purple">🎯</div>
                    <div className="stat-card-value">{user.level}</div>
                    <div className="stat-card-label">Current Level</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon green">⏱️</div>
                    <div className="stat-card-value">{formatTime(user.totalSeconds)}</div>
                    <div className="stat-card-label">Total Speaking Time</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon gold">🔥</div>
                    <div className="stat-card-value">{user.streakDays}</div>
                    <div className="stat-card-label">Day Streak</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon purple">✨</div>
                    <div className="stat-card-value">{stageName}</div>
                    <div className="stat-card-label">Evolution Stage</div>
                </div>
            </section>

            {/* Main Content Grid */}
            <div className="dashboard-main-grid">
                {/* Left Column - Character Progress */}
                <div className="dashboard-column">
                    <div className="card character-card">
                        <div className="card-header">
                            <h3 className="card-title">Your Character</h3>
                            <span className="badge badge-purple">Stage {user.stage}</span>
                        </div>

                        <div className="character-display">
                            <div className="character-avatar">
                                <div className="avatar-image">
                                    {user.stage === 1 && '🌱'}
                                    {user.stage === 2 && '🌿'}
                                    {user.stage === 3 && '🌸'}
                                    {user.stage === 4 && (user.avatarMode === 'dark' ? '🌙' : '☀️')}
                                </div>
                                <div className="avatar-glow-effect"></div>
                            </div>
                            <div className="character-info">
                                <h4>{user.name}</h4>
                                <p className="character-stage">{stageName}</p>
                                <p className="character-level">Level {user.level}</p>
                            </div>
                        </div>

                        <div className="level-progress">
                            <div className="level-progress-header">
                                <span>Progress to Level {user.level + 1}</span>
                                <span>{Math.round(progress)}%</span>
                            </div>
                            <div className="progress-bar lg">
                                <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                            </div>
                        </div>
                    </div>

                    {/* Daily Quests - Only for Students for now */}
                    {user.role === 'student' && (
                        <div className="card quests-card">
                            <div className="card-header">
                                <h3 className="card-title">Daily Quests</h3>
                                <span className="badge badge-gold">{quests.length} Active</span>
                            </div>
                            {quests.length > 0 ? (
                                <div className="quests-list">
                                    {quests.map((quest) => (
                                        <div key={quest.id} className="quest-item">
                                            <div className="quest-info">
                                                <h4>{quest.title}</h4>
                                                <p>{quest.progress}/{quest.target} completed</p>
                                            </div>
                                            <div className="quest-reward">
                                                <span>+{quest.reward} XP</span>
                                            </div>
                                            <div className="quest-progress">
                                                <div
                                                    className="progress-fill"
                                                    style={{ width: `${(quest.progress / quest.target) * 100}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state-sm">
                                    <p>No active quests today.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Right Column - Featured Rooms / Manage Rooms */}
                <div className="dashboard-column">
                    <div className="card featured-rooms-card">
                        <div className="card-header">
                            <h3 className="card-title">{user.role === 'teacher' ? 'Your Active Rooms' : 'Featured Rooms'}</h3>
                            <button className="btn btn-ghost btn-sm" onClick={onEnterRoom}>
                                {user.role === 'teacher' ? 'Manage All →' : 'View All →'}
                            </button>
                        </div>
                        {featuredRooms.length > 0 ? (
                            <div className="featured-rooms-list">
                                {featuredRooms.map((room) => (
                                    <div key={room.id} className="featured-room-item" onClick={onEnterRoom}>
                                        <div className="room-icon">{room.emoji}</div>
                                        <div className="room-info">
                                            <h4>{room.name}</h4>
                                            <p>{room.topic}</p>
                                            <div className="room-meta">
                                                <span className="room-participants">
                                                    👥 {room.participants} speaking
                                                </span>
                                                <span className="room-difficulty">{room.difficulty}</span>
                                            </div>
                                        </div>
                                        <div className="room-join">
                                            <span className="online-dot"></span>
                                            {user.role === 'teacher' ? 'Manage' : 'Join'}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state-sm">
                                <p>No active rooms found.</p>
                                {user.role === 'teacher' && (
                                    <button className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
                                        Create Room
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Recent Activity */}
                    <div className="card activity-card">
                        <div className="card-header">
                            <h3 className="card-title">Recent Activity</h3>
                        </div>
                        <div className="activity-list">
                            <div className="empty-state-sm">
                                <p>No recent activity.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;

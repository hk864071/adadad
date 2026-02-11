import type { Room } from '../types';
import './RoomCard.css';

interface RoomCardProps {
    room: Room;
    onJoin: (roomId: string) => void;
}

const RoomCard = ({ room, onJoin }: RoomCardProps) => {
    const categoryIcons: Record<string, string> = {
        'fantasy': '🐉',
        'daily-life': '☕',
        'education': '📚',
        'business': '💼',
        'debate': '⚔️'
    };

    const difficultyColors: Record<string, string> = {
        'beginner': '#22c55e',
        'intermediate': '#fbbf24',
        'advanced': '#ef4444'
    };

    // Placeholder images for rooms
    const roomImages: Record<string, string> = {
        'fantasy': 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=200&fit=crop',
        'daily-life': 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=200&fit=crop',
        'education': 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&h=200&fit=crop',
        'business': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=200&fit=crop',
        'debate': 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&h=200&fit=crop',
    };

    return (
        <div className="room-card glass-card animate-fadeInUp">
            <div className="room-thumbnail">
                <img
                    src={room.thumbnail || roomImages[room.category]}
                    alt={room.name}
                    className="room-image"
                />
                <div className="room-overlay" />
                <span className="category-icon">{categoryIcons[room.category]}</span>
                <div className="participant-count">
                    <span className="count-icon">👥</span>
                    <span>{room.participants.length}/{room.maxParticipants}</span>
                </div>
            </div>

            <div className="room-content">
                <div className="room-header">
                    <h3 className="room-name">{room.name}</h3>
                    <span
                        className="difficulty-badge"
                        style={{ borderColor: difficultyColors[room.difficulty] }}
                    >
                        {room.difficulty}
                    </span>
                </div>

                <p className="room-description">{room.description}</p>

                <div className="room-footer">
                    <div className="active-speakers">
                        {room.participants.slice(0, 3).map((p, i) => (
                            <div
                                key={p.id}
                                className="speaker-avatar"
                                style={{
                                    backgroundImage: `url(${p.avatar})`,
                                    marginLeft: i > 0 ? '-8px' : '0'
                                }}
                            />
                        ))}
                        {room.participants.length > 3 && (
                            <span className="more-speakers">+{room.participants.length - 3}</span>
                        )}
                    </div>

                    <button
                        className="btn btn-primary join-btn"
                        onClick={() => onJoin(room.id)}
                    >
                        Join Room
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RoomCard;

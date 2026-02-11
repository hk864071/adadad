import './AvatarCard.css';

interface AvatarCardProps {
    name: string;
    imageUrl?: string;
    level: number;
    stage: number;
    isSpeaking?: boolean;
    size?: 'small' | 'medium' | 'large';
    showStats?: boolean;
    onClick?: () => void;
}

const AvatarCard = ({
    name,
    imageUrl,
    level,
    stage,
    isSpeaking = false,
    size = 'medium',
    showStats = true,
    onClick
}: AvatarCardProps) => {
    const stageNames = ['', 'Khởi nguyên', 'Trưởng thành', 'Vượt ngưỡng', 'Thăng hoa'];

    // Default fantasy avatar placeholder
    const defaultAvatars = [
        'https://images.unsplash.com/photo-1599566150163-29194dcabd36?w=300&h=300&fit=crop&crop=face',
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&h=300&fit=crop&crop=face',
        'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=300&h=300&fit=crop&crop=face',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face',
    ];

    const avatarSrc = imageUrl || defaultAvatars[stage - 1] || defaultAvatars[0];

    return (
        <div
            className={`avatar-card ${size} ${isSpeaking ? 'speaking' : ''} ${onClick ? 'clickable' : ''}`}
            onClick={onClick}
        >
            <div className="avatar-image-container">
                <img src={avatarSrc} alt={name} className="avatar-image" />
                <div className="avatar-glow" />
                {isSpeaking && (
                    <div className="speaking-indicator">
                        <div className="speaking-wave" />
                        <div className="speaking-wave" />
                        <div className="speaking-wave" />
                    </div>
                )}
            </div>

            {showStats && (
                <div className="avatar-info">
                    <h3 className="avatar-name">{name}</h3>
                    <div className="avatar-stats">
                        <span className="stage-badge">Stage {stage}</span>
                        <span className="level-badge">Lv.{level}</span>
                    </div>
                    <span className="stage-name">{stageNames[stage]}</span>
                </div>
            )}
        </div>
    );
};

export default AvatarCard;

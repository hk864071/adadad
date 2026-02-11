import { useEffect, useState } from 'react';
import './LevelUpModal.css';

interface LevelUpModalProps {
    isOpen: boolean;
    previousLevel: number;
    newLevel: number;
    previousStage: number;
    newStage: number;
    onContinue: () => void;
}

const LevelUpModal = ({
    isOpen,
    previousLevel: _previousLevel,
    newLevel,
    previousStage,
    newStage,
    onContinue
}: LevelUpModalProps) => {
    const [showContent, setShowContent] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => setShowContent(true), 300);
        } else {
            setShowContent(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const stageNames = ['', 'Apprentice', 'Seeker', 'Master', 'Ascended'];
    const isStageUp = newStage > previousStage;

    const rewards = [
        { icon: '⚔️', name: "Mage's Staff", description: 'Increases experience visibility by 20%', isNew: true },
    ];

    return (
        <div className="level-up-modal">
            {/* Particle Effects */}
            <div className="particles">
                {[...Array(30)].map((_, i) => (
                    <div
                        key={i}
                        className="level-particle"
                        style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 2}s`,
                            animationDuration: `${2 + Math.random() * 3}s`
                        }}
                    />
                ))}
            </div>

            {/* Main Content */}
            <div className={`modal-content ${showContent ? 'visible' : ''}`}>
                {/* Header */}
                <div className="modal-header">
                    <div className="streak-display">
                        <span>🔥 STREAK: 12 DAYS</span>
                    </div>
                </div>

                {/* Level Up Banner */}
                <div className="level-up-banner">
                    <h1 className="level-up-text">LEVEL UP!</h1>
                    <div className="stage-transition">
                        <span className="old-stage">{stageNames[previousStage]}</span>
                        <span className="arrow">→</span>
                        <span className="new-stage">{stageNames[newStage]}</span>
                    </div>
                </div>

                {/* Avatar Display */}
                <div className="modal-avatar">
                    <div className="avatar-glow-effect" />
                    <img
                        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=face"
                        alt="Avatar"
                        className="evolved-avatar"
                    />
                    <div className="level-badge">Lv.{newLevel}</div>
                </div>

                {/* Rewards Section */}
                {isStageUp && (
                    <div className="rewards-section">
                        <h3>REWARDS UNLOCKED</h3>
                        <div className="rewards-list">
                            {rewards.map((reward, index) => (
                                <div key={index} className="reward-item glass-card">
                                    <span className="reward-icon">{reward.icon}</span>
                                    <div className="reward-info">
                                        <span className="reward-name">
                                            {reward.name}
                                            {reward.isNew && <span className="new-badge">NEW</span>}
                                        </span>
                                        <span className="reward-desc">{reward.description}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Continue Button */}
                <button className="btn btn-primary continue-btn" onClick={onContinue}>
                    Continue Adventure
                    <span className="btn-arrow">→</span>
                </button>
            </div>
        </div>
    );
};

export default LevelUpModal;

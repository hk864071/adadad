import { useState } from 'react';
import './EvolutionChoicePage.css';

interface EvolutionChoicePageProps {
    onChoose: (mode: 'light' | 'dark') => void;
}

const EvolutionChoicePage: React.FC<EvolutionChoicePageProps> = ({ onChoose }) => {
    const [selectedMode, setSelectedMode] = useState<'light' | 'dark' | null>(null);
    const [isChoosing, setIsChoosing] = useState(false);

    const handleChoice = (mode: 'light' | 'dark') => {
        setSelectedMode(mode);
        setIsChoosing(true);

        // Trigger animation then callback
        setTimeout(() => {
            onChoose(mode);
        }, 2000);
    };

    return (
        <div className={`evolution-choice-page ${isChoosing ? 'choosing' : ''} ${selectedMode ? `mode-${selectedMode}` : ''}`}>
            {/* Particles */}
            <div className="choice-particles">
                {[...Array(40)].map((_, i) => (
                    <div
                        key={i}
                        className={`choice-particle ${i % 2 === 0 ? 'dark' : 'light'}`}
                        style={{
                            left: i % 2 === 0 ? `${Math.random() * 50}%` : `${50 + Math.random() * 50}%`,
                            animationDelay: `${Math.random() * 3}s`,
                            animationDuration: `${3 + Math.random() * 4}s`
                        }}
                    />
                ))}
            </div>

            {/* Header */}
            <div className="choice-header">
                <h1 className="choice-title">THE GREAT EVOLUTION</h1>
                <p className="choice-subtitle">You have reached Stage 4. Choose your destiny.</p>
            </div>

            {/* Choice Container */}
            <div className="choices-container">
                {/* Dark Mode */}
                <div
                    className={`choice-side dark ${selectedMode === 'dark' ? 'selected' : ''} ${selectedMode === 'light' ? 'not-selected' : ''}`}
                    onClick={() => !isChoosing && handleChoice('dark')}
                >
                    <div className="choice-glow dark-glow" />
                    <div className="choice-content">
                        <div className="choice-avatar-wrapper">
                            <img
                                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=400&fit=crop&crop=face"
                                alt="Dark Mode"
                                className="choice-avatar"
                            />
                            <div className="avatar-overlay dark-overlay" />
                        </div>
                        <h2 className="choice-name">Dark Mode</h2>
                        <p className="choice-description">
                            Mạnh mẽ, sắc xảo, huyền bí.<br />
                            Phong thái của quyền lực và sự tuyệt trần tối tăm.
                        </p>
                        <div className="choice-traits">
                            <span className="trait">⚡ Power</span>
                            <span className="trait">🔮 Mystery</span>
                            <span className="trait">👑 Authority</span>
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="choice-divider">
                    <div className="divider-line" />
                    <span className="divider-text">OR</span>
                    <div className="divider-line" />
                </div>

                {/* Light Mode */}
                <div
                    className={`choice-side light ${selectedMode === 'light' ? 'selected' : ''} ${selectedMode === 'dark' ? 'not-selected' : ''}`}
                    onClick={() => !isChoosing && handleChoice('light')}
                >
                    <div className="choice-glow light-glow" />
                    <div className="choice-content">
                        <div className="choice-avatar-wrapper">
                            <img
                                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=400&fit=crop&crop=face"
                                alt="Light Mode"
                                className="choice-avatar"
                            />
                            <div className="avatar-overlay light-overlay" />
                        </div>
                        <h2 className="choice-name">Light Mode</h2>
                        <p className="choice-description">
                            Thánh thiện, hiền hòa, tuyệt thế.<br />
                            Phong thái của sự tinh khiết và ánh sáng.
                        </p>
                        <div className="choice-traits">
                            <span className="trait">✨ Purity</span>
                            <span className="trait">🕊️ Peace</span>
                            <span className="trait">💫 Grace</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Selection Effect */}
            {isChoosing && (
                <div className="selection-effect">
                    <div className="effect-ring" />
                    <div className="effect-ring delay-1" />
                    <div className="effect-ring delay-2" />
                </div>
            )}
        </div>
    );
};

export default EvolutionChoicePage;

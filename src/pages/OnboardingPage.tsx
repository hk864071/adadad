/**
 * Onboarding Page - Game-like Character Selection
 * Choose your tribe and companion to begin the adventure
 */
import { useState, useEffect } from 'react';
import './OnboardingPage.css';
import { tribes, characters, getCharactersByTribe, type TribeId, type Character } from '../lib/characterData';

interface OnboardingPageProps {
    onEnterWorld: (name: string, role: 'student' | 'teacher', characterId: string, tribeId: TribeId) => void;
}

const OnboardingPage: React.FC<OnboardingPageProps> = ({ onEnterWorld }) => {
    const [name, setName] = useState('');
    const [role, setRole] = useState<'student' | 'teacher'>('student');
    const [selectedTribe, setSelectedTribe] = useState<TribeId>('beamjoy');
    const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
    const [showVideo, setShowVideo] = useState(false);
    const [isEntering, setIsEntering] = useState(false);

    // Get characters for selected tribe
    const tribeCharacters = getCharactersByTribe(selectedTribe);
    const currentTribe = tribes.find(t => t.id === selectedTribe)!;

    // Auto-select first character when tribe changes
    useEffect(() => {
        const chars = getCharactersByTribe(selectedTribe);
        if (chars.length > 0) {
            setSelectedCharacter(chars[0]);
        }
    }, [selectedTribe]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim() && selectedCharacter) {
            setIsEntering(true);
            // Play entrance animation
            setTimeout(() => {
                onEnterWorld(name.trim(), role, selectedCharacter.id, selectedTribe);
            }, 1500);
        }
    };

    const handleCharacterClick = (char: Character) => {
        setSelectedCharacter(char);
        setShowVideo(false);
    };

    const toggleVideo = () => {
        setShowVideo(!showVideo);
    };

    return (
        <div
            className={`onboarding-page game-mode ${isEntering ? 'entering' : ''}`}
            style={{
                '--tribe-color': currentTribe.color,
                '--tribe-gradient': currentTribe.gradient
            } as React.CSSProperties}
        >
            {/* Animated Background */}
            <div
                className="game-background"
                style={{ backgroundImage: `url(${currentTribe.bgImage})` }}
            />
            <div className="bg-overlay" />

            {/* Floating particles with tribe color */}
            <div className="floating-particles">
                {[...Array(30)].map((_, i) => (
                    <div
                        key={i}
                        className="particle game-particle"
                        style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 5}s`,
                            animationDuration: `${3 + Math.random() * 4}s`,
                            background: currentTribe.color
                        }}
                    />
                ))}
            </div>

            {/* Main content */}
            <div className="onboarding-content animate-fadeInUp">
                {/* Game Logo */}
                <div className="game-logo-section">
                    <h1 className="game-logo">
                        <span className="logo-main">LISA</span>
                        <span className="logo-sub">Speak to Evolve</span>
                    </h1>
                    <p className="game-tagline">Choose Your Destiny. Master Your Voice.</p>
                </div>

                {/* Tribe Selection */}
                <div className="tribe-selection">
                    <h2 className="section-title">🏰 Select Your Tribe</h2>
                    <div className="tribe-tabs">
                        {tribes.map((tribe) => (
                            <button
                                key={tribe.id}
                                className={`tribe-tab ${selectedTribe === tribe.id ? 'active' : ''}`}
                                onClick={() => setSelectedTribe(tribe.id)}
                                style={{ '--tab-color': tribe.color } as React.CSSProperties}
                            >
                                <span className="tribe-icon">{tribe.icon}</span>
                                <span className="tribe-name">{tribe.name}</span>
                            </button>
                        ))}
                    </div>
                    <p className="tribe-description">{currentTribe.description}</p>
                </div>

                {/* Character Selection */}
                <div className="character-selection">
                    <h2 className="section-title">⚔️ Choose Your Champion</h2>
                    <div className="character-carousel">
                        {tribeCharacters.map((char) => (
                            <div
                                key={char.id}
                                className={`character-card ${selectedCharacter?.id === char.id ? 'selected' : ''}`}
                                onClick={() => handleCharacterClick(char)}
                                style={{ '--char-color': char.color } as React.CSSProperties}
                            >
                                <div className="character-image-wrapper">
                                    <img
                                        src={char.images.lv1}
                                        alt={char.name}
                                        className="character-image"
                                    />
                                    <div className="character-glow" />
                                    {selectedCharacter?.id === char.id && (
                                        <div className="selected-badge">✓</div>
                                    )}
                                </div>
                                <div className="character-name">{char.name}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Selected Character Preview */}
                {selectedCharacter && (
                    <div className="character-preview">
                        <div className="preview-media">
                            {showVideo ? (
                                <video
                                    src={selectedCharacter.animation}
                                    autoPlay
                                    loop
                                    muted
                                    className="preview-video"
                                />
                            ) : (
                                <div className="preview-images">
                                    <img src={selectedCharacter.images.lv1} alt="Level 1" className="preview-level lv1" />
                                    <img src={selectedCharacter.images.lv2} alt="Level 2" className="preview-level lv2" />
                                    <img src={selectedCharacter.images.lv3} alt="Level 3" className="preview-level lv3" />
                                </div>
                            )}
                            <button className="toggle-video-btn" onClick={toggleVideo}>
                                {showVideo ? '📷 Show Evolutions' : '🎬 Watch Animation'}
                            </button>
                        </div>
                        <div className="preview-info">
                            <h3 className="preview-name">{selectedCharacter.name}</h3>
                            <div className="preview-species">
                                <span className="species-badge">{selectedCharacter.speciesVi}</span>
                                <span className="age-badge">Age: {selectedCharacter.age}</span>
                            </div>
                            <p className="preview-personality">
                                <strong>Tính cách:</strong> {selectedCharacter.personalityVi}
                            </p>
                            <p className="preview-description">{selectedCharacter.descriptionVi}</p>
                            <div className="evolution-preview">
                                <span className="evo-label">Evolution Path:</span>
                                <div className="evo-levels">
                                    <span className="evo-level">Lv.1</span>
                                    <span className="evo-arrow">→</span>
                                    <span className="evo-level">Lv.2</span>
                                    <span className="evo-arrow">→</span>
                                    <span className="evo-level max">Lv.3 ⭐</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Entry Form */}
                <form onSubmit={handleSubmit} className="enter-form game-form">
                    <div className="role-selection">
                        <label className="input-label">🎭 Your Role</label>
                        <div className="role-options">
                            <button
                                type="button"
                                className={`role-btn ${role === 'student' ? 'active' : ''}`}
                                onClick={() => setRole('student')}
                            >
                                <span className="role-icon">🎮</span>
                                <span className="role-text">Player</span>
                            </button>
                            <button
                                type="button"
                                className={`role-btn ${role === 'teacher' ? 'active' : ''}`}
                                onClick={() => setRole('teacher')}
                            >
                                <span className="role-icon">👑</span>
                                <span className="role-text">Game Master</span>
                            </button>
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">✨ Your Hero Name</label>
                        <div className="input-wrapper game-input">
                            <input
                                type="text"
                                className="input name-input"
                                placeholder="Enter your legendary name..."
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                maxLength={20}
                            />
                            {name && <span className="check-icon">⚡</span>}
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary enter-btn game-enter-btn"
                        disabled={!name.trim() || !selectedCharacter}
                    >
                        <span className="btn-text">Begin Adventure</span>
                        <span className="btn-icon">🚀</span>
                    </button>
                </form>
            </div>

            {/* Entrance Animation Overlay */}
            {isEntering && (
                <div className="entrance-overlay">
                    <div className="entrance-content">
                        <img
                            src={selectedCharacter?.images.lv1}
                            alt="Selected Character"
                            className="entrance-character"
                        />
                        <div className="entrance-text">
                            <p className="entrance-name">{name}</p>
                            <p className="entrance-action">is entering the world of LISA...</p>
                        </div>
                        <div className="entrance-particles">
                            {[...Array(20)].map((_, i) => (
                                <div key={i} className="entrance-particle" style={{
                                    left: `${50 + (Math.random() - 0.5) * 100}%`,
                                    animationDelay: `${Math.random() * 0.5}s`
                                }} />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OnboardingPage;

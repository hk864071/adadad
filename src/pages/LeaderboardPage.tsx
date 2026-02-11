/**
 * Leaderboard Page - Game-like Version with Character Images
 */
import { useState, useEffect } from 'react';
import './LeaderboardPage.css';
import { characters, getCharacterImage } from '../lib/characterData';

interface LeaderboardPageProps {
    currentUserId?: string;
}

interface LeaderboardEntry {
    rank: number;
    id: string;
    name: string;
    level: number;
    stage: number;
    totalMinutes: number;
    streakDays: number;
    isCurrentUser?: boolean;
    characterId?: string;
}

const LeaderboardPage = ({ currentUserId }: LeaderboardPageProps) => {
    const [activeTab, setActiveTab] = useState<'weekly' | 'allTime' | 'streak'>('weekly');
    const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            setLoading(true);
            try {
                const { data } = await import('../lib/supabase').then(m => m.getLeaderboard(50));

                if (data) {
                    const formattedData: LeaderboardEntry[] = data.map((user: any, index: number) => ({
                        rank: index + 1,
                        id: user.id,
                        name: user.name,
                        level: user.level,
                        stage: user.stage,
                        totalMinutes: Math.floor(user.total_seconds / 60),
                        streakDays: user.streak_days || 0,
                        isCurrentUser: user.id === currentUserId,
                        characterId: user.character_id || characters[index % characters.length].id
                    }));
                    setLeaders(formattedData);
                }
            } catch (error) {
                console.error('Error fetching leaderboard:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
    }, [activeTab, currentUserId]);

    // Get character image based on stage
    const getStageCharacter = (stage: number, characterId?: string): string => {
        const level = Math.min(stage, 3) as 1 | 2 | 3;
        if (characterId) {
            return getCharacterImage(characterId, level);
        }
        // Default characters for each stage
        const defaultChars = ['flora', 'hollow', 'coralie', 'forge'];
        const charId = defaultChars[Math.min(stage - 1, 3)];
        return getCharacterImage(charId, level);
    };

    const getRankBadge = (rank: number): string => {
        switch (rank) {
            case 1: return '🥇';
            case 2: return '🥈';
            case 3: return '🥉';
            default: return `#${rank}`;
        }
    };

    const formatMinutes = (mins: number): string => {
        const hours = Math.floor(mins / 60);
        const minutes = mins % 60;
        return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
    };

    const tabs = [
        { id: 'weekly' as const, label: 'This Week', icon: '📅' },
        { id: 'allTime' as const, label: 'All Time', icon: '🏆' },
        { id: 'streak' as const, label: 'Top Streak', icon: '🔥' },
    ];

    // Sort based on active tab
    const displayedLeaders = [...leaders].sort((a, b) => {
        if (activeTab === 'streak') return b.streakDays - a.streakDays;
        return a.rank - b.rank;
    });

    const topThree = displayedLeaders.slice(0, 3);
    const rest = displayedLeaders.slice(3);

    return (
        <div className="leaderboard-page game-leaderboard">
            {loading && (
                <div className="loading-overlay" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', zIndex: 1000,
                    display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}>
                    <div className="spinner"></div>
                </div>
            )}

            {/* Header */}
            <div className="leaderboard-header">
                <div className="leaderboard-title">
                    <h1>🏆 Champions Arena</h1>
                    <p>Top speakers in the LISA universe</p>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="leaderboard-tabs">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        className={`leaderboard-tab ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        <span>{tab.icon}</span>
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* Empty State */}
            {!loading && leaders.length === 0 && (
                <div className="empty-state">
                    <p>No champions yet. Start speaking to claim your throne!</p>
                </div>
            )}

            {/* Top 3 Podium with Character Images */}
            {topThree.length > 0 && (
                <div className="podium-section">
                    <div className="podium">
                        {/* 2nd Place */}
                        {topThree[1] && (
                            <div className="podium-item second">
                                <div className="podium-rank">🥈</div>
                                <div className="podium-avatar-wrapper">
                                    <img
                                        src={getStageCharacter(topThree[1].stage, topThree[1].characterId)}
                                        alt={topThree[1].name}
                                        className="podium-character-img"
                                    />
                                    <div className="podium-glow silver"></div>
                                </div>
                                <div className="podium-name">{topThree[1].name}</div>
                                <div className="podium-stats">
                                    <span className="podium-level">Lv.{topThree[1].level}</span>
                                </div>
                                <div className="podium-time">{formatMinutes(topThree[1].totalMinutes)}</div>
                                <div className="podium-bar"></div>
                            </div>
                        )}

                        {/* 1st Place */}
                        {topThree[0] && (
                            <div className="podium-item first">
                                <div className="podium-crown">👑</div>
                                <div className="podium-rank">🥇</div>
                                <div className="podium-avatar-wrapper champion">
                                    <img
                                        src={getStageCharacter(topThree[0].stage, topThree[0].characterId)}
                                        alt={topThree[0].name}
                                        className="podium-character-img"
                                    />
                                    <div className="podium-glow gold"></div>
                                </div>
                                <div className="podium-name">{topThree[0].name}</div>
                                <div className="podium-stats">
                                    <span className="podium-level">Lv.{topThree[0].level}</span>
                                </div>
                                <div className="podium-time">{formatMinutes(topThree[0].totalMinutes)}</div>
                                <div className="podium-bar"></div>
                            </div>
                        )}

                        {/* 3rd Place */}
                        {topThree[2] && (
                            <div className="podium-item third">
                                <div className="podium-rank">🥉</div>
                                <div className="podium-avatar-wrapper">
                                    <img
                                        src={getStageCharacter(topThree[2].stage, topThree[2].characterId)}
                                        alt={topThree[2].name}
                                        className="podium-character-img"
                                    />
                                    <div className="podium-glow bronze"></div>
                                </div>
                                <div className="podium-name">{topThree[2].name}</div>
                                <div className="podium-stats">
                                    <span className="podium-level">Lv.{topThree[2].level}</span>
                                </div>
                                <div className="podium-time">{formatMinutes(topThree[2].totalMinutes)}</div>
                                <div className="podium-bar"></div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Full Rankings Table with Character Avatars */}
            {rest.length > 0 && (
                <div className="rankings-section">
                    <div className="rankings-header">
                        <h3>🗡️ Runners Up</h3>
                    </div>
                    <div className="rankings-table">
                        <div className="rankings-table-header">
                            <span>Rank</span>
                            <span>Champion</span>
                            <span>Level</span>
                            <span>Speaking Time</span>
                            <span>Streak</span>
                        </div>
                        {rest.map((entry) => (
                            <div
                                key={entry.id}
                                className={`rankings-row ${entry.isCurrentUser ? 'current-user' : ''}`}
                            >
                                <span className="rank-cell">
                                    {entry.rank <= 3 ? getRankBadge(entry.rank) : `#${entry.rank}`}
                                </span>
                                <span className="player-cell">
                                    <img
                                        src={getStageCharacter(entry.stage, entry.characterId)}
                                        alt={entry.name}
                                        className="player-avatar-img"
                                    />
                                    <span className="player-name">{entry.name}</span>
                                    {entry.isCurrentUser && <span className="you-badge">YOU</span>}
                                </span>
                                <span className="level-cell">Lv.{entry.level}</span>
                                <span className="time-cell">{formatMinutes(entry.totalMinutes)}</span>
                                <span className="streak-cell">🔥 {entry.streakDays}d</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default LeaderboardPage;

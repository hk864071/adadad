/**
 * Skills Page - Web Desktop Version
 * Shows user skills and achievements
 */
import './SkillsPage.css';

interface SkillsPageProps {
    userLevel?: number;
    totalMinutes?: number;
}

interface Skill {
    id: string;
    name: string;
    description: string;
    icon: string;
    level: number;
    maxLevel: number;
    progress: number;
    unlocked: boolean;
}

interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlocked: boolean;
    unlockedAt?: string;
}

const SkillsPage = ({ userLevel = 1, totalMinutes = 0 }: SkillsPageProps) => {
    // Real data integration: Currently no skills/achievements in DB
    // Returning empty states as requested to remove mock data
    const skills: Skill[] = [];
    const achievements: Achievement[] = [];

    const unlockedSkills = skills.filter(s => s.unlocked);
    const lockedSkills = skills.filter(s => !s.unlocked);
    const unlockedAchievements = achievements.filter(a => a.unlocked);
    const lockedAchievements = achievements.filter(a => !a.unlocked);

    return (
        <div className="skills-page">
            {/* Header */}
            <div className="skills-header">
                <div className="skills-title">
                    <h1>⚡ Skills & Achievements</h1>
                    <p>Track your progress and unlock new abilities</p>
                </div>
                <div className="skills-overview">
                    <div className="overview-stat">
                        <span className="stat-value">{userLevel}</span>
                        <span className="stat-label">Level</span>
                    </div>
                    <div className="overview-stat">
                        <span className="stat-value">{totalMinutes}</span>
                        <span className="stat-label">Minutes Spoken</span>
                    </div>
                    <div className="overview-stat">
                        <span className="stat-value">{unlockedAchievements.length}/{achievements.length}</span>
                        <span className="stat-label">Achievements</span>
                    </div>
                </div>
            </div>

            {/* Skills Section */}
            <section className="skills-section">
                <div className="section-header">
                    <h2>🎯 Skills</h2>
                    <p>Your speaking abilities</p>
                </div>

                {skills.length === 0 ? (
                    <div className="empty-state">
                        <p>No skills data available yet. Start speaking to unlock skills!</p>
                    </div>
                ) : (
                    <div className="skills-grid">
                        {unlockedSkills.map((skill) => (
                            <div key={skill.id} className="skill-card unlocked">
                                <div className="skill-icon">{skill.icon}</div>
                                <div className="skill-info">
                                    <h4>{skill.name}</h4>
                                    <p>{skill.description}</p>
                                    <div className="skill-level">
                                        <span>Level {skill.level}/{skill.maxLevel}</span>
                                        <div className="skill-progress">
                                            <div
                                                className="skill-progress-fill"
                                                style={{ width: `${skill.progress}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {lockedSkills.map((skill) => (
                            <div key={skill.id} className="skill-card locked">
                                <div className="skill-icon">🔒</div>
                                <div className="skill-info">
                                    <h4>{skill.name}</h4>
                                    <p>Reach Level 30 to unlock</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Achievements Section */}
            <section className="achievements-section">
                <div className="section-header">
                    <h2>🏆 Achievements</h2>
                    <p>{unlockedAchievements.length} of {achievements.length} unlocked</p>
                </div>

                {achievements.length === 0 ? (
                    <div className="empty-state">
                        <p>No achievements unlocked yet.</p>
                    </div>
                ) : (
                    <div className="achievements-grid">
                        {unlockedAchievements.map((achievement) => (
                            <div key={achievement.id} className="achievement-card unlocked">
                                <div className="achievement-icon">{achievement.icon}</div>
                                <div className="achievement-info">
                                    <h4>{achievement.name}</h4>
                                    <p>{achievement.description}</p>
                                    <span className="achievement-date">Unlocked {achievement.unlockedAt}</span>
                                </div>
                            </div>
                        ))}

                        {lockedAchievements.map((achievement) => (
                            <div key={achievement.id} className="achievement-card locked">
                                <div className="achievement-icon">🔒</div>
                                <div className="achievement-info">
                                    <h4>{achievement.name}</h4>
                                    <p>{achievement.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default SkillsPage;

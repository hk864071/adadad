import './ProgressBar.css';

interface ProgressBarProps {
    progress: number; // 0-100
    label?: string;
    showPercentage?: boolean;
    size?: 'small' | 'medium' | 'large';
    variant?: 'purple' | 'green' | 'gold';
}

const ProgressBar = ({
    progress,
    label,
    showPercentage = false,
    size = 'medium',
    variant = 'purple'
}: ProgressBarProps) => {
    const clampedProgress = Math.min(100, Math.max(0, progress));

    return (
        <div className={`progress-container ${size}`}>
            {label && (
                <div className="progress-header">
                    <span className="progress-label">{label}</span>
                    {showPercentage && (
                        <span className="progress-percentage">{Math.round(clampedProgress)}%</span>
                    )}
                </div>
            )}
            <div className="progress-track">
                <div
                    className={`progress-fill-bar ${variant}`}
                    style={{ width: `${clampedProgress}%` }}
                />
                <div className="progress-shimmer" />
            </div>
        </div>
    );
};

export default ProgressBar;

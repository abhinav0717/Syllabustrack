export default function ProgressBar({ label, percentage, variant = 'coverage' }) {
  const safePercent = Math.min(100, Math.max(0, percentage));

  return (
    <div className="progress-wrapper">
      <div className="progress-header">
        <span>{label}</span>
        <strong>{safePercent}%</strong>
      </div>
      <div className="css-progress-track">
        <div
          className={`css-progress-fill ${variant}`}
          style={{ width: `${safePercent}%` }}
        />
      </div>
    </div>
  );
}
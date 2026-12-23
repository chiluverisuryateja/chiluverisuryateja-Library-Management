export function StatCard({ label, value, hint, icon: Icon, tone = "primary" }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
      {Icon && (
        <div className={`stat-icon stat-icon-${tone}`}>
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}

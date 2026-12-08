type StatusData = {
  name: string;
  value: number;
};

const COLORS: Record<string, string> = {
  DELIVERED: "#047857",
  SHIPPED: "#065F46",
  PAID: "#C45A3B",
  IN_PREPARATION: "#E5A87B",
  PENDING_PAYMENT: "#D97706",
  FAILED: "#7A6353",
  CANCELLED: "#4B5563",
};

export function AdminStatusPieChart({ data }: { data: StatusData[] }) {
  const filteredData = data.filter((d) => d.value > 0);
  const total = filteredData.reduce((sum, d) => sum + d.value, 0);

  if (total === 0) {
    return <div className="h-64 flex items-center justify-center text-sm text-muted">No orders yet.</div>;
  }

  let currentAngle = 0;
  const circumference = 2 * Math.PI * 45; // r=45

  return (
    <div className="flex flex-col sm:flex-row items-center gap-8 w-full h-full min-h-[250px]">
      
      <div className="relative w-48 h-48 flex-shrink-0">
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
          {/* Background Track */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="transparent"
            stroke="#F0ECE4"
            strokeWidth="8"
          />
          
          {/* Data Rings */}
          {filteredData.map((entry, index) => {
            const percentage = entry.value / total;
            const strokeLength = percentage === 1 ? circumference - 2 : percentage * circumference;
            const strokeGap = circumference - strokeLength;
            const strokeOffset = -currentAngle * circumference;
            currentAngle += percentage;
            
            return (
              <circle
                key={index}
                cx="50"
                cy="50"
                r="45"
                fill="transparent"
                stroke={COLORS[entry.name] || "#E5E5E5"}
                strokeWidth="8"
                strokeDasharray={`${strokeLength} ${strokeGap}`}
                strokeDashoffset={strokeOffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            );
          })}
        </svg>
        
        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-display text-espresso">{total}</span>
          <span className="text-[10px] uppercase tracking-[0.15em] text-muted mt-1">Total</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex-1 w-full space-y-4">
        {filteredData.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[entry.name] || "#E5E5E5" }} />
              <span className="text-muted uppercase tracking-[0.1em] text-[11px] leading-tight">
                {entry.name.replace(/_/g, " ")}
              </span>
            </div>
            <span className="text-espresso tabular-nums font-medium text-base">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
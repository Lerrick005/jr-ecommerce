export function AdminDashboardCharts({ data }: { data: { date: string; revenue: number; movingAverage: number }[] }) {
  const hasData = data.some(d => d.revenue > 0);
  const maxVal = Math.max(...data.map(d => Math.max(d.revenue, d.movingAverage)), 1000);

  const chartHeight = 200;
  const chartWidth = 500;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * chartWidth;
    const y = chartHeight - (d.movingAverage / maxVal) * chartHeight;
    return `${x},${y}`;
  }).join(" L ");

  if (!hasData) {
    return (
      <div className="w-full h-[250px] flex flex-col items-center justify-center border border-dashed border-line bg-ivory/50">
        <p className="font-display text-xl text-espresso">Awaiting first sale</p>
        <p className="text-xs text-muted mt-2">Revenue and trend data will appear here once you receive a paid order.</p>
      </div>
    );
  }

  return (
    <div className="w-full relative pt-8">
      <div className="relative h-[220px] w-full flex items-end justify-between gap-2 sm:gap-6 pb-6 border-b border-line">
        
        <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible" preserveAspectRatio="none" viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
          <path d={`M ${points}`} fill="none" stroke="#2B1A10" strokeWidth="2" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        </svg>

        {data.map((d, i) => {
          const heightPercent = d.revenue === 0 ? 0 : Math.max((d.revenue / maxVal) * 100, 2);
          return (
            <div key={i} className="group relative flex-1 flex justify-center items-end h-full z-10">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-14 bg-espresso text-ivory text-[10px] p-2 whitespace-nowrap z-20 pointer-events-none shadow-lg">
                <p className="text-gold font-medium mb-1">KSh {d.revenue.toLocaleString()}</p>
                <p className="text-ivory/70">MA: KSh {Math.round(d.movingAverage).toLocaleString()}</p>
              </div>
              <div className="w-full max-w-[40px] bg-[#C45A3B]/80 transition-all duration-500 ease-out group-hover:bg-[#C45A3B]" style={{ height: `${heightPercent}%` }} />
            </div>
          );
        })}
      </div>
      
      <div className="flex justify-between pt-4">
        {data.map((d, i) => (
          <div key={i} className="flex-1 text-center text-[10px] uppercase tracking-[0.1em] text-muted">
            {d.date}
          </div>
        ))}
      </div>
    </div>
  );
}
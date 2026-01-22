import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface SentimentData {
  positive: number;
  negative: number;
  neutral: number;
}

interface SentimentPieChartProps {
  data: SentimentData;
}

export function SentimentPieChart({ data }: SentimentPieChartProps) {
  const chartData = [
    { name: "Positive", value: data.positive, color: "hsl(145, 65%, 42%)" },
    { name: "Negative", value: data.negative, color: "hsl(0, 75%, 55%)" },
    { name: "Neutral", value: data.neutral, color: "hsl(215, 15%, 50%)" },
  ];

  const total = data.positive + data.negative + data.neutral;

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { name: string; value: number }[] }) => {
    if (active && payload && payload.length) {
      const percentage = ((payload[0].value / total) * 100).toFixed(1);
      return (
        <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg">
          <p className="text-sm font-medium text-foreground">{payload[0].name}</p>
          <p className="text-xs text-muted-foreground">
            {payload[0].value} responses ({percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  const renderLegend = () => {
    return (
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {chartData.map((entry) => (
          <div key={entry.name} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm text-muted-foreground">
              {entry.name}: {((entry.value / total) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="card-dashboard animate-slide-up">
      <h3 className="text-lg font-semibold font-display text-foreground mb-4">
        Sentiment Distribution
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={3}
              dataKey="value"
              animationBegin={0}
              animationDuration={800}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {renderLegend()}
      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-center text-sm text-muted-foreground">
          Total Responses: <span className="font-semibold text-foreground">{total}</span>
        </p>
      </div>
    </div>
  );
}

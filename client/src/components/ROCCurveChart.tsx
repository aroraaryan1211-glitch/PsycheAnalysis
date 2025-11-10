import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ComparisonChartProps {
  data: Array<{ 
    questionNumber: number; 
    idealAnswer: number; 
    userAnswer: number;
    questionText?: string;
  }>;
}

export default function ROCCurveChart({ data }: ComparisonChartProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Response Comparison</h3>
        <div className="text-sm text-muted-foreground">
          Ideal vs Your Responses
        </div>
      </div>
      <div className="rounded-lg border bg-card p-4">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="questionNumber" 
              label={{ value: 'Question Number', position: 'insideBottom', offset: -5 }}
              className="text-xs"
            />
            <YAxis 
              domain={[0, 1]}
              ticks={[0, 0.25, 0.5, 0.75, 1]}
              label={{ value: 'Response Value', angle: -90, position: 'insideLeft' }}
              className="text-xs"
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px'
              }}
              formatter={(value: number, name: string) => {
                if (name === "Ideal Answer") {
                  return [value === 1 ? "Yes" : "No", name];
                } else {
                  return [(value * 100).toFixed(0) + "%", name];
                }
              }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="idealAnswer" 
              stroke="hsl(var(--secondary))" 
              strokeWidth={3}
              dot={{ r: 4 }}
              name="Ideal Answer"
            />
            <Line 
              type="monotone" 
              dataKey="userAnswer" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              dot={{ r: 3 }}
              name="Your Response"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

interface ROCCurveChartProps {
  data: Array<{ fpr: number; tpr: number; threshold: number }>;
  auc?: number;
}

export default function ROCCurveChart({ data, auc }: ROCCurveChartProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">ROC Curve Analysis</h3>
        {auc !== undefined && (
          <div className="text-sm">
            <span className="text-muted-foreground">AUC:</span>{' '}
            <span className="font-semibold text-primary" data-testid="text-auc-value">{auc.toFixed(3)}</span>
          </div>
        )}
      </div>
      <div className="rounded-lg border bg-card p-4">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="fpr" 
              label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -5 }}
              className="text-xs"
            />
            <YAxis 
              label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft' }}
              className="text-xs"
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px'
              }}
            />
            <Legend />
            <ReferenceLine 
              segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} 
              stroke="hsl(var(--muted-foreground))" 
              strokeDasharray="5 5"
              label="Random"
            />
            <Line 
              type="monotone" 
              dataKey="tpr" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              dot={false}
              name="ROC Curve"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

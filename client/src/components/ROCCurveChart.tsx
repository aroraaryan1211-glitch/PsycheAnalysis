import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ROCPoint } from '@/lib/rocCalculations';

interface ROCCurveChartProps {
  rocPoints: ROCPoint[];
  auc: number;
}

export default function ROCCurveChart({ rocPoints, auc }: ROCCurveChartProps) {
  // Transform ROC points for recharts
  const chartData = rocPoints.map(point => ({
    fpr: Number(point.fpr.toFixed(4)),
    tpr: Number(point.tpr.toFixed(4)),
    diagonal: Number(point.fpr.toFixed(4)), // Diagonal line: TPR = FPR
  }));

  return (
    <div className="w-full space-y-4" data-testid="roc-curve-chart">
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold font-['Hind']">
          ROC Curve – Yes/No Decision Alignment
        </h3>
        <p className="text-sm text-muted-foreground">
          Area Under Curve (AUC): <span className="font-bold text-primary">{auc.toFixed(3)}</span>
        </p>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
          >
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            
            <XAxis
              dataKey="fpr"
              type="number"
              domain={[0, 1]}
              ticks={[0, 0.2, 0.4, 0.6, 0.8, 1.0]}
              label={{
                value: 'False Positive Rate',
                position: 'bottom',
                offset: 40,
                style: { fontFamily: 'Poppins', fontSize: 14, fontWeight: 600 }
              }}
              tickFormatter={(value) => value.toFixed(1)}
            />
            
            <YAxis
              dataKey="tpr"
              type="number"
              domain={[0, 1]}
              ticks={[0, 0.2, 0.4, 0.6, 0.8, 1.0]}
              label={{
                value: 'True Positive Rate',
                angle: -90,
                position: 'left',
                offset: 0,
                style: { fontFamily: 'Poppins', fontSize: 14, fontWeight: 600 }
              }}
              tickFormatter={(value) => value.toFixed(1)}
            />
            
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length > 0) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-card border border-border rounded-md p-3 shadow-lg">
                      <p className="text-sm font-semibold mb-1">ROC Point</p>
                      <p className="text-xs">FPR: {data.fpr.toFixed(3)}</p>
                      <p className="text-xs">TPR: {data.tpr.toFixed(3)}</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            
            <Legend
              verticalAlign="top"
              height={36}
              wrapperStyle={{ fontFamily: 'Poppins' }}
            />
            
            {/* Diagonal reference line (random classifier) */}
            <Line
              type="linear"
              dataKey="diagonal"
              stroke="hsl(var(--muted-foreground))"
              strokeWidth={1}
              strokeDasharray="5 5"
              dot={false}
              name="Random Classifier"
              isAnimationActive={false}
            />
            
            {/* ROC Curve */}
            <Line
              type="linear"
              dataKey="tpr"
              stroke="hsl(var(--primary))"
              strokeWidth={3}
              dot={{ fill: 'hsl(var(--primary))', r: 3 }}
              name="ROC Curve"
              isAnimationActive={true}
              animationDuration={1000}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="text-xs text-center text-muted-foreground space-y-1">
        <p>
          <span className="font-semibold">Perfect classifier:</span> AUC = 1.0 (curve hugs top-left corner)
        </p>
        <p>
          <span className="font-semibold">Random classifier:</span> AUC = 0.5 (diagonal line)
        </p>
      </div>
    </div>
  );
}

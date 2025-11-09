import ROCCurveChart from '../ROCCurveChart';

export default function ROCCurveChartExample() {
  const mockData = Array.from({ length: 20 }, (_, i) => ({
    fpr: i / 19,
    tpr: Math.min(1, (i / 19) * 1.2 + Math.random() * 0.1),
    threshold: 1 - i / 19,
  }));
  
  return (
    <div className="p-8 max-w-2xl">
      <ROCCurveChart data={mockData} auc={0.847} />
    </div>
  );
}

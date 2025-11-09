import ProgressIndicator from '../ProgressIndicator';

export default function ProgressIndicatorExample() {
  return (
    <div className="p-8 max-w-md">
      <ProgressIndicator current={3} total={10} label="Test Progress" />
    </div>
  );
}

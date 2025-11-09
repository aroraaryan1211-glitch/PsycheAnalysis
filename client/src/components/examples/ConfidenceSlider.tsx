import ConfidenceSlider from '../ConfidenceSlider';
import { useState } from 'react';

export default function ConfidenceSliderExample() {
  const [confidence, setConfidence] = useState(75);
  
  return (
    <div className="p-8 max-w-md">
      <ConfidenceSlider value={confidence} onChange={setConfidence} />
    </div>
  );
}

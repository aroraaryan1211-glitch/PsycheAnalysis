import MemoryCard from '../MemoryCard';
import { useState } from 'react';

export default function MemoryCardExample() {
  const [isFlipped, setIsFlipped] = useState(false);
  
  return (
    <div className="p-8 max-w-xs">
      <MemoryCard
        id="1"
        content="A"
        isFlipped={isFlipped}
        isMatched={false}
        onClick={() => setIsFlipped(!isFlipped)}
      />
    </div>
  );
}

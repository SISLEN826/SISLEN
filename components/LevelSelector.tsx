import React from 'react';
import { DifficultyLevel } from '../types';
import { BarChart3 } from 'lucide-react';

interface LevelSelectorProps {
  selectedLevel: DifficultyLevel;
  onSelect: (level: DifficultyLevel) => void;
}

const LevelSelector: React.FC<LevelSelectorProps> = ({ selectedLevel, onSelect }) => {
  return (
    <div className="flex flex-wrap gap-3 justify-center my-8">
        <div className="w-full text-center mb-2 text-secondary text-sm uppercase tracking-wider font-semibold opacity-60">
            Select Difficulty
        </div>
      {Object.values(DifficultyLevel).map((level) => {
        const isSelected = selectedLevel === level;
        return (
            <button
            key={level}
            onClick={() => onSelect(level)}
            className={`px-6 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 border ${
                isSelected
                ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-105'
                : 'bg-transparent text-gray-500 border-border hover:border-gray-400 hover:text-gray-300 hover:bg-white/5'
            }`}
            >
            {level.split(' ')[0]}
            </button>
        );
      })}
    </div>
  );
};

export default LevelSelector;
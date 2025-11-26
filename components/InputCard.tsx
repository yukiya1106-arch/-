import React from 'react';
import { LucideIcon, Trash2 } from 'lucide-react';

interface InputCardProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  onLabelChange?: (val: string) => void;
  onDelete?: () => void;
  unit: string;
  icon: LucideIcon;
  step?: number;
  description?: string;
  highlight?: boolean;
  isCustom?: boolean;
}

export const InputCard: React.FC<InputCardProps> = ({ 
  label, 
  value, 
  onChange, 
  onLabelChange,
  onDelete,
  unit, 
  icon: Icon,
  step = 1000,
  description,
  highlight = false,
  isCustom = false
}) => {
  return (
    <div className={`p-4 rounded-xl border transition-all duration-200 relative group ${highlight ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-white border-slate-200'}`}>
      
      {isCustom && onDelete && (
        <button 
          onClick={onDelete}
          className="absolute top-2 right-2 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-0 group-hover:opacity-100"
          title="削除"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}

      <div className="flex items-center gap-2 mb-2 pr-6">
        <Icon className={`w-5 h-5 flex-shrink-0 ${highlight ? 'text-blue-600' : 'text-slate-500'}`} />
        
        {isCustom && onLabelChange ? (
           <input 
             type="text"
             value={label}
             onChange={(e) => onLabelChange(e.target.value)}
             className="text-sm font-semibold text-slate-700 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none w-full"
             placeholder="項目名"
           />
        ) : (
          <label className="text-sm font-semibold text-slate-700 truncate">{label}</label>
        )}
      </div>

      <div className="flex items-end gap-2">
        <input
          type="number"
          value={value === 0 ? '' : value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full text-right p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-lg font-mono"
          placeholder="0"
          step={step}
        />
        <span className="text-sm text-slate-500 mb-2 font-medium w-12 text-right flex-shrink-0">{unit}</span>
      </div>
      {description && <p className="text-xs text-slate-400 mt-1 truncate">{description}</p>}
    </div>
  );
};
import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, X } from 'lucide-react';

export default function MultiSelectDropdown({ options, selectedValues, onChange, placeholder, icon: Icon, colorClass }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOption = (val) => {
    if (selectedValues.includes(val)) {
      onChange(selectedValues.filter(v => v !== val));
    } else {
      onChange([...selectedValues, val]);
    }
  };

  const clearAll = (e) => {
    e.stopPropagation();
    onChange([]);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-1.5 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800 text-xs cursor-pointer min-w-[200px]"
      >
        {Icon && <Icon className={`w-3.5 h-3.5 ${colorClass}`} />}
        <span className="text-slate-400 flex-1 truncate">
          {selectedValues.length === 0 
            ? placeholder 
            : `${selectedValues.length} selecionado(s)`}
        </span>
        
        {selectedValues.length > 0 && (
          <X 
            className="w-3.5 h-3.5 text-slate-500 hover:text-rose-400 mr-1" 
            onClick={clearAll} 
          />
        )}
        <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-64 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
          <div className="p-2 flex flex-col space-y-1">
            {options.map(opt => {
              const isSelected = selectedValues.includes(opt.value);
              return (
                <div 
                  key={opt.value}
                  onClick={() => toggleOption(opt.value)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg cursor-pointer text-xs font-medium transition-colors ${
                    isSelected ? 'bg-indigo-600/20 text-indigo-300' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                    isSelected ? 'bg-indigo-600 border-indigo-500' : 'border-slate-600'
                  }`}>
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span className="truncate">{opt.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

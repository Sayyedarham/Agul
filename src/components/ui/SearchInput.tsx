import React from 'react';
import { Search, X } from 'lucide-react';

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Search...',
  className = 'w-full sm:w-72',
}) => (
  <label className={`relative flex items-center ${className}`}>
    <Search className="absolute left-3 h-4 w-4 text-[#64748B] pointer-events-none" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-[8px] border border-[#E5EAF0] bg-[#F5F7FA] py-1.5 pl-9 pr-8 text-xs text-[#172033] placeholder:text-[#64748B] focus:border-[#0D9488] focus:bg-white focus:outline-none"
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label="Clear search"
        className="absolute right-2.5 text-[#64748B] hover:text-[#172033] cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    )}
  </label>
);

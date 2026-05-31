'use client';

import { cn } from '@/lib/utils';

interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  required = false,
  className,
}: SelectFieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="max-h-48 overflow-y-auto border rounded-lg">
        {options.length === 0 ? (
          <p className="p-3 text-sm text-gray-400 text-center">No options available</p>
        ) : (
          <div className="divide-y">
            {!required && (
              <button
                type="button"
                onClick={() => onChange('')}
                className={cn(
                  'w-full text-left px-3 py-2.5 text-sm transition-colors hover:bg-gray-50',
                  value === '' && 'bg-gray-100 font-medium'
                )}
              >
                <span className="text-gray-400">{placeholder}</span>
              </button>
            )}
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => onChange(option.value)}
                className={cn(
                  'w-full text-left px-3 py-2.5 text-sm transition-colors hover:bg-gray-50',
                  value === option.value && 'bg-black text-white hover:bg-gray-800'
                )}
              >
                <span className="font-medium">{option.label}</span>
                {option.description && (
                  <span className={cn(
                    'block text-xs mt-0.5',
                    value === option.value ? 'text-gray-300' : 'text-gray-400'
                  )}>
                    {option.description}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
      {required && !value && (
        <input type="text" required value="" className="sr-only" tabIndex={-1} onChange={() => {}} />
      )}
    </div>
  );
}

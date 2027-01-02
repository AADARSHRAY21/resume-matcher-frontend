import { useId } from 'react';

export default function Input({ label, error, className = '', ...props }) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-text-muted">{label}</label>
      )}
      <input
        id={id}
        className={`px-3.5 py-2.5 rounded-md bg-panel border ${
          error ? 'border-gap' : 'border-line hover:border-text-muted'
        } text-text placeholder:text-text-muted focus:outline-none focus:border-signal focus:ring-2 focus:ring-signal/25 transition-[border-color,box-shadow] duration-200 ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-gap">{error}</span>}
    </div>
  );
}
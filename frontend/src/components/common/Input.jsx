import { forwardRef } from 'react';
import clsx from 'clsx';

const Input = forwardRef(function Input({ label, error, className, ...rest }, ref) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-gray-300">{label}</span>}
      <input
        ref={ref}
        className={clsx(
          'w-full rounded-xl border bg-surface-2 px-3.5 py-2.5 text-sm text-gray-100 outline-none transition-colors',
          'placeholder:text-gray-500 focus:border-accent focus:ring-2 focus:ring-accent/20',
          error ? 'border-red-500/60' : 'border-border',
          className
        )}
        {...rest}
      />
      {error && <span className="mt-1 block text-xs text-red-400">{error}</span>}
    </label>
  );
});

export default Input;

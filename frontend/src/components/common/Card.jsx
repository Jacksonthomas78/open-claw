import clsx from 'clsx';

export default function Card({ className, children, ...rest }) {
  return (
    <div
      className={clsx(
        'rounded-2xl border border-border bg-surface/80 backdrop-blur-sm shadow-[0_1px_0_0_rgba(255,255,255,0.03)_inset]',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

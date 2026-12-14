// Button component - unified UI component
import clsx from 'clsx';

export function Button({ variant = 'primary', size = 'md', className, children, ...props }) {
  const variants = {
    primary: 'bg-color-primary-500 text-white hover:bg-color-primary-600',
    secondary: 'bg-color-surface text-color-text border border-color-border hover:bg-color-background',
    ghost: 'text-color-primary hover:bg-color-primary-50',
    danger: 'bg-color-danger-500 text-white hover:bg-color-danger-600',
    success: 'bg-color-success-500 text-white hover:bg-color-success-600',
    warning: 'bg-color-warning-500 text-white hover:bg-color-warning-600',
  };

  const sizes = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4',
    lg: 'h-12 px-6 text-lg',
  };

  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center rounded-md font-medium transition-colors',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
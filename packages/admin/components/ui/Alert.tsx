import { HTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/utils';
import { Check, AlertTriangle, X, Info } from 'lucide-react';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'success' | 'warning' | 'error' | 'info';
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = 'info', children, ...props }, ref) => {
    const Icon = {
      success: Check,
      warning: AlertTriangle,
      error: X,
      info: Info
    }[variant];

    return (
      <div
        ref={ref}
        className={cn(
          'alert',
          `alert-${variant}`,
          className
        )}
        {...props}
      >
        <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div className="flex-1">{children}</div>
      </div>
    );
  }
);

Alert.displayName = 'Alert';

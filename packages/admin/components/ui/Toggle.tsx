import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/utils';

export interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {}

export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  ({ className, ...props }, ref) => {
    return (
      <label className={cn('toggle', className)}>
        <input
          type="checkbox"
          ref={ref}
          {...props}
        />
        <span className="toggle-slider" />
      </label>
    );
  }
);

Toggle.displayName = 'Toggle';

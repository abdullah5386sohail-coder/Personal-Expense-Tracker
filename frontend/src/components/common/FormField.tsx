import { useId, type ReactNode } from 'react';

interface ControlProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

interface FormFieldProps {
  label: string;
  error?: string;
  /** Put the label to the left of the control when there is room. */
  inline?: boolean;
  children: (props: ControlProps) => ReactNode;
}

/** Label, control and validation message, linked for screen readers. */
export function FormField({ label, error, inline, children }: FormFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={inline ? 'sm:grid sm:grid-cols-[7rem_1fr] sm:items-center' : undefined}>
      <label htmlFor={id} className={`block text-sm ${inline ? 'max-sm:mb-1.5' : 'mb-1.5'}`}>
        {label}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? errorId : undefined })}
      {error && (
        <p id={errorId} className={`mt-1.5 text-sm text-expense ${inline ? 'sm:col-start-2' : ''}`}>
          {error}
        </p>
      )}
    </div>
  );
}

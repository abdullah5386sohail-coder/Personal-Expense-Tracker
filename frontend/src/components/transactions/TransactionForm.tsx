import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { errorMessage } from '../../services/api';
import { CATEGORIES, TRANSACTION_TYPES, type Transaction, type TransactionInput } from '../../types';
import { today } from '../../utils/format';
import { transactionSchema } from '../../utils/validation';
import { ErrorMessage } from '../common/ErrorMessage';
import { FormField } from '../common/FormField';
import { Modal } from '../common/Modal';

/** What the inputs hold: text, and '' while nothing is selected. */
type FormValues = Record<keyof TransactionInput, string>;

interface TransactionFormProps {
  /** The transaction to edit; omit to add a new one. */
  transaction?: Transaction;
  onSave: (values: TransactionInput) => Promise<void>;
  onClose: () => void;
}

export function TransactionForm({ transaction, onSave, onClose }: TransactionFormProps) {
  const typeErrorId = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues, unknown, TransactionInput>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      title: transaction?.title ?? '',
      amount: transaction ? String(transaction.amount) : '',
      category: transaction?.category ?? '',
      date: transaction?.date ?? today(),
      type: transaction?.type ?? '',
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSave(values);
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });

  return (
    <Modal title={transaction ? 'Edit transaction' : 'Add transaction'} busy={isSubmitting} onClose={onClose}>
      <form noValidate onSubmit={submit} className="space-y-4">
        <fieldset aria-describedby={errors.type ? typeErrorId : undefined}>
          <legend className="mb-1.5 text-sm font-medium">Type</legend>
          <div className="grid grid-cols-2 gap-2">
            {TRANSACTION_TYPES.map((type) => (
              <label
                key={type}
                className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 has-checked:border-navy-900 has-checked:bg-sky-100 ${
                  errors.type ? 'border-expense' : 'border-slate-400'
                }`}
              >
                <input type="radio" value={type} className="accent-navy-900" {...register('type')} />
                {type}
              </label>
            ))}
          </div>
          {errors.type && (
            <p id={typeErrorId} className="mt-1.5 text-sm text-expense">
              {errors.type.message}
            </p>
          )}
        </fieldset>

        <FormField label="Title" error={errors.title?.message}>
          {(props) => <input {...props} type="text" autoComplete="off" className="field" {...register('title')} />}
        </FormField>

        <FormField label="Amount (Rs.)" error={errors.amount?.message}>
          {(props) => (
            <input {...props} type="text" inputMode="decimal" autoComplete="off" className="field" {...register('amount')} />
          )}
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Category" error={errors.category?.message}>
            {(props) => (
              <select {...props} className="field" {...register('category')}>
                <option value="" disabled>
                  Select a category
                </option>
                {CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            )}
          </FormField>
          <FormField label="Date" error={errors.date?.message}>
            {(props) => <input {...props} type="date" className="field" {...register('date')} />}
          </FormField>
        </div>

        {errors.root?.message && <ErrorMessage message={errors.root.message} />}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" disabled={isSubmitting} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : transaction ? 'Save changes' : 'Add transaction'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

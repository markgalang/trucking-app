import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { InputField, SelectField, TextareaField } from '@/components/ui/Fields';
import { Modal } from '@/components/ui/Modal';
import type { Contract, Expense, ExpenseCategory, Truck, ValidationErrors } from '@/types';
import { fromInputDate, toInputDate } from '@/utils/formatters';
import { validateDate, validatePositiveNumber } from '@/utils/validation';

interface ExpenseFormModalProps {
  isOpen: boolean;
  expense?: Expense;
  trucks: Truck[];
  contracts: Contract[];
  onClose: () => void;
  onSubmit: (expense: Expense) => void;
}

type ExpenseFormFields = 'date' | 'category' | 'description' | 'amount' | 'vendor';

function getInitialState(expense?: Expense) {
  return {
    date: toInputDate(expense?.date),
    truckId: expense?.truckId ?? '',
    contractId: expense?.contractId ?? '',
    category: expense?.category ?? ('repairs' as ExpenseCategory),
    description: expense?.description ?? '',
    amount: expense ? String(expense.amount) : '',
    vendor: expense?.vendor ?? '',
    notes: expense?.notes ?? '',
  };
}

export function ExpenseFormModal({
  isOpen,
  expense,
  trucks,
  contracts,
  onClose,
  onSubmit,
}: ExpenseFormModalProps) {
  const [form, setForm] = useState(getInitialState(expense));
  const [errors, setErrors] = useState<ValidationErrors<ExpenseFormFields>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(getInitialState(expense));
      setErrors({});
    }
  }, [expense, isOpen]);

  const handleSubmit = () => {
    const nextErrors: ValidationErrors<ExpenseFormFields> = {
      date: validateDate(form.date, 'Date'),
      category: form.category ? '' : 'Category is required.',
      description: form.description.trim() ? '' : 'Description is required.',
      amount: validatePositiveNumber(form.amount, 'Amount'),
      vendor: form.vendor.trim() ? '' : 'Vendor is required.',
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    const timestamp = new Date().toISOString();
    onSubmit({
      id: expense?.id ?? crypto.randomUUID(),
      date: fromInputDate(form.date),
      truckId: form.truckId || undefined,
      contractId: form.contractId || undefined,
      category: form.category,
      description: form.description.trim(),
      amount: Number(form.amount),
      vendor: form.vendor.trim(),
      notes: form.notes.trim(),
      createdAt: expense?.createdAt ?? timestamp,
      updatedAt: timestamp,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      title={expense ? 'Edit expense' : 'Add expense'}
      description="Capture maintenance, operating costs, tolls, and related spend."
      onClose={onClose}
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>{expense ? 'Save changes' : 'Create expense'}</Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <InputField
          label="Date"
          type="date"
          value={form.date}
          error={errors.date}
          onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
        />
        <SelectField
          label="Category"
          value={form.category}
          error={errors.category}
          onChange={(event) => setForm((current) => ({ ...current, category: event.target.value as ExpenseCategory }))}
        >
          <option value="repairs">Repairs</option>
          <option value="tires">Tires</option>
          <option value="oil">Oil</option>
          <option value="insurance">Insurance</option>
          <option value="tolls">Tolls</option>
          <option value="permits">Permits</option>
          <option value="cleaning">Cleaning</option>
          <option value="miscellaneous">Miscellaneous</option>
        </SelectField>
        <InputField
          label="Description"
          value={form.description}
          error={errors.description}
          placeholder="Turbo actuator replacement"
          onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
        />
        <InputField
          label="Amount"
          value={form.amount}
          error={errors.amount}
          inputMode="decimal"
          placeholder="4200"
          onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
        />
        <SelectField
          label="Truck"
          value={form.truckId}
          onChange={(event) => setForm((current) => ({ ...current, truckId: event.target.value }))}
        >
          <option value="">No truck link</option>
          {trucks
            .filter((truck) => !truck.archived)
            .map((truck) => (
              <option key={truck.id} value={truck.id}>
                {truck.plate} · {truck.make} {truck.model}
              </option>
            ))}
        </SelectField>
        <SelectField
          label="Contract"
          value={form.contractId}
          onChange={(event) => setForm((current) => ({ ...current, contractId: event.target.value }))}
        >
          <option value="">No contract link</option>
          {contracts
            .filter((contract) => !contract.archived)
            .map((contract) => (
              <option key={contract.id} value={contract.id}>
                {contract.loadNumber} · {contract.customer}
              </option>
            ))}
        </SelectField>
        <div className="md:col-span-2">
          <InputField
            label="Vendor"
            value={form.vendor}
            error={errors.vendor}
            placeholder="SteelLine Service"
            onChange={(event) => setForm((current) => ({ ...current, vendor: event.target.value }))}
          />
        </div>
        <div className="md:col-span-2">
          <TextareaField
            label="Notes"
            value={form.notes}
            placeholder="Additional vendor notes, approval details, work order reference..."
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
          />
        </div>
      </div>
    </Modal>
  );
}

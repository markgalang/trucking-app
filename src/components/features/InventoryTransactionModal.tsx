import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { InputField, SelectField, TextareaField } from '@/components/ui/Fields';
import { Modal } from '@/components/ui/Modal';
import type { InventoryTransaction, InventoryTransactionType, Part, ValidationErrors } from '@/types';
import { fromInputDate, toInputDate } from '@/utils/formatters';
import { validateDate, validatePositiveNumber } from '@/utils/validation';

interface InventoryTransactionModalProps {
  isOpen: boolean;
  part?: Part;
  parts: Part[];
  onClose: () => void;
  onSubmit: (transaction: InventoryTransaction) => void;
}

type InventoryFormFields = 'partId' | 'quantity' | 'date' | 'reference';

function getInitialState(part?: Part) {
  return {
    partId: part?.id ?? '',
    type: 'purchase' as InventoryTransactionType,
    quantity: '',
    date: toInputDate(new Date().toISOString()),
    reference: '',
    notes: '',
    unitCost: part ? String(part.unitCost) : '',
  };
}

export function InventoryTransactionModal({
  isOpen,
  part,
  parts,
  onClose,
  onSubmit,
}: InventoryTransactionModalProps) {
  const [form, setForm] = useState(getInitialState(part));
  const [errors, setErrors] = useState<ValidationErrors<InventoryFormFields>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(getInitialState(part));
      setErrors({});
    }
  }, [isOpen, part]);

  const handleSubmit = () => {
    const nextErrors: ValidationErrors<InventoryFormFields> = {
      partId: form.partId ? '' : 'Part is required.',
      quantity: validatePositiveNumber(form.quantity, 'Quantity'),
      date: validateDate(form.date, 'Date'),
      reference: form.reference.trim() ? '' : 'Reference is required.',
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    const timestamp = new Date().toISOString();
    onSubmit({
      id: crypto.randomUUID(),
      partId: form.partId,
      type: form.type,
      quantity: Number(form.quantity),
      date: fromInputDate(form.date),
      reference: form.reference.trim(),
      notes: form.notes.trim(),
      unitCost: form.unitCost ? Number(form.unitCost) : undefined,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      title={part ? `Log ${part.name}` : 'Record inventory transaction'}
      description="Track purchases and usage without leaving the inventory workspace."
      onClose={onClose}
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Save transaction</Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          label="Part"
          value={form.partId}
          error={errors.partId}
          onChange={(event) => setForm((current) => ({ ...current, partId: event.target.value }))}
        >
          <option value="">Select part</option>
          {parts
            .filter((entry) => !entry.archived)
            .map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name} · {entry.sku}
              </option>
            ))}
        </SelectField>
        <SelectField
          label="Transaction type"
          value={form.type}
          onChange={(event) =>
            setForm((current) => ({ ...current, type: event.target.value as InventoryTransactionType }))
          }
        >
          <option value="purchase">Purchase</option>
          <option value="usage">Usage</option>
        </SelectField>
        <InputField
          label="Quantity"
          value={form.quantity}
          error={errors.quantity}
          inputMode="numeric"
          onChange={(event) => setForm((current) => ({ ...current, quantity: event.target.value }))}
        />
        <InputField
          label="Date"
          type="date"
          value={form.date}
          error={errors.date}
          onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
        />
        <InputField
          label="Reference"
          value={form.reference}
          error={errors.reference}
          placeholder="PO-4432 / WO-2191"
          onChange={(event) => setForm((current) => ({ ...current, reference: event.target.value }))}
        />
        <InputField
          label="Unit cost"
          value={form.unitCost}
          inputMode="decimal"
          placeholder="Optional for usage"
          onChange={(event) => setForm((current) => ({ ...current, unitCost: event.target.value }))}
        />
        <div className="md:col-span-2">
          <TextareaField
            label="Notes"
            value={form.notes}
            placeholder="Purchase details, work order notes, usage destination..."
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
          />
        </div>
      </div>
    </Modal>
  );
}

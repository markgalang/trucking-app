import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { InputField, SelectField } from '@/components/ui/Fields';
import { Modal } from '@/components/ui/Modal';
import type { Part, PartCategory, ValidationErrors } from '@/types';
import { validatePositiveNumber } from '@/utils/validation';

interface PartFormModalProps {
  isOpen: boolean;
  part?: Part;
  onClose: () => void;
  onSubmit: (part: Part) => void;
}

type PartFormFields = 'name' | 'sku' | 'stockLevel' | 'reorderLevel' | 'unitCost' | 'supplier';

function getInitialState(part?: Part) {
  return {
    name: part?.name ?? '',
    sku: part?.sku ?? '',
    category: part?.category ?? ('tires' as PartCategory),
    stockLevel: part ? String(part.stockLevel) : '',
    reorderLevel: part ? String(part.reorderLevel) : '',
    unitCost: part ? String(part.unitCost) : '',
    supplier: part?.supplier ?? '',
  };
}

export function PartFormModal({ isOpen, part, onClose, onSubmit }: PartFormModalProps) {
  const [form, setForm] = useState(getInitialState(part));
  const [errors, setErrors] = useState<ValidationErrors<PartFormFields>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(getInitialState(part));
      setErrors({});
    }
  }, [isOpen, part]);

  const handleSubmit = () => {
    const nextErrors: ValidationErrors<PartFormFields> = {
      name: form.name.trim() ? '' : 'Part name is required.',
      sku: form.sku.trim() ? '' : 'SKU is required.',
      stockLevel: validatePositiveNumber(form.stockLevel, 'Stock level', true),
      reorderLevel: validatePositiveNumber(form.reorderLevel, 'Reorder level', true),
      unitCost: validatePositiveNumber(form.unitCost, 'Unit cost', true),
      supplier: form.supplier.trim() ? '' : 'Supplier is required.',
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    const timestamp = new Date().toISOString();
    onSubmit({
      id: part?.id ?? crypto.randomUUID(),
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      category: form.category,
      stockLevel: Number(form.stockLevel),
      reorderLevel: Number(form.reorderLevel),
      unitCost: Number(form.unitCost),
      supplier: form.supplier.trim(),
      archived: part?.archived ?? false,
      createdAt: part?.createdAt ?? timestamp,
      updatedAt: timestamp,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      title={part ? 'Edit part' : 'Add part'}
      description="Maintain a lean inventory of high-turn maintenance parts."
      onClose={onClose}
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>{part ? 'Save changes' : 'Create part'}</Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <InputField
          label="Part name"
          value={form.name}
          error={errors.name}
          placeholder='Drive Tire 22.5"'
          onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
        />
        <InputField
          label="SKU"
          value={form.sku}
          error={errors.sku}
          placeholder="TIR-225-DR"
          onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))}
        />
        <SelectField
          label="Category"
          value={form.category}
          onChange={(event) => setForm((current) => ({ ...current, category: event.target.value as PartCategory }))}
        >
          <option value="tires">Tires</option>
          <option value="filters">Filters</option>
          <option value="brakes">Brakes</option>
          <option value="batteries">Batteries</option>
          <option value="fluids">Fluids</option>
          <option value="lighting">Lighting</option>
          <option value="safety">Safety</option>
          <option value="other">Other</option>
        </SelectField>
        <InputField
          label="Supplier"
          value={form.supplier}
          error={errors.supplier}
          placeholder="RoadGrip Tire"
          onChange={(event) => setForm((current) => ({ ...current, supplier: event.target.value }))}
        />
        <InputField
          label="Current stock"
          value={form.stockLevel}
          error={errors.stockLevel}
          inputMode="numeric"
          onChange={(event) => setForm((current) => ({ ...current, stockLevel: event.target.value }))}
        />
        <InputField
          label="Reorder level"
          value={form.reorderLevel}
          error={errors.reorderLevel}
          inputMode="numeric"
          onChange={(event) => setForm((current) => ({ ...current, reorderLevel: event.target.value }))}
        />
        <div className="md:col-span-2">
          <InputField
            label="Unit cost"
            value={form.unitCost}
            error={errors.unitCost}
            inputMode="decimal"
            onChange={(event) => setForm((current) => ({ ...current, unitCost: event.target.value }))}
          />
        </div>
      </div>
    </Modal>
  );
}

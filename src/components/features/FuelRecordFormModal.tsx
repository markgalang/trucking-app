import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { InputField, SelectField } from '@/components/ui/Fields';
import { Modal } from '@/components/ui/Modal';
import type { FuelRecord, FuelUnit, Truck, ValidationErrors } from '@/types';
import { formatCurrency, fromInputDate, toInputDate } from '@/utils/formatters';
import { validateDate, validatePositiveNumber } from '@/utils/validation';

interface FuelRecordFormModalProps {
  isOpen: boolean;
  record?: FuelRecord;
  trucks: Truck[];
  onClose: () => void;
  onSubmit: (record: FuelRecord) => void;
}

type FuelFormFields = 'date' | 'truckId' | 'quantity' | 'pricePerUnit' | 'odometer' | 'station';

function getInitialState(record?: FuelRecord) {
  return {
    date: toInputDate(record?.date),
    truckId: record?.truckId ?? '',
    unit: record?.unit ?? ('gallons' as FuelUnit),
    quantity: record ? String(record.quantity) : '',
    pricePerUnit: record ? String(record.pricePerUnit) : '',
    odometer: record ? String(record.odometer) : '',
    station: record?.station ?? '',
  };
}

export function FuelRecordFormModal({ isOpen, record, trucks, onClose, onSubmit }: FuelRecordFormModalProps) {
  const [form, setForm] = useState(getInitialState(record));
  const [errors, setErrors] = useState<ValidationErrors<FuelFormFields>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(getInitialState(record));
      setErrors({});
    }
  }, [isOpen, record]);

  const totalCost = Number(form.quantity || 0) * Number(form.pricePerUnit || 0);

  const handleSubmit = () => {
    const nextErrors: ValidationErrors<FuelFormFields> = {
      date: validateDate(form.date, 'Date'),
      truckId: form.truckId ? '' : 'Truck is required.',
      quantity: validatePositiveNumber(form.quantity, 'Quantity'),
      pricePerUnit: validatePositiveNumber(form.pricePerUnit, 'Price per unit'),
      odometer: validatePositiveNumber(form.odometer, 'Odometer', true),
      station: form.station.trim() ? '' : 'Station is required.',
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    const timestamp = new Date().toISOString();
    onSubmit({
      id: record?.id ?? crypto.randomUUID(),
      date: fromInputDate(form.date),
      truckId: form.truckId,
      unit: form.unit,
      quantity: Number(form.quantity),
      pricePerUnit: Number(form.pricePerUnit),
      totalCost,
      odometer: Number(form.odometer),
      station: form.station.trim(),
      createdAt: record?.createdAt ?? timestamp,
      updatedAt: timestamp,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      title={record ? 'Edit fuel record' : 'Add fuel fill-up'}
      description="Record fill-ups, odometer readings, and station costs."
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted">Calculated total: {formatCurrency(totalCost, true)}</p>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>{record ? 'Save changes' : 'Create record'}</Button>
          </div>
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
          label="Truck"
          value={form.truckId}
          error={errors.truckId}
          onChange={(event) => setForm((current) => ({ ...current, truckId: event.target.value }))}
        >
          <option value="">Select truck</option>
          {trucks
            .filter((truck) => !truck.archived)
            .map((truck) => (
              <option key={truck.id} value={truck.id}>
                {truck.plate} · {truck.make} {truck.model}
              </option>
            ))}
        </SelectField>
        <SelectField
          label="Unit"
          value={form.unit}
          onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value as FuelUnit }))}
        >
          <option value="gallons">Gallons</option>
          <option value="liters">Liters</option>
        </SelectField>
        <InputField
          label="Quantity"
          value={form.quantity}
          error={errors.quantity}
          inputMode="decimal"
          onChange={(event) => setForm((current) => ({ ...current, quantity: event.target.value }))}
        />
        <InputField
          label="Price per unit"
          value={form.pricePerUnit}
          error={errors.pricePerUnit}
          inputMode="decimal"
          onChange={(event) => setForm((current) => ({ ...current, pricePerUnit: event.target.value }))}
        />
        <InputField
          label="Odometer"
          value={form.odometer}
          error={errors.odometer}
          inputMode="numeric"
          onChange={(event) => setForm((current) => ({ ...current, odometer: event.target.value }))}
        />
        <div className="md:col-span-2">
          <InputField
            label="Station"
            value={form.station}
            error={errors.station}
            placeholder="Pilot - Shreveport"
            onChange={(event) => setForm((current) => ({ ...current, station: event.target.value }))}
          />
        </div>
      </div>
    </Modal>
  );
}

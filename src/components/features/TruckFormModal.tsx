import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { InputField, SelectField, TextareaField } from '@/components/ui/Fields';
import { Modal } from '@/components/ui/Modal';
import type { Truck, TruckStatus, ValidationErrors } from '@/types';
import { required, validatePositiveNumber } from '@/utils/validation';

interface TruckFormModalProps {
  isOpen: boolean;
  truck?: Truck;
  onClose: () => void;
  onSubmit: (truck: Truck) => void;
}

type TruckFormFields = 'plate' | 'make' | 'model' | 'year' | 'vin' | 'odometer';

function getInitialState(truck?: Truck) {
  return {
    plate: truck?.plate ?? '',
    make: truck?.make ?? '',
    model: truck?.model ?? '',
    year: truck ? String(truck.year) : '',
    vin: truck?.vin ?? '',
    status: truck?.status ?? ('active' as TruckStatus),
    odometer: truck ? String(truck.odometer) : '',
    notes: truck?.notes ?? '',
  };
}

export function TruckFormModal({ isOpen, truck, onClose, onSubmit }: TruckFormModalProps) {
  const [form, setForm] = useState(getInitialState(truck));
  const [errors, setErrors] = useState<ValidationErrors<TruckFormFields>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(getInitialState(truck));
      setErrors({});
    }
  }, [isOpen, truck]);

  const handleSubmit = () => {
    const nextErrors: ValidationErrors<TruckFormFields> = {
      plate: required(form.plate, 'Plate'),
      make: required(form.make, 'Make'),
      model: required(form.model, 'Model'),
      year: validatePositiveNumber(form.year, 'Year'),
      vin: required(form.vin, 'VIN'),
      odometer: validatePositiveNumber(form.odometer, 'Odometer', true),
    };

    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) {
      setErrors(nextErrors);
      return;
    }

    const timestamp = new Date().toISOString();
    onSubmit({
      id: truck?.id ?? crypto.randomUUID(),
      plate: form.plate.trim().toUpperCase(),
      make: form.make.trim(),
      model: form.model.trim(),
      year: Number(form.year),
      vin: form.vin.trim().toUpperCase(),
      status: form.status,
      odometer: Number(form.odometer),
      notes: form.notes.trim(),
      archived: truck?.archived ?? false,
      driverHistory: truck?.driverHistory ?? [],
      createdAt: truck?.createdAt ?? timestamp,
      updatedAt: timestamp,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      title={truck ? 'Edit truck' : 'Add truck'}
      description="Capture core fleet details and equipment status."
      onClose={onClose}
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>{truck ? 'Save changes' : 'Create truck'}</Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <InputField
          label="Plate"
          value={form.plate}
          error={errors.plate}
          placeholder="NAA 4821"
          onChange={(event) => setForm((current) => ({ ...current, plate: event.target.value }))}
        />
        <SelectField
          label="Status"
          value={form.status}
          onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as TruckStatus }))}
        >
          <option value="active">Active</option>
          <option value="in-repair">In repair</option>
          <option value="inactive">Inactive</option>
        </SelectField>
        <InputField
          label="Make"
          value={form.make}
          error={errors.make}
          placeholder="Freightliner"
          onChange={(event) => setForm((current) => ({ ...current, make: event.target.value }))}
        />
        <InputField
          label="Model"
          value={form.model}
          error={errors.model}
          placeholder="Cascadia"
          onChange={(event) => setForm((current) => ({ ...current, model: event.target.value }))}
        />
        <InputField
          label="Year"
          value={form.year}
          error={errors.year}
          inputMode="numeric"
          placeholder="2023"
          onChange={(event) => setForm((current) => ({ ...current, year: event.target.value }))}
        />
        <InputField
          label="Odometer"
          value={form.odometer}
          error={errors.odometer}
          inputMode="numeric"
          placeholder="88410"
          onChange={(event) => setForm((current) => ({ ...current, odometer: event.target.value }))}
        />
        <div className="md:col-span-2">
          <InputField
            label="VIN"
            value={form.vin}
            error={errors.vin}
            placeholder="1M2AC2X55PM640921"
            onChange={(event) => setForm((current) => ({ ...current, vin: event.target.value }))}
          />
        </div>
        <div className="md:col-span-2">
          <TextareaField
            label="Notes"
            value={form.notes}
            placeholder="Maintenance notes, trailer compatibility, lane notes..."
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
          />
        </div>
      </div>
    </Modal>
  );
}

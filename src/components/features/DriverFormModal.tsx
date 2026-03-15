import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { InputField, SelectField } from '@/components/ui/Fields';
import { Modal } from '@/components/ui/Modal';
import type { Driver, DriverStatus, Truck, ValidationErrors } from '@/types';
import { fromInputDate, toInputDate } from '@/utils/formatters';
import { required, validateDate, validateLicense, validatePhone } from '@/utils/validation';

interface DriverFormModalProps {
  isOpen: boolean;
  driver?: Driver;
  trucks: Truck[];
  onClose: () => void;
  onSubmit: (driver: Driver) => void;
}

type DriverFormFields =
  | 'name'
  | 'licenseNumber'
  | 'licenseExpiry'
  | 'medicalCardExpiry'
  | 'phone';

function getInitialState(driver?: Driver) {
  return {
    name: driver?.name ?? '',
    licenseNumber: driver?.licenseNumber ?? '',
    licenseExpiry: toInputDate(driver?.licenseExpiry),
    medicalCardExpiry: toInputDate(driver?.medicalCardExpiry),
    phone: driver?.phone ?? '',
    email: driver?.email ?? '',
    status: driver?.status === 'archived' ? ('active' as DriverStatus) : driver?.status ?? ('active' as DriverStatus),
    assignedTruckId: driver?.assignedTruckId ?? '',
  };
}

export function DriverFormModal({ isOpen, driver, trucks, onClose, onSubmit }: DriverFormModalProps) {
  const [form, setForm] = useState(getInitialState(driver));
  const [errors, setErrors] = useState<ValidationErrors<DriverFormFields>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(getInitialState(driver));
      setErrors({});
    }
  }, [driver, isOpen]);

  const handleSubmit = () => {
    const nextErrors: ValidationErrors<DriverFormFields> = {
      name: required(form.name, 'Driver name'),
      licenseNumber: validateLicense(form.licenseNumber),
      licenseExpiry: validateDate(form.licenseExpiry, 'License expiry'),
      medicalCardExpiry: validateDate(form.medicalCardExpiry, 'Medical card expiry'),
      phone: validatePhone(form.phone),
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    const timestamp = new Date().toISOString();
    onSubmit({
      id: driver?.id ?? crypto.randomUUID(),
      name: form.name.trim(),
      licenseNumber: form.licenseNumber.trim().toUpperCase(),
      licenseExpiry: fromInputDate(form.licenseExpiry),
      medicalCardExpiry: fromInputDate(form.medicalCardExpiry),
      phone: form.phone.trim(),
      email: form.email.trim(),
      status: form.status,
      assignedTruckId: form.assignedTruckId || undefined,
      archived: driver?.archived ?? false,
      createdAt: driver?.createdAt ?? timestamp,
      updatedAt: timestamp,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      title={driver ? 'Edit driver' : 'Add driver'}
      description="Manage personnel records, assignment, and compliance dates."
      onClose={onClose}
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>{driver ? 'Save changes' : 'Create driver'}</Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <InputField
          label="Driver name"
          value={form.name}
          error={errors.name}
          placeholder="Alicia Dela Cruz"
          onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
        />
        <SelectField
          label="Status"
          value={form.status}
          onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as DriverStatus }))}
        >
          <option value="active">Active</option>
          <option value="on-leave">On leave</option>
        </SelectField>
        <InputField
          label="License number"
          value={form.licenseNumber}
          error={errors.licenseNumber}
          placeholder="CDL-A-45871"
          onChange={(event) => setForm((current) => ({ ...current, licenseNumber: event.target.value }))}
        />
        <InputField
          label="Phone"
          value={form.phone}
          error={errors.phone}
          placeholder="+63 917 482 0142"
          onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
        />
        <InputField
          label="License expiry"
          type="date"
          value={form.licenseExpiry}
          error={errors.licenseExpiry}
          onChange={(event) => setForm((current) => ({ ...current, licenseExpiry: event.target.value }))}
        />
        <InputField
          label="Medical card expiry"
          type="date"
          value={form.medicalCardExpiry}
          error={errors.medicalCardExpiry}
          onChange={(event) => setForm((current) => ({ ...current, medicalCardExpiry: event.target.value }))}
        />
        <InputField
          label="Email"
          type="email"
          value={form.email}
          placeholder="driver@fleetpilot.local"
          onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
        />
        <SelectField
          label="Assigned truck"
          value={form.assignedTruckId}
          onChange={(event) => setForm((current) => ({ ...current, assignedTruckId: event.target.value }))}
        >
          <option value="">Unassigned</option>
          {trucks
            .filter((truck) => !truck.archived)
            .map((truck) => (
              <option key={truck.id} value={truck.id}>
                {truck.plate} · {truck.make} {truck.model}
              </option>
            ))}
        </SelectField>
      </div>
    </Modal>
  );
}

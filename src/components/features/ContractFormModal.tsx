import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { InputField, SelectField, TextareaField } from '@/components/ui/Fields';
import { Modal } from '@/components/ui/Modal';
import type { Contract, ContractStatus, Driver, PaymentStatus, Truck, ValidationErrors } from '@/types';
import { fromInputDate, toInputDate } from '@/utils/formatters';
import { required, validateDate, validatePositiveNumber } from '@/utils/validation';

interface ContractFormModalProps {
  isOpen: boolean;
  contract?: Contract;
  trucks: Truck[];
  drivers: Driver[];
  onClose: () => void;
  onSubmit: (contract: Contract) => void;
}

type ContractFormFields =
  | 'loadNumber'
  | 'customer'
  | 'origin'
  | 'destination'
  | 'pickupDate'
  | 'deliveryDate'
  | 'revenue';

function getInitialState(contract?: Contract) {
  return {
    loadNumber: contract?.loadNumber ?? '',
    customer: contract?.customer ?? '',
    origin: contract?.origin ?? '',
    destination: contract?.destination ?? '',
    pickupDate: toInputDate(contract?.pickupDate),
    deliveryDate: toInputDate(contract?.deliveryDate),
    status: contract?.status ?? ('pending' as ContractStatus),
    truckId: contract?.truckId ?? '',
    driverId: contract?.driverId ?? '',
    revenue: contract ? String(contract.revenue) : '',
    paymentStatus: contract?.paymentStatus ?? ('unpaid' as PaymentStatus),
    notes: contract?.notes ?? '',
  };
}

export function ContractFormModal({
  isOpen,
  contract,
  trucks,
  drivers,
  onClose,
  onSubmit,
}: ContractFormModalProps) {
  const [form, setForm] = useState(getInitialState(contract));
  const [errors, setErrors] = useState<ValidationErrors<ContractFormFields>>({});

  useEffect(() => {
    if (isOpen) {
      setForm(getInitialState(contract));
      setErrors({});
    }
  }, [contract, isOpen]);

  const handleSubmit = () => {
    const nextErrors: ValidationErrors<ContractFormFields> = {
      loadNumber: required(form.loadNumber, 'Load number'),
      customer: required(form.customer, 'Customer'),
      origin: required(form.origin, 'Origin'),
      destination: required(form.destination, 'Destination'),
      pickupDate: validateDate(form.pickupDate, 'Pickup date'),
      deliveryDate: validateDate(form.deliveryDate, 'Delivery date'),
      revenue: validatePositiveNumber(form.revenue, 'Revenue'),
    };

    if (form.pickupDate && form.deliveryDate && form.deliveryDate < form.pickupDate) {
      nextErrors.deliveryDate = 'Delivery date must be on or after pickup date.';
    }

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    const timestamp = new Date().toISOString();
    onSubmit({
      id: contract?.id ?? crypto.randomUUID(),
      loadNumber: form.loadNumber.trim().toUpperCase(),
      customer: form.customer.trim(),
      origin: form.origin.trim(),
      destination: form.destination.trim(),
      pickupDate: fromInputDate(form.pickupDate),
      deliveryDate: fromInputDate(form.deliveryDate),
      status: form.status,
      truckId: form.truckId || undefined,
      driverId: form.driverId || undefined,
      revenue: Number(form.revenue),
      paymentStatus: form.paymentStatus,
      notes: form.notes.trim(),
      archived: contract?.archived ?? false,
      createdAt: contract?.createdAt ?? timestamp,
      updatedAt: timestamp,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      title={contract ? 'Edit contract' : 'Add contract'}
      description="Track load status, assignment, route, and receivables."
      onClose={onClose}
      footer={
        <div className="flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>{contract ? 'Save changes' : 'Create contract'}</Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <InputField
          label="Load #"
          value={form.loadNumber}
          error={errors.loadNumber}
          placeholder="LD-2026-118"
          onChange={(event) => setForm((current) => ({ ...current, loadNumber: event.target.value }))}
        />
        <InputField
          label="Customer"
          value={form.customer}
          error={errors.customer}
          placeholder="BlueRiver Foods"
          onChange={(event) => setForm((current) => ({ ...current, customer: event.target.value }))}
        />
        <InputField
          label="Origin"
          value={form.origin}
          error={errors.origin}
          placeholder="Dallas, TX"
          onChange={(event) => setForm((current) => ({ ...current, origin: event.target.value }))}
        />
        <InputField
          label="Destination"
          value={form.destination}
          error={errors.destination}
          placeholder="Atlanta, GA"
          onChange={(event) => setForm((current) => ({ ...current, destination: event.target.value }))}
        />
        <InputField
          label="Pickup date"
          type="date"
          value={form.pickupDate}
          error={errors.pickupDate}
          onChange={(event) => setForm((current) => ({ ...current, pickupDate: event.target.value }))}
        />
        <InputField
          label="Delivery date"
          type="date"
          value={form.deliveryDate}
          error={errors.deliveryDate}
          onChange={(event) => setForm((current) => ({ ...current, deliveryDate: event.target.value }))}
        />
        <SelectField
          label="Status"
          value={form.status}
          onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as ContractStatus }))}
        >
          <option value="pending">Pending</option>
          <option value="loaded">Loaded</option>
          <option value="in-transit">In transit</option>
          <option value="delivered">Delivered</option>
        </SelectField>
        <SelectField
          label="Payment status"
          value={form.paymentStatus}
          onChange={(event) =>
            setForm((current) => ({ ...current, paymentStatus: event.target.value as PaymentStatus }))
          }
        >
          <option value="unpaid">Unpaid</option>
          <option value="partial">Partial</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
        </SelectField>
        <SelectField
          label="Assigned truck"
          value={form.truckId}
          onChange={(event) => setForm((current) => ({ ...current, truckId: event.target.value }))}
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
        <SelectField
          label="Assigned driver"
          value={form.driverId}
          onChange={(event) => setForm((current) => ({ ...current, driverId: event.target.value }))}
        >
          <option value="">Unassigned</option>
          {drivers
            .filter((driver) => !driver.archived)
            .map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.name}
              </option>
            ))}
        </SelectField>
        <div className="md:col-span-2">
          <InputField
            label="Revenue"
            value={form.revenue}
            error={errors.revenue}
            inputMode="decimal"
            placeholder="6200"
            onChange={(event) => setForm((current) => ({ ...current, revenue: event.target.value }))}
          />
        </div>
        <div className="md:col-span-2">
          <TextareaField
            label="Notes"
            value={form.notes}
            placeholder="Dispatch notes, handling instructions, detention terms..."
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
          />
        </div>
      </div>
    </Modal>
  );
}

'use client';

import { Label } from '@/components/ui/label';

interface ShipmentPeriodSelectorProps {
  year: number;
  onYearChange: (year: number) => void;
  month: number | null; // 1–12 или null = все
  onMonthChange: (month: number | null) => void;
  yearsBack?: number;
  disabled?: boolean;
}

const MONTHS = [
  { value: 1, label: 'Январь' },
  { value: 2, label: 'Февраль' },
  { value: 3, label: 'Март' },
  { value: 4, label: 'Апрель' },
  { value: 5, label: 'Май' },
  { value: 6, label: 'Июнь' },
  { value: 7, label: 'Июль' },
  { value: 8, label: 'Август' },
  { value: 9, label: 'Сентябрь' },
  { value: 10, label: 'Октябрь' },
  { value: 11, label: 'Ноябрь' },
  { value: 12, label: 'Декабрь' },
];

export function ShipmentPeriodSelector({
  year,
  onYearChange,
  month,
  onMonthChange,
  yearsBack = 5,
  disabled = false,
}: ShipmentPeriodSelectorProps) {
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let y = currentYear; y >= currentYear - yearsBack; y--) {
    years.push(y);
  }
  if (!years.includes(year)) {
    years.push(year);
    years.sort((a, b) => b - a);
  }

  return (
    <>
      <div>
        <Label htmlFor="shipment-year-filter">Сезон</Label>
        <select
          id="shipment-year-filter"
          value={year}
          onChange={(e) => onYearChange(Number(e.target.value))}
          disabled={disabled}
          className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm disabled:opacity-50"
        >
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="shipment-month-filter">Месяц</Label>
        <select
          id="shipment-month-filter"
          value={month === null ? 'all' : month}
          onChange={(e) =>
            onMonthChange(e.target.value === 'all' ? null : Number(e.target.value))
          }
          disabled={disabled}
          className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm disabled:opacity-50"
        >
          <option value="all">Все месяцы</option>
          {MONTHS.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      </div>
    </>
  );
}
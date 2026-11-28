'use client';

import { Label } from '@/components/ui/label';

interface SeasonSelectorProps {
  season: number;
  onSeasonChange: (year: number) => void;
  yearsBack?: number;
  disabled?: boolean;
}

export function SeasonSelector({
  season,
  onSeasonChange,
  yearsBack = 5,
  disabled = false,
}: SeasonSelectorProps) {
  const currentYear = new Date().getFullYear();
  const years: number[] = [];
  for (let y = currentYear; y >= currentYear - yearsBack; y--) {
    years.push(y);
  }
  if (!years.includes(season)) {
    years.push(season);
    years.sort((a, b) => b - a);
  }

  return (
    <div>
      <Label htmlFor="season-filter">Сезон</Label>
      <select
        id="season-filter"
        value={season}
        onChange={(e) => onSeasonChange(Number(e.target.value))}
        disabled={disabled}
        className="w-full h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm disabled:opacity-50"
      >
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </div>
  );
}
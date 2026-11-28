'use client';

import { useEffect, useRef, useState } from 'react';
import { useTreatments } from '@/hooks/useTreatments';
import { useInventory } from '@/hooks/useInventory';
import { useTreatmentFilters } from '@/hooks/useTreatmentFilters';
import { useSeason } from '@/hooks/useSeason';
import { CompactTreatmentList } from './treatments-list';
import { TreatmentForm } from './treatments-form';
import { Stats } from './treatments-stats';
import { FilterSort } from './treatments-filters';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/common';
import { generateTreatmentsReport } from '@/utils/reportTreatments';

function TreatmentsTab() {
  const [showTreatmentForm, setShowTreatmentForm] = useState(false);
  const [cultureFilter, setCultureFilter] = useState('');
  const [productTypeFilter, setProductTypeFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('dueDateDesc');

  const {
    treatments,
    isLoading,
    error,
    addTreatment,
    updateTreatment,
    deleteTreatment,
    completeTreatment,
    uncompleteTreatment,
    refetch,
  } = useTreatments();
  const { inventory } = useInventory();

  const { season, setSeason } = useSeason();
  const loadedSeason = useRef<number | null>(null);

  // Грузим обработки за выбранный сезон при монтировании и при смене сезона
  useEffect(() => {
    if (loadedSeason.current === season) return;
    loadedSeason.current = season;
    refetch(season);
  }, [season, refetch]);

  const applyCultureFilter = (culture: string) => {
    setCultureFilter(culture);
    setSearchQuery('');
    setProductTypeFilter('');
  };

  const filteredTreatments = useTreatmentFilters({
    treatments,
    cultureFilter,
    productTypeFilter,
    searchQuery,
    sortBy,
  });

  const handleAddTreatment = async (treatmentData: any) => {
    await addTreatment(treatmentData);
    setShowTreatmentForm(false);
    await refetch(season);
  };

  const handleUpdateTreatment = async (id: number, updates: any) => {
    await updateTreatment(id, updates);
    await refetch(season);
  };

  const handleDeleteTreatment = async (id: number) => {
    await deleteTreatment(id);
    await refetch(season);
  };

  const handleCompleteTreatment = async (id: number) => {
    await completeTreatment(id);
    await refetch(season);
  };

  const handleUncompleteTreatment = async (id: number) => {
    await uncompleteTreatment(id);
    await refetch(season);
  };

  const handleGenerateReport = () => {
    generateTreatmentsReport({
      treatments: filteredTreatments,
      inventory,
      filters: { searchQuery, cultureFilter, productTypeFilter, sortBy },
    });
  };

  // Пока идёт первая загрузка сезона — показываем заглушку
  if (isLoading && treatments.length === 0) {
    return <div className="text-center py-8">Загрузка обработок за {season}...</div>;
  }

  return (
    <>
      {error && <ErrorState error={error} onRetry={() => refetch(season)} />}

      <Stats
        treatments={treatments}
        onCultureClick={applyCultureFilter}
      />

      <FilterSort
        season={season}
        onSeasonChange={setSeason}
        seasonLoading={isLoading}
        cultureFilter={cultureFilter}
        onCultureFilterChange={setCultureFilter}
        productTypeFilter={productTypeFilter}
        onProductTypeFilterChange={setProductTypeFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onGenerateReport={handleGenerateReport}
      />

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">
          Обработки за {season} ({filteredTreatments.length} из {treatments.length})
        </h2>
        <Button onClick={() => setShowTreatmentForm(true)}>Новая обработка</Button>
      </div>

      {showTreatmentForm && (
        <TreatmentForm
          onSubmit={handleAddTreatment}
          onCancel={() => setShowTreatmentForm(false)}
          inventory={inventory}
        />
      )}

      <CompactTreatmentList
        treatments={filteredTreatments}
        onUpdateTreatment={handleUpdateTreatment}
        onDeleteTreatment={handleDeleteTreatment}
        onCompleteTreatment={handleCompleteTreatment}
        onUncompleteTreatment={handleUncompleteTreatment}
      />
    </>
  );
}

export default TreatmentsTab;
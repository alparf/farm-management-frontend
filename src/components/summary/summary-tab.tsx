'use client';

import { Card, CardContent } from '@/components/ui/card';
import { ErrorState } from '@/components/common';
import { getCultureIcon, getIconColor } from '@/lib/culture-icons';
import { Sprout, Wrench, Gauge, AlertTriangle } from 'lucide-react';
import { SummaryResponse } from '@/types';

interface SummaryTabProps {
  data: SummaryResponse | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function SummaryTab({ data, isLoading, error, refetch }: SummaryTabProps) {
  if (isLoading && !data) {
    return <div className="text-center py-8">Загрузка сводки...</div>;
  }

  if (error && !data) {
    return <ErrorState error={error} onRetry={refetch} />;
  }

  if (!data) return null;

  const { pendingTreatments, expiredEquipment, pendingMaintenance } = data;

  return (
    <div className="space-y-8">
      {/* Запланированные обработки */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Sprout className="h-5 w-5 text-green-600" />
          <h3 className="text-lg font-semibold">Запланированные обработки</h3>
          <span className="text-sm text-gray-500">({pendingTreatments.length})</span>
        </div>

        {pendingTreatments.length === 0 ? (
          <Card>
            <CardContent className="py-6 text-center text-gray-500">
              Нет запланированных обработок
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {pendingTreatments.map(t => (
              <Card
                key={t.id}
                className={t.isOverdue ? 'border-red-200 bg-red-50' : 'border-gray-200'}
              >
                <CardContent className="p-3">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className={`${getIconColor(t.culture)} flex-shrink-0`}>
                            {getCultureIcon(t.culture, 'h-5 w-5')}
                            </span>
                            <span className="font-medium capitalize truncate">{t.culture}</span>
                        </div>

                        <div className="flex items-center gap-1 flex-shrink-0">
                            {t.isOverdue && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-red-600 bg-red-100 px-1.5 py-0.5 rounded-full">
                                просрочено
                            </span>
                            )}
                            <AlertTriangle className="h-4 w-4 text-yellow-500" />
                        </div>
                    </div>
                    <div className="mt-2 text-sm text-gray-600">
                        {t.area} га
                    </div>

                    {t.products.length > 0 && (
                        <div
                        className="mt-2 text-xs text-gray-600 truncate"
                        title={t.products.join(', ')}
                        >
                        {t.products.join(', ')}
                        </div>
                    )}

                    <div className="mt-2 text-sm text-gray-500 text-right">
                        {t.dueDate ? new Date(t.dueDate).toLocaleDateString('ru-RU') : '—'}
                    </div>
                    </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Просроченная поверка оборудования */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Gauge className="h-5 w-5 text-orange-600" />
          <h3 className="text-lg font-semibold">Оборудование с просроченной поверкой</h3>
          <span className="text-sm text-gray-500">({expiredEquipment.length})</span>
        </div>

        {expiredEquipment.length === 0 ? (
          <Card>
            <CardContent className="py-6 text-center text-gray-500">
              Нет просроченного оборудования
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {expiredEquipment.map(e => (
              <Card key={e.id} className="border-gray-200">
                <CardContent className="p-3">
                  <div className="font-medium truncate" title={e.name}>
                    {e.name}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{e.type}</div>

                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-orange-700 font-medium">
                      +{e.daysOverdue} дн.
                    </span>
                    <span className="text-gray-500">
                      до {new Date(e.verificationDate).toLocaleDateString('ru-RU')}
                    </span>
                  </div>

                  {e.notes && (
                    <div className="mt-2 text-xs text-gray-600 line-clamp-2 break-words" title={e.notes}>
                      {e.notes}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Невыполненное обслуживание техники */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Wrench className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-semibold">Невыполненное обслуживание техники</h3>
          <span className="text-sm text-gray-500">({pendingMaintenance.length})</span>
        </div>

        {pendingMaintenance.length === 0 ? (
          <Card>
            <CardContent className="py-6 text-center text-gray-500">
              Нет невыполненных записей
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {pendingMaintenance.map(m => (
                <Card key={m.id} className="border-gray-200">
                    <CardContent className="p-3">
                    <div className="flex items-start justify-between gap-2">
                        <div className="font-medium truncate min-w-0" title={m.vehicleName}>
                        {m.vehicleName}
                        </div>
                        <AlertTriangle className="h-4 w-4 text-red-600 flex-shrink-0" />
                    </div>

                    <div className="mt-2 text-sm text-gray-600 line-clamp-2 break-words" title={m.description}>
                        {m.description}
                    </div>

                    <div className="mt-2 text-sm text-gray-500 text-right">
                        {new Date(m.date).toLocaleDateString('ru-RU')}
                    </div>
                    </CardContent>
                </Card>
                ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default SummaryTab;
'use client';

import { useState, Suspense, lazy } from 'react';
import { useAppData } from '@/context/AppDataContext';
import { useSummary } from '@/hooks/useSummary';
import { TabButton } from '@/components/common';
import { RefreshCw, Package, Sprout, Car, Gauge, Truck, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LazyTabContent } from '@/components/LazyTabContent';

const SummaryTab = lazy(() => import('@/components/summary/summary-tab'));
const TreatmentsTab = lazy(() => import('@/components/treatments/treatments-tab'));
const InventoryTab = lazy(() => import('@/components/inventory/inventory-tab'));
const VehiclesTab = lazy(() => import('@/components/vehicles/vehicles-tab'));
const EquipmentTab = lazy(() => import('@/components/equipment/equipment-tab'));
const ShipmentsTab = lazy(() => import('@/components/shipments/shipments-tab'));

type TabType = 'summary' | 'treatments' | 'inventory' | 'vehicles' | 'equipment' | 'shipments';

const TabLoader = () => (
  <div className="text-center py-12">
    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
    <p className="mt-2 text-gray-500">Загрузка...</p>
  </div>
);

function getSelectedSeason(): number {
  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem('selected-season-year');
    if (stored) {
      const parsed = parseInt(stored, 10);
      if (!isNaN(parsed)) return parsed;
    }
  }
  return new Date().getFullYear();
}

function getShipmentPeriod(): { year: number; month?: number } {
  const now = new Date();
  let year = now.getFullYear();
  let month: number | undefined = now.getMonth() + 1;

  if (typeof window !== 'undefined') {
    const sy = window.localStorage.getItem('shipments-period-year');
    if (sy) {
      const p = parseInt(sy, 10);
      if (!isNaN(p)) year = p;
    }
    const sm = window.localStorage.getItem('shipments-period-month');
    if (sm === 'all') {
      month = undefined;
    } else if (sm) {
      const p = parseInt(sm, 10);
      if (!isNaN(p)) month = p;
    }
  }

  return { year, month };
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('summary');

  const {
    shipments,
    treatments,
    inventory,
    vehicles,
    equipment,
    refetchShipments,
    refetchTreatments,
    refetchInventory,
    refetchVehicles,
    refetchEquipment,
    refetchMaintenance,
  } = useAppData();

  const summary = useSummary();

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    if (tab === 'shipments' && shipments.length === 0) {
      const { year, month } = getShipmentPeriod();
      refetchShipments(year, month);
    }
  };

  const handleRefresh = () => {
    switch (activeTab) {
      case 'summary':
        summary.refetch();
        break;
      case 'treatments':
        refetchTreatments(getSelectedSeason());
        break;
      case 'inventory':
        refetchInventory();
        break;
      case 'vehicles':
        refetchVehicles();
        refetchMaintenance();
        break;
      case 'equipment':
        refetchEquipment();
        break;
      case 'shipments': {
        const { year, month } = getShipmentPeriod();
        refetchShipments(year, month);
        break;
      }
      default:
        break;
    }
  };

  const getCount = (tab: TabType) => {
    switch (tab) {
      case 'summary': return 0;
      case 'treatments': return treatments.length;
      case 'inventory': return inventory.length;
      case 'vehicles': return vehicles.length;
      case 'equipment': return equipment.length;
      case 'shipments': return shipments.length;
      default: return 0;
    }
  };

  const tabComponents: Record<TabType, { component: React.ReactNode; label: string; icon: React.ReactNode }> = {
    summary: {
      component: <SummaryTab data={summary.data} isLoading={summary.isLoading} error={summary.error} refetch={summary.refetch} />,
      label: 'Сводка',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    treatments: {
      component: <TreatmentsTab />,
      label: 'Обработки',
      icon: <Sprout className="h-4 w-4" />,
    },
    inventory: {
      component: <InventoryTab />,
      label: 'Склад СЗР',
      icon: <Package className="h-4 w-4" />,
    },
    vehicles: {
      component: <VehiclesTab />,
      label: 'Техника',
      icon: <Car className="h-4 w-4" />,
    },
    equipment: {
      component: <EquipmentTab />,
      label: 'Оборудование',
      icon: <Gauge className="h-4 w-4" />,
    },
    shipments: {
      component: <ShipmentsTab />,
      label: 'Отгрузки',
      icon: <Truck className="h-4 w-4" />,
    },
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Сельхозучет</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={summary.isLoading && activeTab === 'summary'}>
            <RefreshCw className={`mr-2 h-4 w-4 ${summary.isLoading && activeTab === 'summary' ? 'animate-spin' : ''}`} />
            Обновить
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap border-b border-gray-200 mb-6 overflow-x-auto">
        {Object.entries(tabComponents).map(([key, tab]) => (
  <TabButton
    key={key}
    active={activeTab === key}
    onClick={() => handleTabChange(key as TabType)}
    icon={tab.icon}
    label={tab.label}
    count={key === 'summary' ? undefined : getCount(key as TabType)}
  />
))}
      </div>

      <LazyTabContent isActive={true} fallback={<TabLoader />}>
        <Suspense fallback={<TabLoader />}>
          {tabComponents[activeTab].component}
        </Suspense>
      </LazyTabContent>
    </div>
  );
}
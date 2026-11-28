'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Shipment, Client, Product } from '@/types';
import { useApi } from '@/hooks/useApi';
import { useAppData } from '@/context/AppDataContext';
import { Button } from '@/components/ui/button';
import { ShipmentList } from '@/components/shipments/shipment-list';
import { ShipmentForm } from '@/components/shipments/shipment-form';
import { ShipmentFilters } from '@/components/shipments/shipment-filters';
import { generateShipmentsReport } from '@/utils/reportShipments';

interface ShipmentsSectionProps {
  clientFilter: string;
  productFilter: string;
  onClearClientFilter: () => void;

  year: number;
  onYearChange: (year: number) => void;
  month: number | null;
  onMonthChange: (month: number | null) => void;
  periodLoading?: boolean;
}

export function ShipmentsSection({
  clientFilter,
  productFilter,
  onClearClientFilter,
  year,
  onYearChange,
  month,
  onMonthChange,
  periodLoading,
}: ShipmentsSectionProps) {
  const { shipments, refetchShipments } = useAppData();
  const { getBaseUrl } = useApi();

  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editingShipment, setEditingShipment] = useState<Shipment | undefined>(undefined);

  const [searchQuery, setSearchQuery] = useState('');
  const [clientFilterLocal, setClientFilterLocal] = useState(clientFilter);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const formRef = useRef<HTMLDivElement>(null);

  // Синхронизация внешнего clientFilter (с карточек)
  useEffect(() => {
    setClientFilterLocal(clientFilter);
  }, [clientFilter]);

  // Загрузка клиентов и продуктов (shipments уже в контексте)
  const fetchLookups = async () => {
    try {
      setLoading(true);
      const [clientsRes, productsRes] = await Promise.all([
        fetch(`${getBaseUrl()}/clients`),
        fetch(`${getBaseUrl()}/products`),
      ]);
      const clientsData = await clientsRes.json();
      const productsData = await productsRes.json();

      setClients(
        clientsData.map((c: any) => ({ ...c, createdAt: new Date(c.createdAt), updatedAt: new Date(c.updatedAt) }))
      );
      setProducts(
        productsData.map((p: any) => ({ ...p, createdAt: new Date(p.createdAt), updatedAt: new Date(p.updatedAt) }))
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLookups();
  }, []);

  useEffect(() => {
    if (showForm && formRef.current) {
      setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [showForm]);

  const handleAdd = async (data: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const payload = {
        clientId: data.clientId,
        date: data.date.toISOString(),
        notes: data.notes || null,
        items: data.items.map(item => ({
          productId: item.productId,
          quantity: Number(item.quantity),
          pricePerUnit: Number(item.pricePerUnit) || 0,
          ...(item.returnQuantity && Number(item.returnQuantity) > 0 ? { returnQuantity: Number(item.returnQuantity) } : {}),
        })),
      };
      await fetch(`${getBaseUrl()}/shipments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      setShowForm(false);
      await refetchShipments(year, month ?? undefined);
    } catch (error) {
      console.error('Ошибка создания отгрузки:', error);
    }
  };

  const handleUpdate = async (data: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!editingShipment) return;
    try {
      const payload = {
        clientId: data.clientId,
        date: data.date.toISOString(),
        notes: data.notes || null,
        items: data.items.map(item => ({
          productId: item.productId,
          quantity: Number(item.quantity),
          pricePerUnit: Number(item.pricePerUnit) || 0,
          ...(item.returnQuantity && Number(item.returnQuantity) > 0 ? { returnQuantity: Number(item.returnQuantity) } : {}),
        })),
      };
      const response = await fetch(`${getBaseUrl()}/shipments/${editingShipment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Ошибка ${response.status}: ${errorText}`);
      }
      setEditingShipment(undefined);
      setShowForm(false);
      await refetchShipments(year, month ?? undefined);
    } catch (error) {
      console.error('Ошибка обновления отгрузки:', error);
      alert('Не удалось сохранить изменения. Проверьте консоль.');
    }
  };

  const handleDelete = async (id: number) => {
    await fetch(`${getBaseUrl()}/shipments/${id}`, { method: 'DELETE' });
    await refetchShipments(year, month ?? undefined);
  };

  const handleEdit = (shipment: Shipment) => {
    setEditingShipment(shipment);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingShipment(undefined);
  };

  const handleClientFilterChange = (value: string) => {
    setClientFilterLocal(value);
    if (value === '' && onClearClientFilter) {
      onClearClientFilter();
    }
  };

  const activeClientFilter = clientFilter || clientFilterLocal;

  const filtered = useMemo(() => {
    return shipments.filter(shipment => {
      const client = clients.find(c => c.id === shipment.clientId);

      const matchSearch =
        (client?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (shipment.notes || '').toLowerCase().includes(searchQuery.toLowerCase());

      const matchClient = activeClientFilter ? shipment.clientId === parseInt(activeClientFilter) : true;

      let matchProduct = true;
      if (productFilter) {
        matchProduct = shipment.items.some(item => String(item.productId) === productFilter);
      }

      const matchDateFrom = dateFrom ? new Date(shipment.date) >= new Date(dateFrom) : true;
      const matchDateTo = dateTo ? new Date(shipment.date) <= new Date(dateTo) : true;

      return matchSearch && matchClient && matchProduct && matchDateFrom && matchDateTo;
    });
  }, [shipments, clients, searchQuery, activeClientFilter, productFilter, dateFrom, dateTo]);

  const handleGenerateReport = () => {
    generateShipmentsReport({
      shipments: filtered,
      clients,
      products,
      filters: {
        searchQuery,
        clientFilter: activeClientFilter,
        dateFrom,
        dateTo,
        productFilter,
      },
    });
  };

  if (loading) return <div className="text-center py-8">Загрузка...</div>;

  return (
    <div className="space-y-6">
      <div ref={formRef}>
        {showForm && (
          <ShipmentForm
            onSubmit={editingShipment ? handleUpdate : handleAdd}
            onCancel={handleCancel}
            clients={clients}
            products={products}
            initialData={editingShipment}
          />
        )}
      </div>

      <ShipmentFilters
        clients={clients}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        clientFilter={activeClientFilter}
        onClientFilterChange={handleClientFilterChange}
        dateFrom={dateFrom}
        onDateFromChange={setDateFrom}
        dateTo={dateTo}
        onDateToChange={setDateTo}
        onGenerateReport={handleGenerateReport}
        year={year}
        onYearChange={onYearChange}
        month={month}
        onMonthChange={onMonthChange}
        periodLoading={periodLoading}
      />

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Отгрузки ({filtered.length})</h2>
        <Button onClick={() => setShowForm(true)} disabled={clients.length === 0 || products.length === 0}>
          Новая отгрузка
        </Button>
      </div>

      <ShipmentList
        shipments={filtered}
        clients={clients}
        products={products}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}
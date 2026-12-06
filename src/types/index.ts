// src/types/index.ts

export interface ChemicalProduct {
  id?: number;
  productId: number;
  ratePerHa: number;
  unit: 'л/га' | 'кг/га';
  treatmentId?: number;
  product?: {
    id: number;
    name: string;
    type: ProductType;
    unit: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
  };
}

// ДОБАВЛЕН ЭКСПОРТ Treatment (алиас для ChemicalTreatment)
export type Treatment = ChemicalTreatment;

export interface ChemicalTreatment {
  id: number;
  culture: CultureType;
  area: number;
  completed: boolean;
  dueDate: Date;
  actualDate?: Date;
  isTankMix: boolean;
  hasCompatibilityIssues?: boolean;
  compatibilityWarnings?: string;
  notes?: string;
  createdAt: Date;
  chemicalProducts: ChemicalProduct[];
}

export interface ProductInventory {
  id: number;
  name: string;
  type: ProductType;
  quantity: number;
  unit: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type InventoryUnit = 'кг' | 'л' | 'г' | 'мл' | 'уп' | 'шт';

export type CultureType = 
  | 'груша' | 'яблоко' | 'черешня' | 'слива' | 'томаты' 
  | 'картофель' | 'лук' | 'свекла' | 'морковь' | 'капуста' | 'другое';

export type ProductType = 
  | 'гербицид' | 'инсектицид' | 'фунгицид' | 'десикант' 
  | 'регулятор роста' | 'удобрение' | 'биопрепарат' | 'адъювант';

export interface TreatmentTimeline {
  culture: CultureType;
  treatments: Array<{
    id: number;
    date: Date;
    products: string[];
    type: ProductType | 'Баковая смесь';
    completed?: boolean;      
    isTankMix: boolean;
    tankMixTypes: ProductType[];
    notes?: string;
  }>;
}

export interface CultureStats {
  culture: CultureType;
  totalTreatments: number;
  completedTreatments: number;  
  plannedTreatments: number;
  lastTreatment?: Date | null;   
  nextTreatment: Date | null;
  productsUsed: string[];
  tankMixCount: number;
  tankMixTypes: ProductType[][];
}

export interface Vehicle {
  id: number;
  name: string;
  type: VehicleType;
  model?: string;
  year?: number;
  vin?: string;
  insuranceDate?: Date;
  roadLegalUntil?: Date; 
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MaintenanceRecord {
  id: number;
  vehicleId: number;
  vehicleName: string;
  date: Date;
  hours?: number;
  description: string;
  notes?: string;
  completed: boolean;
  actualDate?: Date;    
  createdAt: Date;
}

export type VehicleType = 
  | 'трактор'
  | 'комбайн'
  | 'грузовой автомобиль'
  | 'легковой автомобиль'
  | 'прицеп'
  | 'сельхозорудие'
  | 'другая техника';

export type MaintenanceType = 'Плановое ТО' | 'Внеплановый ремонт';

export interface CompatibilityRule {
  productType1: ProductType;
  productType2: ProductType;
  compatible: boolean;
  notes?: string;
}

export interface TankMixCompatibility {
  isCompatible: boolean;
  warnings: string[];
  errors: string[];
}

export const COMPATIBILITY_RULES: CompatibilityRule[] = [
  // Несовместимые комбинации
  { productType1: 'гербицид', productType2: 'регулятор роста', compatible: false, notes: 'Может вызвать фитотоксичность' },
  { productType1: 'фунгицид', productType2: 'биопрепарат', compatible: false, notes: 'Биопрепараты теряют эффективность' },
  { productType1: 'инсектицид', productType2: 'биопрепарат', compatible: false, notes: 'Гибель полезных микроорганизмов' },
  
  // Совместимые комбинации
  { productType1: 'фунгицид', productType2: 'инсектицид', compatible: true },
  { productType1: 'гербицид', productType2: 'адъювант', compatible: true },
  { productType1: 'удобрение', productType2: 'регулятор роста', compatible: true },
];

export interface Equipment {
  id: number;
  name: string;
  type: EquipmentType;
  model?: string;
  serialNumber?: string;
  verificationDate: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type EquipmentType = 
  | 'весы'
  | 'ph-метр'
  | 'термометр'
  | 'влагоанализатор'
  | 'анализатор'
  | 'дозатор'
  | 'другое';

export interface Client {
  id: number;
  name: string;
  phone?: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: number;
  name: string;
  unit: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ShipmentItem {
  id?: number;
  productId: number;
  product?: Product;
  quantity: number;
  returnQuantity?: number | null;
  pricePerUnit: number;
}

export interface Shipment {
  id: number;
  clientId: number;
  client?: Client;
  date: Date;
  notes?: string;
  items: ShipmentItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SummaryPendingTreatment {
  id: number;
  culture: CultureType;
  area: number;
  dueDate: string | null;
  isOverdue: boolean;
  products: string[];
}

export interface SummaryExpiredEquipment {
  id: number;
  name: string;
  type: EquipmentType;
  verificationDate: string;
  daysOverdue: number;
  notes: string | null;
}

export interface SummaryPendingMaintenance {
  id: number;
  vehicleId: number;
  vehicleName: string;
  date: string;
  description: string;
  isOverdue: boolean;
}

export interface SummaryResponse {
  pendingTreatments: SummaryPendingTreatment[];
  expiredEquipment: SummaryExpiredEquipment[];
  pendingMaintenance: SummaryPendingMaintenance[];
}
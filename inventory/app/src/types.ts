export type CubbyDivision =
  | 'single'
  | 'diag-slash'      // bottom-left to top-right (/): slots 'tl' and 'br'
  | 'diag-backslash'  // top-left to bottom-right (\): slots 'bl' and 'tr'
  | 'bins-2'          // 2 side-by-side sub-bins: slots 'b1', 'b2'
  | 'bins-3';         // 3 side-by-side sub-bins: slots 'b1', 'b2', 'b3'

export type SlotKey = 'full' | 'tl' | 'br' | 'bl' | 'tr' | 'b1' | 'b2' | 'b3';

export interface CubbyConfig {
  row: number; // 1-indexed from top
  col: number; // 1-indexed from left
  division: CubbyDivision;
}

export interface ShelfUnit {
  id: string;
  code: string; // e.g., 'A', 'B', 'C', 'D'
  name: string;
  shortName: string;
  description: string;
  rows: number;
  cols: number;
  aspectRatio: number; // width / height of a single cubby cell
  woodTone: 'warm' | 'dark';
  hasCinderBlocks?: boolean;
  cubbies: CubbyConfig[]; // overrides for non-'single' cubbies
}

export type OrderStatus = 'none' | 'ordered';

export interface InventoryItem {
  id: string;
  name: string;
  shortLabel: string; // compact label rendered inside the 2D bin
  unitId: string;
  row: number;
  col: number;
  slot: SlotKey;
  qty: number;
  minQty: number; // alert threshold (qty <= minQty => low)
  parQty: number; // order-up-to target
  category: 'Nozzles & Tips' | 'Plumbing & Fittings' | 'Burner & Electrical' | 'Safety & Gear' | 'Chemicals & Consumables' | 'Equipment Parts' | 'General';
  sku?: string;
  supplier?: string;
  notes?: string;
  askBeforeTaking?: boolean;
  orderStatus: OrderStatus;
  orderedQty?: number;
  orderedAt?: string;
}

export interface ActivityEntry {
  id: string;
  itemId: string;
  itemName: string;
  locationCode: string;
  action: 'take' | 'restock' | 'ordered' | 'received' | 'added' | 'edited';
  delta?: number;
  newQty?: number;
  user: string;
  timestamp: string;
}

export type OverlayMode = 'normal' | 'stock' | 'category';
export type AppTab = 'map' | 'reorder' | 'activity';
export type UserRole = 'Shop Owner' | 'Parts Clerk';

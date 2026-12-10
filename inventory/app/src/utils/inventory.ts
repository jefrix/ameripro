import { CubbyDivision, InventoryItem, ShelfUnit, SlotKey } from '../types';

export type StockLevel = 'empty' | 'ok' | 'low' | 'out' | 'ordered';

export function getItemStockLevel(item: InventoryItem): StockLevel {
  if (item.orderStatus === 'ordered') return 'ordered';
  if (item.qty <= 0) return 'out';
  if (item.qty <= item.minQty) return 'low';
  return 'ok';
}

export function getSlotStockLevel(items: InventoryItem[]): StockLevel {
  if (items.length === 0) return 'empty';
  // Priority: out > low > ordered > ok
  const levels = items.map(getItemStockLevel);
  if (levels.includes('out')) return 'out';
  if (levels.includes('low')) return 'low';
  if (levels.includes('ordered')) return 'ordered';
  return 'ok';
}

export function getCubbyDivision(unit: ShelfUnit, row: number, col: number): CubbyDivision {
  const found = unit.cubbies.find((c) => c.row === row && c.col === col);
  return found ? found.division : 'single';
}

export function getSlotsForDivision(division: CubbyDivision): SlotKey[] {
  switch (division) {
    case 'single':
      return ['full'];
    case 'diag-slash':
      return ['tl', 'br'];
    case 'diag-backslash':
      return ['tr', 'bl'];
    case 'bins-2':
      return ['b1', 'b2'];
    case 'bins-3':
      return ['b1', 'b2', 'b3'];
  }
}

export function formatSlotLabel(slot: SlotKey): string {
  switch (slot) {
    case 'full':
      return '';
    case 'tl':
      return 'Top-Left';
    case 'br':
      return 'Bottom-Right';
    case 'tr':
      return 'Top-Right';
    case 'bl':
      return 'Bottom-Left';
    case 'b1':
      return 'Bin 1';
    case 'b2':
      return 'Bin 2';
    case 'b3':
      return 'Bin 3';
  }
}

export function formatLocationCode(
  unit: ShelfUnit | undefined,
  row: number,
  col: number,
  slot: SlotKey
): string {
  const unitCode = unit ? unit.code : '?';
  const base = `${unitCode}-R${row}C${col}`;
  const slotText = formatSlotLabel(slot);
  return slotText ? `${base} (${slotText})` : base;
}

export function itemMatchesQuery(item: InventoryItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return false;
  return (
    item.name.toLowerCase().includes(q) ||
    item.shortLabel.toLowerCase().includes(q) ||
    item.category.toLowerCase().includes(q) ||
    (item.sku?.toLowerCase().includes(q) ?? false) ||
    (item.supplier?.toLowerCase().includes(q) ?? false) ||
    (item.notes?.toLowerCase().includes(q) ?? false)
  );
}

export const CATEGORY_COLORS: Record<InventoryItem['category'], { fill: string; stroke: string; badge: string }> = {
  'Nozzles & Tips': { fill: '#0ea5e9', stroke: '#38bdf8', badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40' },
  'Plumbing & Fittings': { fill: '#f59e0b', stroke: '#fbbf24', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
  'Burner & Electrical': { fill: '#a855f7', stroke: '#c084fc', badge: 'bg-purple-500/20 text-purple-300 border-purple-500/40' },
  'Safety & Gear': { fill: '#84cc16', stroke: '#a3e635', badge: 'bg-lime-500/20 text-lime-300 border-lime-500/40' },
  'Chemicals & Consumables': { fill: '#f97316', stroke: '#fb923c', badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40' },
  'Equipment Parts': { fill: '#14b8a6', stroke: '#2dd4bf', badge: 'bg-teal-500/20 text-teal-300 border-teal-500/40' },
  'General': { fill: '#64748b', stroke: '#94a3b8', badge: 'bg-slate-500/20 text-slate-300 border-slate-500/40' },
};

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Truck,
  X,
} from 'lucide-react';
import { InventoryItem, ShelfUnit } from '../types';
import { SelectedSlot } from './ShelfMap2D';
import {
  CATEGORY_COLORS,
  formatLocationCode,
  getItemStockLevel,
} from '../utils/inventory';

interface CubbyDrawerProps {
  selectedSlot: SelectedSlot | null;
  unit: ShelfUnit | undefined;
  items: InventoryItem[];
  onClose: () => void;
  onAdjustQty: (itemId: string, delta: number) => void;
  onMarkOrdered: (itemId: string, orderedQty: number) => void;
  onReceiveOrder: (itemId: string) => void;
  onAddItem: (item: Omit<InventoryItem, 'id' | 'orderStatus'>) => void;
}

export const CubbyDrawer: React.FC<CubbyDrawerProps> = ({
  selectedSlot,
  unit,
  items,
  onClose,
  onAdjustQty,
  onMarkOrdered,
  onReceiveOrder,
  onAddItem,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState(4);
  const [newMin, setNewMin] = useState(2);
  const [newPar, setNewPar] = useState(6);
  const [newSupplier, setNewSupplier] = useState('');

  if (!selectedSlot || !unit) return null;

  const locationCode = formatLocationCode(
    unit,
    selectedSlot.row,
    selectedSlot.col,
    selectedSlot.slot
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddItem({
      name: newName.trim(),
      shortLabel: newName.trim().slice(0, 14),
      unitId: selectedSlot.unitId,
      row: selectedSlot.row,
      col: selectedSlot.col,
      slot: selectedSlot.slot,
      qty: Math.max(0, newQty),
      minQty: Math.max(0, newMin),
      parQty: Math.max(1, newPar),
      category: 'General',
      supplier: newSupplier.trim() || undefined,
    });
    setNewName('');
    setNewSupplier('');
    setShowAddForm(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4">
      <div
        className="w-full sm:max-w-md max-h-[88vh] bg-slate-900 border-t sm:border border-slate-700/80 rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-800 bg-slate-900/95">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <MapPin className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100 leading-tight">{locationCode}</h3>
              <p className="text-xs text-slate-400">{unit.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto space-y-3">
          {items.length === 0 && !showAddForm ? (
            <div className="text-center py-8 px-4 border border-dashed border-slate-700 rounded-2xl">
              <Package className="w-9 h-9 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-300">This slot is empty</p>
              <p className="text-xs text-slate-500 mt-1">
                Add a part here to track its stock and reorder level.
              </p>
              <button
                onClick={() => setShowAddForm(true)}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Part Here
              </button>
            </div>
          ) : (
            items.map((item) => {
              const level = getItemStockLevel(item);
              const suggestedOrder = Math.max(1, item.parQty - item.qty);
              const catBadge = CATEGORY_COLORS[item.category].badge;

              return (
                <div
                  key={item.id}
                  className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-3"
                >
                  {/* Title + status */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-slate-100 text-sm sm:text-base leading-snug">
                        {item.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${catBadge}`}>
                          {item.category}
                        </span>
                        {item.sku && (
                          <span className="text-[11px] font-mono text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded">
                            {item.sku}
                          </span>
                        )}
                        {item.supplier && (
                          <span className="text-[11px] text-slate-400">• {item.supplier}</span>
                        )}
                      </div>
                    </div>

                    {level === 'out' && (
                      <span className="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40">
                        OUT
                      </span>
                    )}
                    {level === 'low' && (
                      <span className="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        LOW
                      </span>
                    )}
                    {level === 'ordered' && (
                      <span className="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40">
                        ORDERED
                      </span>
                    )}
                    {level === 'ok' && (
                      <span className="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        OK
                      </span>
                    )}
                  </div>

                  {/* Warning note */}
                  {(item.askBeforeTaking || item.notes) && (
                    <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                      <span>{item.notes || 'Ask before taking from this bin.'}</span>
                    </div>
                  )}

                  {/* Big touch-friendly quantity controls */}
                  <div className="flex items-center justify-between bg-slate-900 rounded-xl p-2 border border-slate-800">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onAdjustQty(item.id, -5)}
                        disabled={item.qty <= 0}
                        className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-xs font-bold text-slate-300 active:scale-95 transition"
                      >
                        -5
                      </button>
                      <button
                        onClick={() => onAdjustQty(item.id, -1)}
                        disabled={item.qty <= 0}
                        className="w-11 h-10 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 disabled:opacity-30 flex items-center justify-center text-red-300 active:scale-95 transition"
                        aria-label="Take 1"
                      >
                        <Minus className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="text-center px-2">
                      <div className="text-2xl font-extrabold text-white tabular-nums leading-none">
                        {item.qty}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        Min {item.minQty} • Par {item.parQty}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onAdjustQty(item.id, 1)}
                        className="w-11 h-10 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 flex items-center justify-center text-emerald-300 active:scale-95 transition"
                        aria-label="Add 1"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => onAdjustQty(item.id, 5)}
                        className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 active:scale-95 transition"
                      >
                        +5
                      </button>
                    </div>
                  </div>

                  {/* Order / Receive Action */}
                  {item.orderStatus === 'ordered' ? (
                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30">
                      <div className="flex items-center gap-2 text-xs text-blue-200">
                        <Truck className="w-4 h-4 text-blue-400 shrink-0" />
                        <span>
                          On order: <strong>+{item.orderedQty ?? suggestedOrder}</strong>
                        </span>
                      </div>
                      <button
                        onClick={() => onReceiveOrder(item.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold text-xs active:scale-95 transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Receive
                      </button>
                    </div>
                  ) : (
                    (level === 'low' || level === 'out') && (
                      <button
                        onClick={() => onMarkOrdered(item.id, suggestedOrder)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-semibold text-xs active:scale-98 transition"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Mark Ordered (+{suggestedOrder} to reach Par {item.parQty})
                      </button>
                    )
                  )}
                </div>
              );
            })
          )}

          {/* Quick Add Item Form */}
          {showAddForm && (
            <form
              onSubmit={handleCreate}
              className="bg-slate-950 border border-slate-700 rounded-2xl p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-200">Add Part to {locationCode}</h4>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
              </div>
              <input
                type="text"
                required
                placeholder="Part name (e.g. 1/4 in Brass Plug)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
              <div className="grid grid-cols-3 gap-2">
                <label className="text-[11px] text-slate-400">
                  Qty
                  <input
                    type="number"
                    min={0}
                    value={newQty}
                    onChange={(e) => setNewQty(Number(e.target.value))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </label>
                <label className="text-[11px] text-slate-400">
                  Min Alert
                  <input
                    type="number"
                    min={0}
                    value={newMin}
                    onChange={(e) => setNewMin(Number(e.target.value))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </label>
                <label className="text-[11px] text-slate-400">
                  Par Target
                  <input
                    type="number"
                    min={1}
                    value={newPar}
                    onChange={(e) => setNewPar(Number(e.target.value))}
                    className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
                  />
                </label>
              </div>
              <input
                type="text"
                placeholder="Supplier (optional)"
                value={newSupplier}
                onChange={(e) => setNewSupplier(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition"
              >
                Save Part
              </button>
            </form>
          )}

          {items.length > 0 && !showAddForm && (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full py-2 rounded-xl border border-dashed border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" /> Add another part to this slot
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

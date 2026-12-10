import React from 'react';
import { CheckCircle2, MapPin, ShoppingCart, Truck } from 'lucide-react';
import { InventoryItem, ShelfUnit } from '../types';
import { formatLocationCode, getItemStockLevel } from '../utils/inventory';

interface ReorderQueueProps {
  items: InventoryItem[];
  units: ShelfUnit[];
  onLocateItem: (item: InventoryItem) => void;
  onMarkOrdered: (itemId: string, orderedQty: number) => void;
  onReceiveOrder: (itemId: string) => void;
}

export const ReorderQueue: React.FC<ReorderQueueProps> = ({
  items,
  units,
  onLocateItem,
  onMarkOrdered,
  onReceiveOrder,
}) => {
  const needsOrdering = items.filter((it) => {
    const level = getItemStockLevel(it);
    return level === 'out' || level === 'low';
  });

  const onOrder = items.filter((it) => it.orderStatus === 'ordered');

  const getUnit = (unitId: string) => units.find((u) => u.id === unitId);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 pb-8">
      {/* Section 1: Needs Ordering */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-slate-100">
              Needs Reorder ({needsOrdering.length})
            </h2>
          </div>
          <span className="text-xs text-slate-400">Qty ≤ Min Alert</span>
        </div>

        {needsOrdering.length === 0 ? (
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-200">All stocked up!</p>
            <p className="text-xs text-slate-400 mt-0.5">No parts are below their reorder point.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {needsOrdering.map((item) => {
              const unit = getUnit(item.unitId);
              const loc = formatLocationCode(unit, item.row, item.col, item.slot);
              const orderQty = Math.max(1, item.parQty - item.qty);
              const isOut = item.qty <= 0;

              return (
                <div
                  key={item.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isOut
                            ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {isOut ? 'OUT OF STOCK' : 'LOW'}
                      </span>
                      <h3 className="text-sm font-semibold text-slate-100">{item.name}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                      <span>
                        Have <strong className="text-white">{item.qty}</strong> / Par{' '}
                        <strong className="text-slate-200">{item.parQty}</strong>
                      </span>
                      {item.sku && <span className="font-mono text-slate-300">{item.sku}</span>}
                      {item.supplier && <span>Supplier: {item.supplier}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onLocateItem(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition"
                      title={`Show ${loc} on shelf`}
                    >
                      <MapPin className="w-3.5 h-3.5 text-amber-400" />
                      {loc}
                    </button>
                    <button
                      onClick={() => onMarkOrdered(item.id, orderQty)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs active:scale-95 transition"
                    >
                      Order +{orderQty}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 2: On Order / Incoming */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-blue-400" />
            <h2 className="text-base font-bold text-slate-100">
              On Order / Incoming ({onOrder.length})
            </h2>
          </div>
          <span className="text-xs text-slate-400">Tap Receive when box arrives</span>
        </div>

        {onOrder.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800/70 rounded-2xl p-5 text-center text-xs text-slate-500">
            No pending orders right now.
          </div>
        ) : (
          <div className="space-y-2.5">
            {onOrder.map((item) => {
              const unit = getUnit(item.unitId);
              const loc = formatLocationCode(unit, item.row, item.col, item.slot);
              const incomingQty = item.orderedQty ?? Math.max(1, item.parQty - item.qty);

              return (
                <div
                  key={item.id}
                  className="bg-slate-900 border border-blue-500/30 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/40">
                        ORDERED +{incomingQty}
                      </span>
                      <h3 className="text-sm font-semibold text-slate-100">{item.name}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                      <span>Current Qty: {item.qty}</span>
                      {item.supplier && <span>Supplier: {item.supplier}</span>}
                      {item.orderedAt && <span>Ordered {item.orderedAt}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onLocateItem(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition"
                    >
                      <MapPin className="w-3.5 h-3.5 text-blue-400" />
                      {loc}
                    </button>
                    <button
                      onClick={() => onReceiveOrder(item.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 text-slate-950 font-bold text-xs active:scale-95 transition"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Receive (+{incomingQty})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

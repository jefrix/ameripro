import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Grid2x2,
  Layers,
  Search,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import {
  ActivityEntry,
  AppTab,
  InventoryItem,
  OverlayMode,
  UserRole,
} from './types';
import { INITIAL_ACTIVITY, INITIAL_ITEMS, SHELF_UNITS } from './data/seedData';
import { SelectedSlot, ShelfMap2D } from './components/ShelfMap2D';
import { CubbyDrawer } from './components/CubbyDrawer';
import { ReorderQueue } from './components/ReorderQueue';
import { ActivityLog } from './components/ActivityLog';
import {
  formatLocationCode,
  getItemStockLevel,
  itemMatchesQuery,
} from './utils/inventory';

const STORAGE_ITEMS_KEY = 'shop-shelf-inventory-items-v1';
const STORAGE_ACTIVITY_KEY = 'shop-shelf-inventory-activity-v1';

export default function App() {
  const [items, setItems] = useState<InventoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ITEMS_KEY);
      return saved ? JSON.parse(saved) : INITIAL_ITEMS;
    } catch {
      return INITIAL_ITEMS;
    }
  });

  const [activity, setActivity] = useState<ActivityEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ACTIVITY_KEY);
      return saved ? JSON.parse(saved) : INITIAL_ACTIVITY;
    } catch {
      return INITIAL_ACTIVITY;
    }
  });

  const [activeTab, setActiveTab] = useState<AppTab>('map');
  const [activeUnitId, setActiveUnitId] = useState<string>(SHELF_UNITS[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [overlayMode, setOverlayMode] = useState<OverlayMode>('normal');
  const [selectedSlot, setSelectedSlot] = useState<SelectedSlot | null>(null);
  const [userRole, setUserRole] = useState<UserRole>('Shop Owner');

  useEffect(() => {
    localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(STORAGE_ACTIVITY_KEY, JSON.stringify(activity));
  }, [activity]);

  const activeUnit = useMemo(
    () => SHELF_UNITS.find((u) => u.id === activeUnitId) ?? SHELF_UNITS[0],
    [activeUnitId]
  );

  // Search matches across all units
  const searchMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return items.filter((it) => itemMatchesQuery(it, searchQuery));
  }, [items, searchQuery]);

  // Auto-switch to the unit that has search matches if the current unit has none
  useEffect(() => {
    if (!searchQuery.trim() || searchMatches.length === 0) return;
    const currentUnitHasMatch = searchMatches.some((m) => m.unitId === activeUnitId);
    if (!currentUnitHasMatch) {
      setActiveUnitId(searchMatches[0].unitId);
    }
  }, [searchQuery, searchMatches, activeUnitId]);

  const lowCount = useMemo(
    () =>
      items.filter((it) => {
        const l = getItemStockLevel(it);
        return l === 'low' || l === 'out';
      }).length,
    [items]
  );

  const orderedCount = useMemo(
    () => items.filter((it) => it.orderStatus === 'ordered').length,
    [items]
  );

  const logActivity = (entry: Omit<ActivityEntry, 'id' | 'timestamp' | 'user'>) => {
    setActivity((prev) => [
      {
        ...entry,
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user: userRole,
        timestamp: new Date().toISOString(),
      },
      ...prev.slice(0, 49),
    ]);
  };

  const handleAdjustQty = (itemId: string, delta: number) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it;
        const nextQty = Math.max(0, it.qty + delta);
        const unit = SHELF_UNITS.find((u) => u.id === it.unitId);
        logActivity({
          itemId: it.id,
          itemName: it.name,
          locationCode: formatLocationCode(unit, it.row, it.col, it.slot),
          action: delta < 0 ? 'take' : 'restock',
          delta,
          newQty: nextQty,
        });
        return { ...it, qty: nextQty };
      })
    );
  };

  const handleMarkOrdered = (itemId: string, orderedQty: number) => {
    const today = new Date().toISOString().slice(0, 10);
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it;
        const unit = SHELF_UNITS.find((u) => u.id === it.unitId);
        logActivity({
          itemId: it.id,
          itemName: it.name,
          locationCode: formatLocationCode(unit, it.row, it.col, it.slot),
          action: 'ordered',
          delta: orderedQty,
          newQty: it.qty,
        });
        return {
          ...it,
          orderStatus: 'ordered',
          orderedQty,
          orderedAt: today,
        };
      })
    );
  };

  const handleReceiveOrder = (itemId: string) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it;
        const added = it.orderedQty ?? Math.max(1, it.parQty - it.qty);
        const nextQty = it.qty + added;
        const unit = SHELF_UNITS.find((u) => u.id === it.unitId);
        logActivity({
          itemId: it.id,
          itemName: it.name,
          locationCode: formatLocationCode(unit, it.row, it.col, it.slot),
          action: 'received',
          delta: added,
          newQty: nextQty,
        });
        return {
          ...it,
          qty: nextQty,
          orderStatus: 'none',
          orderedQty: undefined,
          orderedAt: undefined,
        };
      })
    );
  };

  const handleAddItem = (newItem: Omit<InventoryItem, 'id' | 'orderStatus'>) => {
    const created: InventoryItem = {
      ...newItem,
      id: `item-${Date.now()}`,
      orderStatus: 'none',
    };
    setItems((prev) => [...prev, created]);
    const unit = SHELF_UNITS.find((u) => u.id === created.unitId);
    logActivity({
      itemId: created.id,
      itemName: created.name,
      locationCode: formatLocationCode(unit, created.row, created.col, created.slot),
      action: 'added',
      newQty: created.qty,
    });
  };

  const handleLocateItem = (item: InventoryItem) => {
    setActiveUnitId(item.unitId);
    setActiveTab('map');
    setSearchQuery(item.shortLabel);
    setSelectedSlot({
      unitId: item.unitId,
      row: item.row,
      col: item.col,
      slot: item.slot,
    });
  };

  const handleResetDemo = () => {
    setItems(INITIAL_ITEMS);
    setActivity(INITIAL_ACTIVITY);
    localStorage.removeItem(STORAGE_ITEMS_KEY);
    localStorage.removeItem(STORAGE_ACTIVITY_KEY);
  };

  const selectedSlotItems = useMemo(() => {
    if (!selectedSlot) return [];
    return items.filter(
      (it) =>
        it.unitId === selectedSlot.unitId &&
        it.row === selectedSlot.row &&
        it.col === selectedSlot.col &&
        it.slot === selectedSlot.slot
    );
  }, [items, selectedSlot]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col pb-20 sm:pb-8">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <a
              href="../index.html"
              title="Back to Ameripro Operations"
              className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20"
            >
              <Grid2x2 className="w-4.5 h-4.5 text-slate-950" />
            </a>
            <div>
              <h1 className="text-sm sm:text-base font-bold leading-tight text-white">
                Shop Shelf Map
              </h1>
              <p className="text-[11px] text-slate-400">
                {items.length} parts • {lowCount} low • {orderedCount} on order
              </p>
            </div>
          </div>

          {/* Role Toggle (simulates Owner vs Parts Clerk phone) */}
          <button
            onClick={() =>
              setUserRole((r) => (r === 'Shop Owner' ? 'Parts Clerk' : 'Shop Owner'))
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-200 transition"
            title="Switch active user role for activity log"
          >
            <User className="w-3.5 h-3.5 text-amber-400" />
            <span>{userRole}</span>
          </button>
        </div>

        {/* Search Bar (always accessible on Map tab) */}
        {activeTab === 'map' && (
          <div className="max-w-4xl mx-auto px-3 sm:px-4 pb-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Where is it? Try "fuel filter", "o-rings", "thermocouple", "tips"...'
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Search result summary pills */}
            {searchQuery.trim() && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {searchMatches.length === 0 ? (
                  <span className="text-xs text-slate-400">
                    No parts matching "{searchQuery}"
                  </span>
                ) : (
                  <>
                    <span className="text-xs text-sky-300 font-medium">
                      {searchMatches.length} match{searchMatches.length > 1 ? 'es' : ''}:
                    </span>
                    {searchMatches.slice(0, 5).map((m) => {
                      const u = SHELF_UNITS.find((x) => x.id === m.unitId);
                      return (
                        <button
                          key={m.id}
                          onClick={() => {
                            setActiveUnitId(m.unitId);
                            setSelectedSlot({
                              unitId: m.unitId,
                              row: m.row,
                              col: m.col,
                              slot: m.slot,
                            });
                          }}
                          className="text-xs px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-500/40 text-sky-200 hover:bg-sky-500/30 transition"
                        >
                          {m.shortLabel} ({formatLocationCode(u, m.row, m.col, m.slot)})
                        </button>
                      );
                    })}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-4 pt-3 space-y-3">
        {activeTab === 'map' && (
          <>
            {/* Shelf Unit Switcher + Overlay Mode */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {SHELF_UNITS.map((unit) => {
                  const isActive = unit.id === activeUnitId;
                  const unitLow = items.filter((it) => {
                    if (it.unitId !== unit.id) return false;
                    const l = getItemStockLevel(it);
                    return l === 'low' || l === 'out';
                  }).length;
                  const unitMatches = searchQuery.trim()
                    ? searchMatches.filter((m) => m.unitId === unit.id).length
                    : 0;

                  return (
                    <button
                      key={unit.id}
                      onClick={() => setActiveUnitId(unit.id)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                        isActive
                          ? 'bg-amber-500/20 border-amber-500/60 text-amber-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <span>{unit.shortName}</span>
                      {unitMatches > 0 ? (
                        <span className="px-1.5 py-0.2 rounded-full bg-sky-500 text-slate-950 text-[10px] font-extrabold">
                          {unitMatches}
                        </span>
                      ) : (
                        unitLow > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-red-500/90 text-white text-[10px] font-bold">
                            {unitLow}
                          </span>
                        )
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Overlay mode pills */}
              <div className="inline-flex items-center self-start sm:self-auto bg-slate-900 border border-slate-800 rounded-xl p-0.5 text-[11px]">
                <Layers className="w-3.5 h-3.5 text-slate-500 mx-2" />
                {(['normal', 'stock', 'category'] as OverlayMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setOverlayMode(mode)}
                    className={`px-2.5 py-1 rounded-lg capitalize font-medium transition ${
                      overlayMode === mode
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive 2D Shelf */}
            <ShelfMap2D
              unit={activeUnit}
              items={items}
              searchQuery={searchQuery}
              overlayMode={overlayMode}
              selectedSlot={selectedSlot}
              onSelectSlot={(slot) => setSelectedSlot(slot)}
            />
          </>
        )}

        {activeTab === 'reorder' && (
          <ReorderQueue
            items={items}
            units={SHELF_UNITS}
            onLocateItem={handleLocateItem}
            onMarkOrdered={handleMarkOrdered}
            onReceiveOrder={handleReceiveOrder}
          />
        )}

        {activeTab === 'activity' && (
          <ActivityLog entries={activity} onResetDemo={handleResetDemo} />
        )}
      </main>

      {/* Bottom Mobile Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur-md border-t border-slate-800">
        <div className="max-w-md mx-auto grid grid-cols-3">
          <button
            onClick={() => setActiveTab('map')}
            className={`flex flex-col items-center justify-center py-2.5 gap-1 text-[11px] font-semibold transition ${
              activeTab === 'map' ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Grid2x2 className="w-5 h-5" />
            <span>Shelf Map</span>
          </button>

          <button
            onClick={() => setActiveTab('reorder')}
            className={`relative flex flex-col items-center justify-center py-2.5 gap-1 text-[11px] font-semibold transition ${
              activeTab === 'reorder' ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              {lowCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {lowCount}
                </span>
              )}
            </div>
            <span>To Order</span>
          </button>

          <button
            onClick={() => setActiveTab('activity')}
            className={`flex flex-col items-center justify-center py-2.5 gap-1 text-[11px] font-semibold transition ${
              activeTab === 'activity' ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span>Activity</span>
          </button>
        </div>
      </nav>

      {/* Cubby / Bin Detail Drawer */}
      <CubbyDrawer
        selectedSlot={selectedSlot}
        unit={SHELF_UNITS.find((u) => u.id === selectedSlot?.unitId)}
        items={selectedSlotItems}
        onClose={() => setSelectedSlot(null)}
        onAdjustQty={handleAdjustQty}
        onMarkOrdered={handleMarkOrdered}
        onReceiveOrder={handleReceiveOrder}
        onAddItem={handleAddItem}
      />
    </div>
  );
}

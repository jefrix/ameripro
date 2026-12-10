import React from 'react';
import { InventoryItem, OverlayMode, ShelfUnit, SlotKey } from '../types';
import {
  CATEGORY_COLORS,
  getCubbyDivision,
  getSlotStockLevel,
  itemMatchesQuery,
  StockLevel,
} from '../utils/inventory';

export interface SelectedSlot {
  unitId: string;
  row: number;
  col: number;
  slot: SlotKey;
}

interface ShelfMap2DProps {
  unit: ShelfUnit;
  items: InventoryItem[];
  searchQuery: string;
  overlayMode: OverlayMode;
  selectedSlot: SelectedSlot | null;
  onSelectSlot: (slot: SelectedSlot) => void;
}

const FRAME_PAD = 14;
const BOARD_THICKNESS = 8;

function getStockColors(level: StockLevel, overlayMode: OverlayMode, woodTone: 'warm' | 'dark') {
  const emptyFill = woodTone === 'dark' ? '#261a14' : '#3a2212';
  const normalFill = woodTone === 'dark' ? '#36261d' : '#52311b';

  if (overlayMode === 'stock') {
    switch (level) {
      case 'out':
        return { fill: '#7f1d1d', stroke: '#ef4444', dot: '#ef4444' };
      case 'low':
        return { fill: '#78350f', stroke: '#f59e0b', dot: '#f59e0b' };
      case 'ordered':
        return { fill: '#1e3a8a', stroke: '#60a5fa', dot: '#60a5fa' };
      case 'ok':
        return { fill: '#14532d', stroke: '#22c55e', dot: '#22c55e' };
      case 'empty':
        return { fill: emptyFill, stroke: '#475569', dot: null };
    }
  }

  // Normal mode: warm wood interior with clear status dot/accent
  switch (level) {
    case 'out':
      return { fill: '#5c1d1d', stroke: '#ef4444', dot: '#ef4444' };
    case 'low':
      return { fill: '#5c2e14', stroke: '#f59e0b', dot: '#f59e0b' };
    case 'ordered':
      return { fill: '#1e335c', stroke: '#60a5fa', dot: '#60a5fa' };
    case 'ok':
      return { fill: normalFill, stroke: '#8c5a34', dot: '#22c55e' };
    case 'empty':
      return { fill: emptyFill, stroke: '#52341e', dot: null };
  }
}

function truncateText(text: string, maxChars: number) {
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars - 1) + '…';
}

export const ShelfMap2D: React.FC<ShelfMap2DProps> = ({
  unit,
  items,
  searchQuery,
  overlayMode,
  selectedSlot,
  onSelectSlot,
}) => {
  const isSearching = searchQuery.trim().length > 0;

  // Compute clean SVG coordinate space
  const cellW = unit.cols === 1 ? 260 : unit.cols === 5 ? 148 : 132;
  const cellH = Math.round(cellW / unit.aspectRatio);

  const innerW = unit.cols * cellW + (unit.cols - 1) * BOARD_THICKNESS;
  const innerH = unit.rows * cellH + (unit.rows - 1) * BOARD_THICKNESS;
  const totalW = innerW + FRAME_PAD * 2;
  const cinderH = unit.hasCinderBlocks ? 42 : 0;
  const totalH = innerH + FRAME_PAD * 2 + cinderH;

  const woodOuter = unit.woodTone === 'dark' ? '#3d281c' : '#854d27';
  const woodBoard = unit.woodTone === 'dark' ? '#4d3324' : '#9c5d30';
  const woodHighlight = unit.woodTone === 'dark' ? '#5e402e' : '#b8733e';

  const unitItems = items.filter((it) => it.unitId === unit.id);

  const getSlotItems = (row: number, col: number, slot: SlotKey) =>
    unitItems.filter((it) => it.row === row && it.col === col && it.slot === slot);

  const renderSlotVisuals = (
    row: number,
    col: number,
    slot: SlotKey,
    x: number,
    y: number,
    w: number,
    h: number,
    polygonPoints?: string,
    labelOffset?: { dx: number; dy: number }
  ) => {
    const slotItems = getSlotItems(row, col, slot);
    const stockLevel = getSlotStockLevel(slotItems);
    const hasMatch = isSearching && slotItems.some((it) => itemMatchesQuery(it, searchQuery));
    const dimmed = isSearching && !hasMatch;

    const isSelected =
      selectedSlot?.unitId === unit.id &&
      selectedSlot.row === row &&
      selectedSlot.col === col &&
      selectedSlot.slot === slot;

    let { fill, stroke, dot } = getStockColors(stockLevel, overlayMode, unit.woodTone);

    if (overlayMode === 'category' && slotItems.length > 0) {
      const catColor = CATEGORY_COLORS[slotItems[0].category];
      fill = `${catColor.fill}44`;
      stroke = catColor.stroke;
    }

    const totalQty = slotItems.reduce((sum, it) => sum + it.qty, 0);
    const primaryItem = slotItems[0];
    const hasWarning = slotItems.some((it) => it.askBeforeTaking);

    const cx = x + w / 2 + (labelOffset?.dx ?? 0);
    const cy = y + h / 2 + (labelOffset?.dy ?? 0);
    const isNarrowBin = w < 65;

    return (
      <g
        key={`${row}-${col}-${slot}`}
        onClick={() => onSelectSlot({ unitId: unit.id, row, col, slot })}
        className="cursor-pointer transition-opacity duration-200"
        opacity={dimmed ? 0.22 : 1}
      >
        {/* Interactive clickable shape */}
        {polygonPoints ? (
          <polygon
            points={polygonPoints}
            fill={fill}
            stroke={hasMatch ? '#38bdf8' : isSelected ? '#fbbf24' : stroke}
            strokeWidth={hasMatch ? 3.5 : isSelected ? 3 : 1.2}
            className={hasMatch ? 'search-match-pulse' : ''}
          />
        ) : (
          <rect
            x={x}
            y={y}
            width={w}
            height={h}
            rx={4}
            fill={fill}
            stroke={hasMatch ? '#38bdf8' : isSelected ? '#fbbf24' : stroke}
            strokeWidth={hasMatch ? 3.5 : isSelected ? 3 : 1.2}
            className={hasMatch ? 'search-match-pulse' : ''}
          />
        )}

        {/* Cardboard bin front lip for sub-bins (matches the white labeled bins in photos!) */}
        {(slot === 'b1' || slot === 'b2' || slot === 'b3') && (
          <rect
            x={x + 2}
            y={y + h - 22}
            width={w - 4}
            height={20}
            rx={2}
            fill={hasMatch ? '#0284c7' : '#e2e8f0'}
            opacity={slotItems.length > 0 ? 0.92 : 0.25}
          />
        )}

        {/* Content label */}
        {primaryItem ? (
          <>
            {slot === 'b1' || slot === 'b2' || slot === 'b3' ? (
              <>
                {/* Quantity pill near top of bin */}
                <rect
                  x={x + w / 2 - 14}
                  y={y + 8}
                  width={28}
                  height={18}
                  rx={9}
                  fill={dot ?? '#334155'}
                  opacity={0.95}
                />
                <text
                  x={x + w / 2}
                  y={y + 20.5}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {totalQty}
                </text>
                {/* Bin label on the white cardboard front */}
                <text
                  x={x + w / 2}
                  y={y + h - 9}
                  textAnchor="middle"
                  fontSize={isNarrowBin ? '7.5' : '9'}
                  fontWeight="700"
                  fill={hasMatch ? '#ffffff' : '#991b1b'}
                >
                  {truncateText(primaryItem.shortLabel, isNarrowBin ? 9 : 13)}
                </text>
              </>
            ) : (
              <>
                {/* Standard or diagonal cubby label */}
                <text
                  x={cx}
                  y={cy - (polygonPoints ? 2 : 6)}
                  textAnchor="middle"
                  fontSize={polygonPoints ? '9.5' : '11.5'}
                  fontWeight="700"
                  fill="#f8fafc"
                >
                  {truncateText(primaryItem.shortLabel, polygonPoints ? 10 : 16)}
                </text>
                {slotItems.length > 1 && (
                  <text
                    x={cx}
                    y={cy + 8}
                    textAnchor="middle"
                    fontSize="9"
                    fill="#cbd5e1"
                  >
                    +{slotItems.length - 1} more
                  </text>
                )}
                {/* Quantity badge */}
                <g transform={`translate(${cx - 18}, ${cy + (polygonPoints ? 5 : 10)})`}>
                  <rect
                    width={36}
                    height={17}
                    rx={8.5}
                    fill={dot ?? '#475569'}
                    opacity={0.95}
                  />
                  <text
                    x={18}
                    y={12}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#0f172a"
                  >
                    {stockLevel === 'ordered' ? `ORD` : `×${totalQty}`}
                  </text>
                </g>
              </>
            )}

            {/* Warning star / exclamation for "Ask before taking" */}
            {hasWarning && (
              <circle cx={x + w - 7} cy={y + 7} r={4.5} fill="#ef4444" stroke="#fff" strokeWidth={1} />
            )}
          </>
        ) : (
          <text
            x={cx}
            y={cy + 3}
            textAnchor="middle"
            fontSize="9.5"
            fill="#94a3b8"
            opacity={0.45}
          >
            Empty
          </text>
        )}
      </g>
    );
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="w-full max-w-2xl bg-slate-900/80 border border-slate-800 rounded-2xl p-2.5 sm:p-4 shadow-2xl">
        {/* Unit Header */}
        <div className="flex items-center justify-between mb-2.5 px-1">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Unit {unit.code}
              </span>
              <h2 className="text-sm sm:text-base font-semibold text-slate-100">{unit.name}</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{unit.description}</p>
          </div>
          <div className="text-right text-[11px] text-slate-400 hidden sm:block">
            Tap any cubby or bin to inspect
          </div>
        </div>

        {/* 2D SVG Shelf Drawing */}
        <div className="w-full overflow-x-auto flex justify-center">
          <svg
            viewBox={`0 0 ${totalW} ${totalH}`}
            className="w-full h-auto max-h-[62vh] select-none"
            style={{ maxWidth: unit.cols === 1 ? '300px' : '100%' }}
            role="img"
            aria-label={`2D interactive map of ${unit.name}`}
          >
            {/* Outer Wooden Cabinet Frame */}
            <rect
              x={0}
              y={0}
              width={totalW}
              height={totalH - cinderH}
              rx={8}
              fill={woodOuter}
              stroke={woodHighlight}
              strokeWidth={2}
            />

            {/* Shelf Interior Backing */}
            <rect
              x={FRAME_PAD - 2}
              y={FRAME_PAD - 2}
              width={innerW + 4}
              height={innerH + 4}
              rx={3}
              fill={woodBoard}
            />

            {/* Render each cubby cell */}
            {Array.from({ length: unit.rows }).map((_, rIdx) => {
              const row = rIdx + 1;
              return Array.from({ length: unit.cols }).map((__, cIdx) => {
                const col = cIdx + 1;
                const x = FRAME_PAD + cIdx * (cellW + BOARD_THICKNESS);
                const y = FRAME_PAD + rIdx * (cellH + BOARD_THICKNESS);
                const division = getCubbyDivision(unit, row, col);

                return (
                  <g key={`cubby-${row}-${col}`}>
                    {division === 'single' &&
                      renderSlotVisuals(row, col, 'full', x, y, cellW, cellH)}

                    {division === 'bins-2' && (
                      <>
                        {renderSlotVisuals(row, col, 'b1', x, y, (cellW - 4) / 2, cellH)}
                        {renderSlotVisuals(
                          row,
                          col,
                          'b2',
                          x + (cellW - 4) / 2 + 4,
                          y,
                          (cellW - 4) / 2,
                          cellH
                        )}
                      </>
                    )}

                    {division === 'bins-3' && (
                      <>
                        {renderSlotVisuals(row, col, 'b1', x, y, (cellW - 8) / 3, cellH)}
                        {renderSlotVisuals(
                          row,
                          col,
                          'b2',
                          x + (cellW - 8) / 3 + 4,
                          y,
                          (cellW - 8) / 3,
                          cellH
                        )}
                        {renderSlotVisuals(
                          row,
                          col,
                          'b3',
                          x + ((cellW - 8) / 3 + 4) * 2,
                          y,
                          (cellW - 8) / 3,
                          cellH
                        )}
                      </>
                    )}

                    {division === 'diag-slash' && (
                      <>
                        {renderSlotVisuals(
                          row,
                          col,
                          'tl',
                          x,
                          y,
                          cellW,
                          cellH,
                          `${x},${y} ${x + cellW},${y} ${x},${y + cellH}`,
                          { dx: -cellW * 0.18, dy: -cellH * 0.18 }
                        )}
                        {renderSlotVisuals(
                          row,
                          col,
                          'br',
                          x,
                          y,
                          cellW,
                          cellH,
                          `${x + cellW},${y} ${x + cellW},${y + cellH} ${x},${y + cellH}`,
                          { dx: cellW * 0.18, dy: cellH * 0.18 }
                        )}
                        {/* Wooden diagonal board */}
                        <line
                          x1={x}
                          y1={y + cellH}
                          x2={x + cellW}
                          y2={y}
                          stroke={woodHighlight}
                          strokeWidth={5}
                          pointerEvents="none"
                        />
                      </>
                    )}

                    {division === 'diag-backslash' && (
                      <>
                        {renderSlotVisuals(
                          row,
                          col,
                          'tr',
                          x,
                          y,
                          cellW,
                          cellH,
                          `${x},${y} ${x + cellW},${y} ${x + cellW},${y + cellH}`,
                          { dx: cellW * 0.18, dy: -cellH * 0.18 }
                        )}
                        {renderSlotVisuals(
                          row,
                          col,
                          'bl',
                          x,
                          y,
                          cellW,
                          cellH,
                          `${x},${y} ${x + cellW},${y + cellH} ${x},${y + cellH}`,
                          { dx: -cellW * 0.18, dy: cellH * 0.18 }
                        )}
                        {/* Wooden diagonal board */}
                        <line
                          x1={x}
                          y1={y}
                          x2={x + cellW}
                          y2={y + cellH}
                          stroke={woodHighlight}
                          strokeWidth={5}
                          pointerEvents="none"
                        />
                      </>
                    )}

                    {/* Subtle coordinate stamp in top-left corner of cubby */}
                    <text
                      x={x + 4}
                      y={y + 10}
                      fontSize="8"
                      fontWeight="600"
                      fill="#cbd5e1"
                      opacity={0.45}
                      pointerEvents="none"
                    >
                      R{row}C{col}
                    </text>
                  </g>
                );
              });
            })}

            {/* Cinder blocks under Parts Rack (just like in photos 3 & 4!) */}
            {unit.hasCinderBlocks && (
              <g transform={`translate(0, ${totalH - cinderH})`}>
                {[FRAME_PAD + 28, totalW * 0.48, totalW - FRAME_PAD - 88].map((bx, i) => (
                  <g key={i} transform={`translate(${bx}, 2)`}>
                    <rect width={60} height={36} rx={3} fill="#64748b" stroke="#94a3b8" strokeWidth={1.5} />
                    <rect x={8} y={8} width={18} height={20} rx={2} fill="#334155" />
                    <rect x={34} y={8} width={18} height={20} rx={2} fill="#334155" />
                  </g>
                ))}
              </g>
            )}
          </svg>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 mt-3 pt-2.5 border-t border-slate-800/80 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Stocked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Low Stock
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Out of Stock
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-400" /> Ordered
          </span>
        </div>
      </div>
    </div>
  );
};

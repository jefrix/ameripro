# Ameripro Shop Shelf Inventory

Mobile-first interactive 2D shelf inventory built with **React + TypeScript + Vite + Tailwind CSS + SVG**.
Served from the ameripro site at `/inventory/`.

## Features
- **Interactive 2D Shelf Map**: All 4 shop units (`Parts Rack 5×4`, `Tall Left 4×5`, `Tall Right 4×5`, `Narrow 1×6`), including diagonal cubby dividers, multi-bin cubbies, and cinder-block base.
- **Where Is It? Search**: Searches part names, SKUs, suppliers and notes, switches to the right unit and pulses matching cubbies/bins.
- **Stock Overlays**: `Normal`, `Stock` (green/amber/red/blue) and `Category` views.
- **Quick Take / Restock**: Tap any cubby or sub-bin for `-1`, `+1`, `-5`, `+5` and reorder controls.
- **Reorder Queue (`To Order`)**: Lists parts at or below their minimum, tracks `Ordered` status, and updates stock on `Receive`.
- **Activity Log**: Every adjustment by role (`Shop Owner` / `Parts Clerk`), saved in the browser's `localStorage`.

## Layout
- `inventory/app/` — source (this folder)
- `inventory/index.html`, `inventory/assets/` — built site that GitHub Pages serves. Generated; don't edit by hand.

## Develop and rebuild
```bash
cd inventory/app
npm install
npm run dev      # local dev server
npm run build    # rewrites ../index.html and ../assets/
```
Commit the source changes and the rebuilt `inventory/index.html` + `inventory/assets/` together.

## Next steps (multi-device sync)
Stock currently lives only in each phone/tablet's browser. To share one live inventory between devices,
connect a backend such as Supabase to replace `localStorage`, then add login for the owner and parts clerk.

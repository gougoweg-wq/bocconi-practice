# vendor/

Third-party files used at runtime by `js/pdf.js` (PDF export). Loaded lazily, only when a PDF is generated.

| File | Source | Version | Licence |
|------|--------|---------|---------|
| `jspdf.umd.min.js` | npm `jspdf` (`dist/jspdf.umd.min.js`) | 4.2.1 | MIT (`LICENSE-jspdf.txt`) |
| `fonts/DejaVuSans.ttf`, `fonts/DejaVuSans-Bold.ttf` | npm `dejavu-fonts-ttf` (`ttf/`) | 2.37.3 | Bitstream Vera / DejaVu free licence, redistribution allowed (`fonts/LICENSE-DejaVu.txt`) |

DejaVu Sans covers Cyrillic and the maths symbols used by the generators (− √ π ² ³ ≤ ≥ ≠ ∪ ∩ ∅ ₂ ...).
SVG figures are drawn by a small built-in renderer in `js/pdf.js`, so svg2pdf.js is not needed.
Update: `npm pack jspdf dejavu-fonts-ttf`, copy the files above, re-run `node tools/smoke-pdf.js <outDir>`.

## Supabase client

| File | Source | Version | Licence |
|------|--------|---------|---------|
| `supabase.js` | npm `@supabase/supabase-js` (`dist/umd/supabase.js`, self-contained, defines global `supabase`) | 2.120.0 | MIT (`LICENSE-supabase.txt`) |

Loaded by `index.html` before `js/store-supabase.js`. Update: `npm pack @supabase/supabase-js`, copy `dist/umd/supabase.js`.

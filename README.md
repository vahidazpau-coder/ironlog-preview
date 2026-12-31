# IronLog web preview 0.7
Independent mobile-first workout and nutrition tracker. Logs remain on-device in localStorage (the version 0.1 storage key is retained). Export regularly.
- 23 starter routines across categories and 127 built-in movements, with optional extended catalogue.
- 126 approximate typical food reference entries per 100 g; calories, protein, total carbohydrates, fat and dietary fibre. Values are rounded estimates, not individually verified branded foods. References: USDA FoodData Central (https://fdc.nal.usda.gov/), Australian Food Composition Database (https://www.foodstandards.gov.au/science-data/food-nutrient-databases/afcd).
- Body scan extraction: Evolt report layout and OKOK image-table OCR using Mozilla PDF.js and Tesseract.js, on-device. Review each date and measurement before saving; other formats may require manual entry. OCR first use downloads public engine assets.
- Sleep and recovery check-ins, manual heart rate and HRV, sleep averages/history, optional sleep goal, and self-report-based recovery suggestions.
- Volume, repetitions, duration and individual exercise trends.
- No live Apple Watch or Apple Health access. Manual session summary values only.

## third-party materials
Exercise animations (unchanged local copies) and extended data from Open Exercises Dataset by Laurent Wu, https://github.com/laurentwu/open-exercises-dataset, licensed CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Display categories adapted. Not all movements have an animation. External technique search results are not individually vetted.
PDF.js 5.6.205 from Mozilla, Apache 2.0 license included in vendor/PDFJS-LICENSE.txt. Tesseract.js 7.0.0 and Tesseract.js-core (Apache 2.0) and English traineddata from Debian, licenses in vendor/ocr.

- 0.4: Same-scanner body-composition dashboard with period selection, changes in kg / percentage points and line charts; no cross-device trend. On-device Apple Health export.zip / export.xml sleep import (last 30/90/365 days, XML limit 250 MB). Overlapping asleep intervals are unioned; in-bed and awake excluded. Only daily sleep totals are saved. Auto-sync requires native HealthKit.

- 0.5: all recorded dates and all scanners shown by default; separate device-specific lines, scrollable every-date axis, per-metric table and counts. Multi-reading PDFs can be confirmed and saved as a batch; existing same-date records preserved.

- 0.6: drinks measured in mL, protein powders in grams, shake recipe builder with editable scoop size and ingredient totals, and label-based per-100 mL/g or per-serving calculations accepting kcal or kJ. Beverage values are intentionally rough estimates; exact brands differ. Powder ranges informed by Australian manufacturer nutrition labels; generic juice/milk entries are not verified individual brands.

- 0.7: supplement amount tracking (g/mg), expanded protein powder types and mass-gainer rough reference; supplement totals track ingested product amounts, not suggested serving amounts. Isolated/free amino acid products do not count toward dietary protein. Unknown nutrient values are not assumed to be zero; mixed shake subtotals retain the known component amounts. Per-ingredient package-label overrides support kJ/kcal.

## v0.8 Live workout
Planned sets, editable load/reps/time and optional RPE, explicit completion and undo, elapsed and per-exercise rest timers, previous loads, exercise notes and history, swaps, reordering, and paired supersets. Only completed sets contribute to history and progression; reusable routines preserve the planned set template. Legacy logged sets remain completed.

## v0.9 Five-day training plan
Upper/lower plus push/pull/legs, with two rest days, rep ranges and RPE targets, exercise-specific rest, local weekly progress, and reviewable prescriptions. No personal workout logs or loads are published.

## v1.0 Coach, profile and muscle map
User-controlled ChatGPT prompt copy/open handoff (no embedded AI API), local JSON plan validation/import, profile photo and adaptive themes, interactive original front/back schematic of weekly direct exercise sets with approximate indirect exposure, weekly insights, full JSON and category-specific CSV save/share exports. No personal data uploaded by the preview.

## v1.1 Advanced preview
Opt-in history/RPE-based progression, PRs, flexible weekly calendar, alternative exercise suggestions, plate and dictated/typed set entry, editable local progress photos, weekly report and check-in readiness, nutrition label OCR and user-reviewed ChatGPT/photo and product barcode lookup, scan training context, rotatable schematic 3D map, encrypted local backup and restore, foreground reminders and calendar file export. Apple Watch, live HealthKit, Live Activities, automatic cloud sync, direct AI/photo recognition need the native app or a secure service; not enabled in this static preview.

## v1.1.1 — My gym plan
The included five-day weekly routine can be pinned to My routines on each device. The #my-plan link opens and pins it without creating duplicate routines or modifying existing calendars, completed sessions or active workouts. No personal data is included in the link.

## v1.1.2 — PDF import/export and barcode scanning
PDF.js legacy build for browser compatibility, validated OKOK row extraction tolerant of imperfect headings, original on-device EAN-13/EAN-8/UPC-A reader, barcode product lookup with Open Food Facts (community data), and direct local PDF/CSV export of confirmed body readings. The photo and scan documents used for testing are private and are not part of this repository. Fresh Berry Co blackberries product name and pack weight come from its packaging; nutrient values are typical estimates, not a brand laboratory analysis.

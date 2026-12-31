# IronLog web preview 0.2
Independent mobile-first workout and nutrition tracker. Logs remain on-device in localStorage (the version 0.1 storage key is retained). Export regularly.
- 23 starter routines across categories and 127 built-in movements, with optional extended catalogue.
- 126 approximate typical food reference entries per 100 g; calories, protein, total carbohydrates, fat and dietary fibre. Values are rounded estimates, not individually verified branded foods. References: USDA FoodData Central (https://fdc.nal.usda.gov/), Australian Food Composition Database (https://www.foodstandards.gov.au/science-data/food-nutrient-databases/afcd).
- Body scanner PDF text parsing on device using Mozilla PDF.js; user must review measurements. Photo-only scans and unusual formats fall back to manual entry.
- Volume, repetitions, duration and individual exercise trends.
- No live Apple Watch or Apple Health access. Manual session summary values only.

## third-party materials
Exercise animations (unchanged local copies) and extended data from Open Exercises Dataset by Laurent Wu, https://github.com/laurentwu/open-exercises-dataset, licensed CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Display categories adapted. Not all movements have an animation. External technique search results are not individually vetted.
PDF.js 5.6.205 from Mozilla, Apache 2.0 license included in vendor/PDFJS-LICENSE.txt.

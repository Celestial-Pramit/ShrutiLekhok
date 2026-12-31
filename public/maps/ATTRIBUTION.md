# Bangladesh ADM2 District Boundaries Attribution

- **File:** `public/maps/bangladesh-adm2.geojson` (simplified geometry, 64 districts)
- **Dataset:** geoBoundaries gbOpen `BGD` ADM2 (`BGD-ADM2-16705992`, boundary year 2020)
- **Source API:** https://www.geoboundaries.org/api/current/gbOpen/BGD/ADM2/
- **Original Data Source:** Bangladesh Bureau of Statistics (BBS), OCHA ROAP — https://data.humdata.org/dataset/administrative-boundaries-of-bangladesh-as-of-2015
- **Licence:** Creative Commons Attribution 3.0 Intergovernmental Organisations (CC BY 3.0 IGO)
- **Attribution note:** Boundary polygons are bundled locally under `public/maps/` so normal runtime operation requires zero external map tile or mapping API requests. District identifiers are normalized to ShrutiLekhok's application codes in `lib/heatmap/districts.ts` (not government geocodes).

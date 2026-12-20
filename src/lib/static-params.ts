// ── Static enumeration registry (static conversion, 20 Dec 2026) ───────
// The ONLY places that prerender. Quality gate (Sayyed's ruling): built
// countries only — never enumerate ~198 thin country shells. Cities =
// 5 snapshot DB cities (Lahore, Karachi, Islamabad, Multan, Peshawar)
// + baked Faisalabad/Rawalpindi families that exist on the live site.
// Adding a place here is a deliberate publish act.

export const BUILT_COUNTRIES = ['pakistan'] as const;

export const BUILT_PROVINCES: { country: string; province: string }[] = [
  { country: 'pakistan', province: 'punjab' },
  { country: 'pakistan', province: 'sindh' },
  { country: 'pakistan', province: 'khyber-pakhtunkhwa' },
  { country: 'pakistan', province: 'islamabad-capital-territory' },
];

export const BUILT_CITIES: { country: string; province: string; city: string }[] = [
  { country: 'pakistan', province: 'punjab', city: 'lahore' },
  { country: 'pakistan', province: 'sindh', city: 'karachi' },
  { country: 'pakistan', province: 'islamabad-capital-territory', city: 'islamabad' },
  { country: 'pakistan', province: 'punjab', city: 'faisalabad' },
  { country: 'pakistan', province: 'punjab', city: 'rawalpindi' },
  { country: 'pakistan', province: 'punjab', city: 'multan' },
  { country: 'pakistan', province: 'khyber-pakhtunkhwa', city: 'peshawar' },
];

export const countryParams = () => BUILT_COUNTRIES.map((country) => ({ country }));
export const provinceParams = () => BUILT_PROVINCES.map((p) => ({ ...p }));
export const cityParams = () => BUILT_CITIES.map((c) => ({ ...c }));

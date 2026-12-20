// Ocean keyword FAQs (research-add, 20 Dec 2026). Extra visible
// Q&A for the two oceans with keyword clusters on the 30 Nov 2026
// priority sheet: Black Sea (33 WIN) and Arabian Sea (9 WIN).
// Answers use only facts already sourced on each ocean's own page
// (Wikidata/Wikipedia records in src/lib/oceans.ts). Species-name
// searches that share the words "black sea" (black sea hare, slug,
// turtle, nettle and similar animal names) are deliberately not
// answered here; they are animal intent, not sea intent, and are
// listed as skipped in the research-add report.

export interface OceanKeywordFaq {
  q: string;
  a: string;
}

const BLACK_SEA: OceanKeywordFaq[] = [
  {
    q: 'Where is the Black Sea located?',
    a: 'The Black Sea is located between Europe and Asia, east of the Balkans, south of the East European Plain, west of the Caucasus and north of Anatolia. Six countries have a Black Sea coastline: Bulgaria, Georgia, Romania, Russia, Turkey and Ukraine. On the map above it sits inland of the Mediterranean, connected to it through the Bosporus and the Dardanelles.',
  },
  {
    q: 'Why is the Black Sea called the Black Sea?',
    a: 'No single origin for the name is proven. Explanations include the dark, stormy appearance of the sea in winter, and the black, oxygen-free deep layer that fills most of its volume. The name is old and was used by the Ottoman Turks as Karadeniz, literally black sea, long before modern oceanography measured the anoxic depths.',
  },
  {
    q: 'Is the Black Sea a lake?',
    a: 'No, the Black Sea is a marginal sea, not a lake. It covers 436,400 square kilometres and connects to the Sea of Marmara and the Aegean through the Bosporus and the Dardanelles, with an annual net outflow of about 300 cubic kilometres of water. To the north, the Kerch Strait connects it to the Sea of Azov.',
  },
  {
    q: 'Is the Black Sea salt water?',
    a: 'Yes, the Black Sea is salt water, but it is less salty than the open ocean because great rivers, principally the Danube, Dnieper and Dniester, pour fresh water into it. Denser, saltier water from the Aegean flows in underneath the fresher surface layer, which is why the deep water does not mix and stays anoxic.',
  },
  {
    q: 'Why is the Black Sea so dangerous?',
    a: 'The Black Sea has a reputation for sudden winter storms, and its deep water is anoxic, holding hydrogen sulfide below about 150 metres, so the depths cannot support most marine life. That same oxygen-free layer preserves ancient shipwrecks in remarkable condition. For shipping, the enclosed basin and storm seasons are the practical hazards.',
  },
  {
    q: 'Are there sharks in the Black Sea?',
    a: 'Yes, small shark species live in the Black Sea, most commonly the spiny dogfish, along with small catsharks. There are no large predatory sharks of the kind found in tropical oceans, and shark attacks in the Black Sea are extremely rare. The low salinity and cold winters limit which species can live there.',
  },
  {
    q: 'What are the main Black Sea ports?',
    a: 'Important Black Sea ports include Odesa and Sevastopol in Ukraine, Constanta in Romania, Varna and Burgas in Bulgaria, Istanbul, Samsun and Trabzon in Turkey, Batumi and Poti in Georgia, and Sochi, Novorossiysk and Kerch in Russia. Odesa is the best known Ukrainian port on the Black Sea, on its northwestern coast.',
  },
  {
    q: 'What is Turkey\u2019s Black Sea coast like?',
    a: 'Turkey\u2019s Black Sea coast runs along the north of Anatolia, where the Pontic Mountains rise steeply from the shore. Its main ports are Samsun, Trabzon and Sinop, and the coast is greener and wetter than Turkey\u2019s Mediterranean shore. Istanbul sits at the southwestern corner, where the Bosporus connects the Black Sea to the Sea of Marmara.',
  },
  {
    q: 'Can you visit Black Sea beaches and cruises?',
    a: 'Yes, the Black Sea coasts of Bulgaria, Romania, Turkey and Georgia have established beach resorts, and cruise ships call at ports such as Istanbul, Constanta, Varna, Batumi and Trabzon. The pictures in the gallery on this page show the sea and its shores; conditions today, waves and coastal weather, are in the live panel at the top.',
  },
];

const ARABIAN_SEA: OceanKeywordFaq[] = [
  {
    q: 'Where is the Arabian Sea located?',
    a: 'The Arabian Sea is located in the northwestern Indian Ocean, bounded by the Arabian Peninsula and the Gulf of Aden in the west, the Gulf of Oman and Iran in the northwest, Pakistan in the north, India in the east, and Somalia in the southwest. On a world map it sits between Arabia, Pakistan and India, above the equator.',
  },
  {
    q: 'What is the North Arabian Sea?',
    a: 'The North Arabian Sea is the northern part of the sea along the coasts of Pakistan and Iran, including the waters off Karachi and the Indus delta. It is the part of the Arabian Sea closest to Pakistan, which is why weather and cyclone reports for Karachi refer to conditions in the north Arabian Sea.',
  },
  {
    q: 'Which gulfs connect to the Arabian Sea?',
    a: 'Two great gulfs open off the Arabian Sea. In the northwest, the Gulf of Oman leads to the Persian Gulf between Iran and the Arabian Peninsula. In the west, the Gulf of Aden connects through the strait of Bab-el-Mandeb to the Red Sea. Both are arms of the same northwestern Indian Ocean system.',
  },
];

export function oceanKeywordFaqs(slug: string): OceanKeywordFaq[] {
  if (slug === 'black-sea') return BLACK_SEA;
  if (slug === 'arabian-sea') return ARABIAN_SEA;
  return [];
}

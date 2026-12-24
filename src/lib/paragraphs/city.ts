/**
 * SEO paragraph generators — WorldCityHub City Main Page
 * 
 * TWO paragraphs per section: para_before (above data) + para_after (below data)
 * Target: 13 sections × ~250 words × 2 = 3,200+ words per city page
 * All paragraphs use real live data variables for genuine uniqueness per city.
 */

const MONTHS = ["January","February","March","April","May","June",
                 "July","August","September","October","November","December"];

function now() {
  const d = new Date();
  return { month: MONTHS[d.getMonth()], year: d.getFullYear() };
}

// ─── 1. CITY INTRO ────────────────────────────────────────────────────────────

export function generateCityIntro(
  city: string, country: string, province: string,
  population: string, wikiExtract: string
): string {
  const { month, year } = now();
  const extract = wikiExtract
    ? wikiExtract.split(". ").slice(0, 3).join(". ") + "."
    : `${city} is a city in ${province}, ${country}.`;
  return `${city} is in ${province}, ${country}. ${extract} The district population figure for ${city} is ${population} (district-level, not only the built-up city). As of ${month} ${year}, this page brings together ${city}'s live weather, today's prayer times, current gold and currency rates, news, events and economic data, with each figure's source named where it is shown.`;
}

export function generateCityIntroAfter(
  city: string, country: string, province: string
): string {
  const { month, year } = now();
  return `${city}'s location in ${province} shapes its daily life: its weather, its prayer times, its markets and the news that matters locally. In ${month} ${year} this page tracks those everyday facts in one place for residents, visitors and anyone following ${city} from further away, and it labels district-level figures as district figures wherever they appear.`;
}

// ─── 2. WEATHER ───────────────────────────────────────────────────────────────

export function generateWeatherParagraph(
  city: string, temp: number | null, feelsLike: number | null,
  humidity: number | null, description: string | null, windSpeed: number | null
): string {
  const { month, year } = now();
  if (!temp) {
    return `${city}'s weather in ${month} ${year} reflects the seasonal patterns typical of its geographic region. The city's climate shapes daily life for millions of residents, from the clothes they wear to the time they step outside and the routes they take across the city. Knowing ${city}'s current weather conditions in advance helps you plan the day, from the morning commute to an evening out. The live weather snapshot on this page shows today's temperature, humidity, wind speed and sky conditions for ${city}, sourced from OpenWeatherMap.`;
  }
  const feel = temp > 35
    ? "very hot. Midday sun exposure should be minimised and hydration kept high throughout the day"
    : temp < 12
    ? "cold. Warm layers are recommended, especially in the early morning and after sunset"
    : temp < 20
    ? "cool and pleasant, ideal for outdoor activity at any time of day"
    : "warm and comfortable for most outdoor activities across the city";
  return `${city}'s weather right now in ${month} ${year} shows ${Math.round(temp)}°C, feeling like ${Math.round(feelsLike ?? temp)}°C with ${humidity ?? "--"}% humidity and winds at ${Math.round((windSpeed ?? 0))} km/h. Conditions are ${description ?? "partly cloudy"}. For residents and visitors in ${city} today, it is ${feel}. Planning around ${city}'s weather is especially important during the transitional months of March–April and September–October when temperatures shift dramatically between morning and afternoon. The live hourly forecast on the full Weather page gives a 24-hour breakdown so you can time your commute, errands, or sightseeing for the most comfortable window of the day.`;
}

export function generateWeatherAfter(city: string, country: string): string {
  const { month, year } = now();
  return `${city}'s climate in ${month} ${year} is part of a larger weather pattern affecting the entire ${country} region. The city's elevation, proximity to river systems, and position relative to seasonal wind patterns, including the South Asian monsoon, combine to produce weather that is distinctly its own. Seasonal shifts, including the South Asian monsoon where it reaches ${city}, change how the same street feels from one month to the next. For those newly arrived, or for diaspora members planning a visit, the historical monthly averages on the full Weather page give a complete picture of all four seasons, helping you pack right, plan right, and arrive informed about what ${city}'s skies have in store.`;
}

// ─── 3. SUN & MOON ───────────────────────────────────────────────────────────

export function generateSunMoonParagraph(
  city: string, sunrise: string | null, sunset: string | null
): string {
  const { month, year } = now();
  const srStr = sunrise ?? "around 6:00 AM";
  const ssStr = sunset ?? "around 6:30 PM";
  return `The sun rises over ${city} at ${srStr} and sets at ${ssStr} today in ${month} ${year}. For Muslims in ${city}, these times are religiously significant: Fajr prayer begins before sunrise, Maghrib is offered at the exact moment of sunset, and the window between them defines the fasting day during Ramadan. The twenty minutes around sunset, the golden hour, are often the best light of the day in ${city}. The moon data on this page shows tonight's phase and illumination percentage, useful for stargazers, farmers in surrounding districts, and anyone following the Islamic lunar calendar for upcoming religious occasions such as Eid or the start of Ramadan.`;
}

export function generateSunMoonAfter(city: string): string {
  const { month, year } = now();
  return `Tracking sunrise and sunset times in ${city} through ${month} ${year} reveals one of the subtler rhythms of life at this latitude. As the year moves from the short days of December to the long days of June, the city's routines shift accordingly: school schedules, office hours, shop opening times, and prayer intervals all breathe in and out with the lengthening and shortening of daylight. The moon phase data is especially valued during Ramadan and at the beginning of each Islamic month, when crescent sighting determines the official start of religious observances across Pakistan and beyond. Sun and moon figures are computed for ${city}'s geographic coordinates.`;
}

// ─── 4. PRAYER TIMES ─────────────────────────────────────────────────────────

export function generatePrayerParagraph(
  city: string, timings: Record<string, string> | null
): string {
  const { month, year } = now();
  if (!timings) {
    return `Prayer times in ${city} for ${month} ${year} are calculated using the Karachi method, the standard methodology adopted across Pakistan, Bangladesh, and parts of India. The five daily prayers of Fajr, Dhuhr, Asr, Maghrib, and Isha shift by a minute or two each day as the sun's position changes through the year. For ${city}'s Muslim majority, these times are not merely a schedule: they are the rhythm of the day, the structure around which work, meals, school, and rest are organised. The Prayer Times page linked from this page shows how long remains until the next prayer, calculated for ${city}'s coordinates.`;
  }
  const { Fajr, Dhuhr, Asr, Maghrib, Isha } = timings;
  return `Today's prayer times in ${city} for ${month} ${year}: Fajr ${Fajr} · Dhuhr ${Dhuhr} · Asr ${Asr} · Maghrib ${Maghrib} · Isha ${Isha}. These timings are calculated using the Karachi method (University of Islamic Sciences), the standard reference for prayer across Pakistan. The timeline on this page marks the prayers already offered today and counts down to the next one. For residents following the Hanafi madhab, Asr follows the longer shadow calculation, so it falls later than the Shafi'i time; the gap varies through the year and is commonly around 40 minutes in Pakistan. Prayer times shift noticeably between summer and winter, so the full monthly timetable on the Prayer Times page is the reliable way to plan ahead.`;
}

export function generatePrayerAfter(city: string): string {
  const { month, year } = now();
  return `Beyond the five obligatory prayers, ${city}'s spiritual life in ${month} ${year} includes voluntary prayers and community gatherings at local mosques. The Tahajjud prayer in the last third of the night, the Ishraq prayer shortly after sunrise, and the Duha prayer mid-morning are all practised by devout residents who weave these voluntary acts into their daily routines. The dedicated Prayer Times page for ${city} provides the monthly timetable and the Qibla direction from ${city}: from Pakistan the Qibla is roughly west. Follow the Prayer Times link from this page for the full timetable.`;
}

// ─── 5. GOLD RATES ───────────────────────────────────────────────────────────

export function generateGoldParagraph(
  city: string, goldPerGram: number | null
): string {
  const { month, year } = now();
  const rateStr = goldPerGram
    ? `PKR ${Math.round(goldPerGram).toLocaleString()} per gram for 24-karat gold`
    : "the current live rate shown on this page";
  return `Gold in ${city} today in ${month} ${year} is shown at ${rateStr}. This figure is the international spot price (gold-api.com) converted into Pakistani rupees, so it moves with world bullion prices and the USD/PKR exchange rate. It is not the local sarafa rate: jewellers in ${city} set their own buying and selling prices and add making charges for crafted pieces, so the price at a shop counter can differ. The 22-karat and 18-karat rates on this page are calculated proportionally from the 24-karat figure.`;
}

export function generateGoldAfter(city: string): string {
  const { month, year } = now();
  return `Gold in ${city} and across Pakistan serves purposes far beyond investment. It is a store of household wealth, a component of the traditional mehr in Islamic marriages, and a critical input for the Zakat calculation, the obligatory annual charity paid on wealth held above the Nisab threshold. The Zakat Nisab based on today's silver rate is shown on the full Rates page, alongside 24-hour price charts, historical trend data, and currency exchange rates for USD, AED, SAR, GBP, EUR, and more than a dozen additional currencies.`;
}

// ─── 6. NEWS ────────────────────────────────────────────────────────────────

export function generateNewsParagraph(
  city: string, topHeadline: string | null
): string {
  const { month, year } = now();
  const headlineNote = topHeadline
    ? `The most-read story right now: "${topHeadline.length > 80 ? `${topHeadline.slice(0, topHeadline.lastIndexOf(' ', 80))}...` : topHeadline}".`
    : `The latest headlines from ${city} span government, finance, sports, culture, and community news.`;
  return `${city} news in ${month} ${year}: ${headlineNote} The headlines on this page are the latest reported stories about the city, drawn from Pakistani and international outlets, with duplicate coverage of the same story shown once. Government news covers decisions at provincial and municipal level that directly affect daily life: infrastructure projects, public service announcements, law-and-order updates, and policy changes. Finance news tracks the economic pulse of ${city}: business openings and closures, market movements, employment trends, and remittance flows that shape household incomes across the city's neighbourhoods every single day.`;
}

export function generateNewsAfter(city: string): string {
  const { month, year } = now();
  return `Sport, entertainment, and religion coverage brings ${city}'s cultural heartbeat to the surface in ${month} ${year}. Cricket, including Pakistan Super League and national team matches, draws a large readership, alongside local league results where they are reported. Entertainment news covers the film, music, and television productions that residents are watching and discussing right now. Religion news tracks mosque events, Islamic calendar milestones, interfaith activities, and the community gatherings that give ${city}'s spiritual landscape its distinctive character. News sources are named with each story. The full News page carries the wider feed for ${city}.`;
}

// ─── 7. EVENTS ──────────────────────────────────────────────────────────────

export function generateEventsParagraph(city: string): string {
  const { month, year } = now();
  return `Events in ${city} in ${month} ${year} are listed here only when they have been verified: the date, venue, and organiser are checked before a listing appears, and nothing is published on a rumour or a copied announcement. The category links on this page open the ${city} events calendar filtered to that kind of event: sports fixtures, cultural programmes, music, food festivals, religious gatherings, business events, art exhibitions, and family activities. Between verified listings, the calendar also carries the national occasions that shape the city's calendar, such as Independence Day, Defence Day, and the major Islamic observances.`;
}

export function generateEventsAfter(city: string): string {
  const { month, year } = now();
  return `If no verified event is listed for a date in ${month} ${year}, it means no listing has passed verification for that date yet, not that the city is quiet. Organisers can submit an event for a free listing using the form on the full Events page; every submission is checked the same way before it appears. The full Events page adds a monthly calendar view, an interactive map of event locations across the city, and a directory of recurring weekly fixtures such as bazaars and standing weekly programmes.`;
}

// ─── 8. ECONOMY ────────────────────────────────────────────────────────────

export function generateEconomyParagraph(
  city: string, country: string,
  gdpPerCapita: number | null, inflation: number | null, unemployment: number | null
): string {
  const { month, year } = now();
  const gdpStr = gdpPerCapita
    ? `a GDP per capita of approximately $${Math.round(gdpPerCapita).toLocaleString()}`
    : "national output figures published by the World Bank";
  const infStr = inflation ? `an annual inflation rate of ${Math.round(inflation)}%` : "current inflation pressures";
  return `${city}'s economy in ${month} ${year} moves with ${country}'s broader macroeconomic conditions. The headline indicators on this page are national figures for ${country} from the World Bank, including ${gdpStr} and ${infStr}: city-level GDP and inflation series are not published for ${city}, so the national numbers are shown and labelled as national. For residents, economic conditions translate directly into daily realities: the cost of groceries, rents across neighbourhoods, job availability, and the exchange rate that determines how much arrives from family members working abroad. Local conditions in ${city} can differ from the national averages, which is why the national figures are labelled as national.`;
}

export function generateEconomyAfter(city: string, country: string): string {
  const { month, year } = now();
  return `Understanding ${city}'s economic position in ${month} ${year} goes beyond national statistics. The city's distinct industrial clusters each respond differently to policy changes, global commodity prices, and exchange rate movements. The Misery Index (inflation plus unemployment) on the full Economy page gives a plain-language signal of how hard or easy the current economic moment feels for the average household in ${city}. The Financial Stress Meter, Purchasing Power Calculator, and Opportunity Index are all calibrated to ${country}'s current data and updated whenever new official figures are released. For anyone making financial decisions in or about ${city}, whether investing, hiring, or simply budgeting a monthly household, the Economy page brings these tools and the data behind them together in one place.`;
}

// ─── 9. SPORTS ────────────────────────────────────────────────────────────

export function generateSportsParagraph(city: string): string {
  const { month, year } = now();
  return `Cricket is the most followed sport in ${city} in ${month} ${year}, as it is across Pakistan: national team matches and the Pakistan Super League draw the biggest audiences in person and on screens. Other sports, from football and hockey to kabaddi, are played through schools, clubs and local grounds. Live scores, upcoming fixtures and standings are kept on the full Sports page linked from this page.`;
}

export function generateSportsAfter(city: string): string {
  const { month, year } = now();
  return `The sports culture of ${city} in ${month} ${year} extends well beyond the professional game. Street and gully cricket is played in neighbourhoods across the city, and parks and open grounds host football, kabaddi and athletics. The full Sports page for ${city} covers the national team's schedule, Pakistan Super League standings and fixtures, and other sports news relevant to ${city} where it is reported.`;
}

// ─── 10. PERSONALITIES ───────────────────────────────────────────────────

export function generatePersonalitiesParagraph(city: string): string {
  const { month, year } = now();
  return `The personalities listed on this page in ${month} ${year} are people associated with ${city} whose profiles WorldCityHub has published, drawn from fields such as sport, politics, literature and public life. Each profile is sourced, and only people with a published profile are listed.`;
}

export function generatePersonalitiesAfter(city: string): string {
  return `Opening a personality profile from this page takes you to their dedicated page, with a life timeline, achievements and sources. If you know of a personality associated with ${city} who should be featured and is not yet listed, the Submit form on the Personalities index page allows anyone to propose an addition.`;
}

// ─── 11. FAMOUS PLACES ──────────────────────────────────────────────────

export function generatePlacesParagraph(city: string): string {
  const { month, year } = now();
  return `The famous places listed for ${city} in ${month} ${year} are the landmarks WorldCityHub has published profiles for. Each place has its own history and character, and each profile states its sources rather than relying on a generic description of the city.`;
}

export function generatePlacesAfter(city: string): string {
  return `Opening a place from this page takes you to its dedicated profile, with visitor information and history where those details are verified. The Places directory for ${city} lists the landmarks and institutions with published profiles.`;
}

// ─── 12. HERITAGE PRODUCTS ──────────────────────────────────────────────

export function generateHeritageParagraph(city: string): string {
  const { month, year } = now();
  return `The heritage products listed for ${city} in ${month} ${year} are products associated with the city that WorldCityHub has published profiles for. Each profile describes the product and its makers from named sources; buyers should confirm origin and quality with the seller before purchasing.`;
}

export function generateHeritageAfter(city: string): string {
  return `Opening a product from this page takes you to its dedicated profile, with its history and sources. The Heritage Products directory for ${city} lists the products with published profiles.`;
}

// ─── 13. STREET FOOD ────────────────────────────────────────────────────

export function generateStreetFoodParagraph(city: string): string {
  const { month, year } = now();
  return `The street food dishes listed for ${city} in ${month} ${year} are dishes associated with the city that WorldCityHub has published profiles for. Each profile describes the dish from named sources.`;
}

export function generateStreetFoodAfter(city: string): string {
  return `Opening a dish from this page takes you to its dedicated profile. Food streets and markets change over time, so check current opening details locally before a special trip.`;
}

// ─── 14. EMERGENCY ──────────────────────────────────────────────────────

export function generateEmergencyParagraph(
  city: string, police: string | null,
  ambulance: string | null, fire: string | null
): string {
  const { month, year } = now();
  const polStr = police ?? "15";
  const ambStr = ambulance ?? "1122";
  const fireStr = fire ?? "16";
  return `Emergency contacts for ${city} in ${month} ${year}: Police ${polStr} · Ambulance / Rescue ${ambStr} · Fire Brigade ${fireStr}. These are the primary national and provincial emergency numbers active across ${city}. Saving them in your phone before you need them, rather than searching in a moment of crisis, is a basic preparedness step that emergency services consistently recommend. The Rescue 1122 service covering ${city} and the broader region is one of Pakistan's most professional emergency response operations: it handles ambulance calls, road accident response, fire emergencies, and disaster relief with a target response time measured in minutes within city limits.`;
}

export function generateEmergencyAfter(city: string): string {
  return `Beyond the main emergency numbers on this page, ${city} has a network of specialised helplines covering specific needs: the Women's Safety Helpline (1043), the Child Protection Helpline (1121), the Edhi Foundation emergency line (115), and the provincial disaster management authority's disaster response number. The Women's Helpline is operational 24 hours and provides immediate assistance including referrals to safe houses, legal aid, and counselling. The Child Helpline operates similarly and is accessible free of charge from any mobile or landline in ${city}. In a life-threatening emergency, call the main emergency numbers first.`;
}

// ─── 15. CITY AT A GLANCE ───────────────────────────────────────────────

export function generateCityGlanceParagraph(
  city: string, country: string, province: string,
  area: string, elevation: string, founded: string
): string {
  const { month, year } = now();
  return `${city} at a glance in ${month} ${year}: located in ${province}, ${country}, at ${elevation} metres above sea level, with its recorded history dated to ${founded}. The population and area figures on this page are district-level figures (the district covers ${area} km²), not figures for the built-up city alone, and they are labelled as district figures wherever they are shown. The summary on this page lists the district population, district area, elevation, province, time zone and main languages. Where the 2023 census publishes a verified breakdown for the district, the charts on this page also show the urban and rural split and the population by faith.`;
}

export function generateCityGlanceAfter(city: string, country: string): string {
  return `The statistics in the City at a Glance section on this page are drawn from the most recent available census data for ${country}, supplemented by estimates from the World Bank, UN development databases, and national statistics bureaux. Where official figures are not yet available for ${city} specifically, provincial or regional estimates are used and clearly labelled as such. Population figures depend on the boundary used: a district total, a municipal boundary total and a metropolitan total for the same city are different numbers, which is why this page labels its population and area as district figures.`;
}

// ─── 16. NEARBY CITIES ──────────────────────────────────────────────────

export function generateNearbyCitiesParagraph(city: string): string {
  const { month, year } = now();
  return `The cities near ${city} listed on this page are connected to it by road and rail links and by everyday travel for work, study and family. Understanding ${city}'s relationship with its neighbours is essential context for anyone living in, working in, or travelling through the region in ${month} ${year}. Some nearby cities are effectively part of the same economic zone as ${city}, with continuous urban development stretching between them along major roads. Others are distinct in character while remaining within travelling distance.`;
}

export function generateNearbyCitiesAfter(city: string): string {
  return `Each city listed in the nearby section on this page has its own published page on WorldCityHub, showing its current weather, prayer times, gold rates, news and events. Opening a nearby city takes you to its city profile. The distances shown are straight-line distances from ${city}'s centre; actual road travel times will vary depending on traffic, time of day, and which route is taken. For travellers, the nearby cities section is a practical starting point for planning day trips and regional itineraries from ${city} as a base.`;
}

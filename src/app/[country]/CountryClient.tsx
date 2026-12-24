'use client';

import { useEffect, useState } from 'react';
import GrowthDashboard from '@/components/shared/GrowthDashboard';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { SNAPSHOT_CITIES } from '@/lib/snapshot-cities';
import PopulationPie from '@/components/PopulationPie';
import CityAssistant from '@/components/shared/CityAssistant';
import { PAKISTAN_PROVINCE_POPULATION, PAKISTAN_PROVINCE_TOTAL, NATIONAL_FAITH_SLICES } from '@/lib/census2023-splits';
import { censusPopulationOr } from '@/lib/census2023';
import type { WBValues } from '@/lib/apis/worldbank';
import type { NewsArticle } from '@/lib/apis/news';
import {
  ChevronRight, TrendingUp, ArrowRight,
  Globe, Users, Coins, Calendar, ShieldAlert, Utensils,
  Leaf, Trophy, Mountain, Thermometer, Star, Newspaper, Gem, MapPin, Building2,
  Map as MapIcon, Landmark, Banknote, Languages, BookOpen, Clock, CalendarDays,
  Sun, CloudSun, Cloud, CloudFog, CloudRain, CloudSnow, CloudLightning,
} from 'lucide-react';
import { PETROL_BAKED, USD_PKR_BAKED } from '@/lib/data/pakistan-hubs';
import {
  generateCitiesWeatherParagraph, generateCitiesWeatherAfter,
  generateFactsParagraph, generateFactsAfter,
  generateLiveDataParagraph, generateLiveDataAfter,
  generateProvincesParagraph, generateProvincesAfter,
  generatePersonalitiesParagraph, generatePersonalitiesAfter,
  generatePlacesParagraph, generatePlacesAfter,
  generateEconomyDashboardParagraph, generateEconomyDashboardAfter,
  generateGrowthDashboardParagraph, generateGrowthDashboardAfter,
  generateTeamsParagraph, generateTeamsAfter,
  generateHolidaysParagraph, generateHolidaysAfter,
  generateEmergencyParagraph, generateEmergencyAfter,
} from '@/lib/paragraphs/country';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Country {
  name: string; code: string; slug: string;
  region: string; continent: string; population: number;
  area: number; capital: string; currency: string;
  languages: string[]; government: string;
  primaryColor: string; secondaryColor: string;
  heroImage: string; heroCredit?: string; tagline: string;
  timezone: string; independence: string; climate: string;
  majorFaith: string; majorFaithPct: number;
}
interface CityWeather { name: string; slug: string; provinceSlug: string; lat: number; lng: number; temp: number | null; condition: string; code: number | null; }
interface Province { name: string; slug: string; capital: string; population: number; area: number; tagline: string; cities: string[]; }
interface SupabaseCity { name: string; city_slug: string; province_slug: string; population: number; primary_color: string | null; famous_for: string | null; }
interface Personality { id: string; name: string; profession: string; category: string; photo: string; birthYear: number; achievements: string; }
interface Landmark { id: string; name: string; type: string; city: string; image: string; unesco: boolean; era: string; }
interface Economy { gdp: string; growth: string; inflation: string; unemployment: string; currencyRate: string; exports: string[]; }
interface NationalTeam { sport: string; name: string; ranking: string; achievements: string[]; }
interface Holiday { name: string; date: string; type: string; }
interface Neighbor { name: string; slug: string; border: string; }
interface RateItem { label: string; value: string; note: string; }
interface Resource { name: string; description: string; rank: string; }
interface FoodItem { name: string; description: string; origin: string; }
interface EmergencyItem { label: string; number: string; color: string; }

// ─── Static Data ─────────────────────────────────────────────────────────────

const COUNTRIES: Record<string, Country> = {
  pakistan: {
    name: 'Pakistan', code: 'PK', slug: 'pakistan',
    region: 'South Asia', continent: 'Asia',
    population: 255219554, area: 881913, // World Bank SP.POP.TOTL, Pakistan 2025 — verified 2026-10-22. Fallback only: the server page normally supplies the live WB value (wbPopulation prop).
    capital: 'Islamabad', currency: 'Pakistani Rupee (PKR)',
    languages: ['Urdu', 'English', 'Punjabi', 'Pashto', 'Sindhi', 'Balochi'],
    government: 'Federal Parliamentary Republic',
    primaryColor: '#0C7A3D', secondaryColor: '#FFFFFF',
    heroImage: '/images/country-pakistan/hero-badshahi-mosque.webp',
    heroCredit: 'Badshahi Mosque, Lahore · Zapata1000 · CC BY-SA 4.0, via Wikimedia Commons',
    tagline: 'Land of ancient civilisations, towering peaks, and vibrant culture.',
    timezone: 'PKT (UTC+5)', independence: 'August 14, 1947',
    climate: 'Varies, Desert to Alpine', majorFaith: 'Islam', majorFaithPct: 96,
  },
  india: {
    name: 'India', code: 'IN', slug: 'india',
    region: 'South Asia', continent: 'Asia',
    population: 1428627663, area: 3287263,
    capital: 'New Delhi', currency: 'Indian Rupee (INR)',
    languages: ['Hindi', 'English', 'Bengali', 'Telugu', 'Marathi', 'Tamil'],
    government: 'Federal Parliamentary Republic',
    primaryColor: '#FF9933', secondaryColor: '#138808',
    heroImage: '/images/country-india/hero-taj-mahal.webp',
    heroCredit: 'Taj Mahal, Agra · Yann Forget, edited by King of Hearts · CC BY-SA 3.0, via Wikimedia Commons',
    tagline: 'One billion stories. Every faith. Every landscape. Every flavour.',
    timezone: 'IST (UTC+5:30)', independence: 'August 15, 1947',
    climate: 'Varies, Tropical to Alpine', majorFaith: 'Hinduism', majorFaithPct: 80,
  },
  'united-states': {
    name: 'United States', code: 'US', slug: 'united-states',
    region: 'North America', continent: 'Americas',
    population: 331893745, area: 9833520,
    capital: 'Washington D.C.', currency: 'US Dollar (USD)',
    languages: ['English', 'Spanish'],
    government: 'Federal Presidential Republic',
    primaryColor: '#B22234', secondaryColor: '#3C3B6E',
    heroImage: '/images/country-united-states/hero-statue-of-liberty.webp',
    heroCredit: 'Statue of Liberty, New York · William Warby · CC BY 2.0, via Wikimedia Commons',
    tagline: 'A nation built by dreamers from every corner of the world.',
    timezone: 'EST/PST (UTC-5 to UTC-8)', independence: 'July 4, 1776',
    climate: 'Varies, Arctic to Tropical', majorFaith: 'Christianity', majorFaithPct: 63,
  },
};

// Major-city weather is LIVE (Open-Meteo, keyless, fetched in the
// browser on load). This table carries coordinates only: the old
// baked temperatures (Karachi 32, Lahore 35, Multan 38) were summer
// figures presented as "Weather Today" in December (20 Dec 2026
// visual check). temp/condition start empty and fill from the
// feed; if the feed fails the cards say so, never stale numbers.
const MAJOR_CITIES: Record<string, CityWeather[]> = {
  PK: [
    { name: 'Karachi', slug: 'karachi', provinceSlug: 'sindh', lat: 24.8608, lng: 67.0104, temp: null, condition: '', code: null },
    { name: 'Lahore', slug: 'lahore', provinceSlug: 'punjab', lat: 31.5204, lng: 74.3587, temp: null, condition: '', code: null },
    { name: 'Islamabad', slug: 'islamabad', provinceSlug: 'islamabad-capital-territory', lat: 33.72148, lng: 73.04329, temp: null, condition: '', code: null },
    { name: 'Faisalabad', slug: 'faisalabad', provinceSlug: 'punjab', lat: 31.41554, lng: 73.08969, temp: null, condition: '', code: null },
    { name: 'Rawalpindi', slug: 'rawalpindi', provinceSlug: 'punjab', lat: 33.59733, lng: 73.0479, temp: null, condition: '', code: null },
    { name: 'Multan', slug: 'multan', provinceSlug: 'punjab', lat: 30.1978, lng: 71.4711, temp: null, condition: '', code: null },
  ],
  IN: [
    { name: 'Mumbai', slug: 'mumbai', provinceSlug: 'maharashtra', lat: 19.076, lng: 72.8777, temp: null, condition: '', code: null },
    { name: 'Delhi', slug: 'delhi', provinceSlug: 'delhi', lat: 28.6139, lng: 77.209, temp: null, condition: '', code: null },
    { name: 'Bangalore', slug: 'bangalore', provinceSlug: 'karnataka', lat: 12.9716, lng: 77.5946, temp: null, condition: '', code: null },
    { name: 'Chennai', slug: 'chennai', provinceSlug: 'tamil-nadu', lat: 13.0827, lng: 80.2707, temp: null, condition: '', code: null },
    { name: 'Kolkata', slug: 'kolkata', provinceSlug: 'west-bengal', lat: 22.5726, lng: 88.3639, temp: null, condition: '', code: null },
    { name: 'Hyderabad', slug: 'hyderabad', provinceSlug: 'telangana', lat: 17.385, lng: 78.4867, temp: null, condition: '', code: null },
  ],
  US: [
    { name: 'New York', slug: 'new-york', provinceSlug: 'new-york', lat: 40.7128, lng: -74.006, temp: null, condition: '', code: null },
    { name: 'Los Angeles', slug: 'los-angeles', provinceSlug: 'california', lat: 34.0522, lng: -118.2437, temp: null, condition: '', code: null },
    { name: 'Chicago', slug: 'chicago', provinceSlug: 'illinois', lat: 41.8781, lng: -87.6298, temp: null, condition: '', code: null },
    { name: 'Houston', slug: 'houston', provinceSlug: 'texas', lat: 29.7604, lng: -95.3698, temp: null, condition: '', code: null },
    { name: 'Phoenix', slug: 'phoenix', provinceSlug: 'arizona', lat: 33.4484, lng: -112.074, temp: null, condition: '', code: null },
    { name: 'Philadelphia', slug: 'philadelphia', provinceSlug: 'pennsylvania', lat: 39.9526, lng: -75.1652, temp: null, condition: '', code: null },
  ],
};

const PROVINCES: Record<string, Province[]> = {
  // PK province populations are PBS Census-2023 Table 1 figures (pies PR),
  // so the province cards match the population-by-province pie below.
  // Gilgit-Baltistan / Azad Kashmir rows below are pre-existing fallback
  // figures, untouched — PBS tabulates them separately from the
  // four-provinces + ICT total the pie shows.
  PK: [
    { name: 'Punjab', slug: 'punjab', capital: 'Lahore', population: 127688922, area: 205344, tagline: 'Most populous province', cities: ['Lahore', 'Multan', 'Faisalabad'] },
    { name: 'Sindh', slug: 'sindh', capital: 'Karachi', population: 55696147, area: 140914, tagline: 'Economic heartbeat', cities: ['Karachi', 'Hyderabad', 'Sukkur'] },
    { name: 'Khyber Pakhtunkhwa', slug: 'khyber-pakhtunkhwa', capital: 'Peshawar', population: 40856097, area: 101741, tagline: 'Land of mountains', cities: ['Peshawar', 'Abbottabad', 'Swat'] },
    { name: 'Balochistan', slug: 'balochistan', capital: 'Quetta', population: 14894402, area: 347190, tagline: 'Largest province', cities: ['Quetta', 'Gwadar', 'Turbat'] },
    { name: 'Gilgit-Baltistan', slug: 'gilgit-baltistan', capital: 'Gilgit', population: 1800000, area: 72497, tagline: 'Roof of the world', cities: ['Gilgit', 'Skardu', 'Hunza'] },
    { name: 'Azad Kashmir', slug: 'azad-kashmir', capital: 'Muzaffarabad', population: 4045000, area: 13297, tagline: 'Heaven on earth', cities: ['Muzaffarabad', 'Mirpur', 'Rawalakot'] },
  ],
  IN: [
    { name: 'Maharashtra', slug: 'maharashtra', capital: 'Mumbai', population: 112374333, area: 307713, tagline: 'Financial capital state', cities: ['Mumbai', 'Pune', 'Nagpur'] },
    { name: 'Uttar Pradesh', slug: 'uttar-pradesh', capital: 'Lucknow', population: 199812341, area: 240928, tagline: 'Most populous state', cities: ['Lucknow', 'Agra', 'Varanasi'] },
    { name: 'Karnataka', slug: 'karnataka', capital: 'Bangalore', population: 61095248, area: 191791, tagline: 'Silicon Valley of India', cities: ['Bangalore', 'Mysore', 'Hubli'] },
    { name: 'Tamil Nadu', slug: 'tamil-nadu', capital: 'Chennai', population: 72147030, area: 130058, tagline: 'Temple heartland', cities: ['Chennai', 'Coimbatore', 'Madurai'] },
    { name: 'Gujarat', slug: 'gujarat', capital: 'Ahmedabad', population: 60439692, area: 196244, tagline: 'Vibrant trade state', cities: ['Ahmedabad', 'Surat', 'Vadodara'] },
    { name: 'Rajasthan', slug: 'rajasthan', capital: 'Jaipur', population: 68548437, area: 342239, tagline: 'Land of kings', cities: ['Jaipur', 'Jodhpur', 'Udaipur'] },
  ],
  US: [
    { name: 'California', slug: 'california', capital: 'Sacramento', population: 39538223, area: 423967, tagline: 'Golden state', cities: ['Los Angeles', 'San Francisco', 'San Diego'] },
    { name: 'Texas', slug: 'texas', capital: 'Austin', population: 29145505, area: 695662, tagline: 'Lone star state', cities: ['Houston', 'Dallas', 'Austin'] },
    { name: 'Florida', slug: 'florida', capital: 'Tallahassee', population: 21538187, area: 170312, tagline: 'Sunshine state', cities: ['Miami', 'Orlando', 'Tampa'] },
    { name: 'New York', slug: 'new-york', capital: 'Albany', population: 20201249, area: 141297, tagline: 'Empire state', cities: ['New York City', 'Buffalo', 'Albany'] },
    { name: 'Illinois', slug: 'illinois', capital: 'Springfield', population: 12812508, area: 149997, tagline: 'Prairie state', cities: ['Chicago', 'Springfield', 'Rockford'] },
    { name: 'Pennsylvania', slug: 'pennsylvania', capital: 'Harrisburg', population: 13002700, area: 119280, tagline: 'Keystone state', cities: ['Philadelphia', 'Pittsburgh', 'Allentown'] },
  ],
};

const PERSONALITIES: Record<string, Personality[]> = {
  PK: [
    { id: '1', name: 'Quaid-e-Azam Jinnah', profession: 'Father of the Nation', category: 'Leaders', photo: '', birthYear: 1876, achievements: 'Founded Pakistan on August 14, 1947' },
    { id: '2', name: 'Allama Iqbal', profession: 'Poet of the East', category: 'Leaders', photo: '', birthYear: 1877, achievements: 'Philosophical father of Pakistan, national poet' },
    { id: '3', name: 'Imran Khan', profession: 'Cricketer & Politician', category: 'Sports', photo: '', birthYear: 1952, achievements: 'World Cup captain 1992, Prime Minister' },
    { id: '4', name: 'Wasim Akram', profession: 'Cricketer', category: 'Sports', photo: '', birthYear: 1966, achievements: 'Greatest fast bowler, 916 international wickets' },
    { id: '5', name: 'Nusrat Fateh Ali Khan', profession: 'Musician', category: 'Arts', photo: '', birthYear: 1948, achievements: 'King of Qawwali, global cultural ambassador' },
    { id: '6', name: 'Dr Abdus Salam', profession: 'Physicist', category: 'Science', photo: '', birthYear: 1926, achievements: 'Nobel Prize in Physics 1979' },
    { id: '7', name: 'Malala Yousafzai', profession: 'Activist', category: 'Leaders', photo: '', birthYear: 1997, achievements: 'Nobel Peace Prize, youngest laureate ever' },
    { id: '8', name: 'Abdul Sattar Edhi', profession: 'Philanthropist', category: 'Leaders', photo: '', birthYear: 1928, achievements: "Founded world's largest volunteer ambulance network" },
  ],
  IN: [
    { id: '1', name: 'Mahatma Gandhi', profession: 'Freedom Fighter', category: 'Leaders', photo: '', birthYear: 1869, achievements: 'Father of the Indian nation' },
    { id: '2', name: 'Sachin Tendulkar', profession: 'Cricketer', category: 'Sports', photo: '', birthYear: 1973, achievements: '100 international centuries, God of Cricket' },
    { id: '3', name: 'A.R. Rahman', profession: 'Musician', category: 'Arts', photo: '', birthYear: 1967, achievements: '2x Academy Award winner' },
    { id: '4', name: 'Dr APJ Abdul Kalam', profession: 'Scientist & President', category: 'Science', photo: '', birthYear: 1931, achievements: 'Missile Man of India, 11th President' },
  ],
  US: [
    { id: '1', name: 'Abraham Lincoln', profession: 'President', category: 'Leaders', photo: '', birthYear: 1809, achievements: '16th President, abolished slavery' },
    { id: '2', name: 'Michael Jordan', profession: 'Athlete', category: 'Sports', photo: '', birthYear: 1963, achievements: '6x NBA Champion' },
    { id: '3', name: 'Steve Jobs', profession: 'Entrepreneur', category: 'Science', photo: '', birthYear: 1955, achievements: 'Co-founded Apple, changed personal computing' },
    { id: '4', name: 'Oprah Winfrey', profession: 'Media Personality', category: 'Arts', photo: '', birthYear: 1954, achievements: 'First Black female billionaire, media mogul' },
  ],
};

const LANDMARKS: Record<string, Landmark[]> = {
  PK: [
    { id: '1', name: 'Badshahi Mosque', type: 'Religious', city: 'Lahore', image: '/images/country-pakistan/heritage-badshahi-mosque.webp', unesco: false, era: 'Mughal 1673' },
    { id: '2', name: 'Mohenjo-daro', type: 'Archaeological', city: 'Sindh', image: '/images/country-pakistan/heritage-mohenjo-daro.webp', unesco: true, era: '3000 BCE' },
    { id: '3', name: 'K2', type: 'Mountain', city: 'Gilgit-Baltistan', image: '', unesco: false, era: 'Natural Wonder' },
    { id: '4', name: 'Shalimar Gardens', type: 'Gardens', city: 'Lahore', image: '/images/country-pakistan/heritage-shalimar-gardens.webp', unesco: true, era: 'Mughal 1641' },
    { id: '5', name: 'Lahore Fort', type: 'Fort', city: 'Lahore', image: '/images/country-pakistan/heritage-lahore-fort.webp', unesco: true, era: 'Mughal 1566' },
    { id: '6', name: 'Faisal Mosque', type: 'Religious', city: 'Islamabad', image: '/images/country-pakistan/heritage-faisal-mosque.webp', unesco: false, era: 'Modern 1986' },
  ],
  IN: [
    { id: '1', name: 'Taj Mahal', type: 'Monument', city: 'Agra', image: '/images/country-india/landmark-taj-mahal.webp', unesco: true, era: 'Mughal 1643' },
    { id: '2', name: 'Red Fort', type: 'Fort', city: 'Delhi', image: '/images/country-india/landmark-red-fort.webp', unesco: true, era: 'Mughal 1648' },
    { id: '3', name: 'Gateway of India', type: 'Arch', city: 'Mumbai', image: '/images/country-india/landmark-gateway-of-india.webp', unesco: false, era: 'Colonial 1924' },
    { id: '4', name: 'Hawa Mahal', type: 'Palace', city: 'Jaipur', image: '/images/country-india/landmark-hawa-mahal.webp', unesco: false, era: 'Rajput 1799' },
  ],
  US: [
    { id: '1', name: 'Statue of Liberty', type: 'Monument', city: 'New York', image: '/images/country-united-states/landmark-statue-of-liberty.webp', unesco: true, era: 'Modern 1886' },
    { id: '2', name: 'Grand Canyon', type: 'Natural', city: 'Arizona', image: '/images/country-united-states/landmark-grand-canyon.webp', unesco: true, era: 'Natural Wonder' },
    { id: '3', name: 'Golden Gate Bridge', type: 'Bridge', city: 'San Francisco', image: '/images/country-united-states/landmark-golden-gate.webp', unesco: false, era: 'Modern 1937' },
    { id: '4', name: 'Mount Rushmore', type: 'Monument', city: 'South Dakota', image: '/images/country-united-states/landmark-mount-rushmore.webp', unesco: false, era: 'Modern 1941' },
  ],
};

const ECONOMIES: Record<string, Economy> = {
  PK: { gdp: '$376B', growth: '5.7%', inflation: '28.2%', unemployment: '6.2%', currencyRate: `1 USD = ${USD_PKR_BAKED.rate} PKR (snapshot ${USD_PKR_BAKED.asOf})`, exports: ['Textiles → USA, Europe, UAE', 'Rice → Middle East, Africa', 'Sports goods → Global', 'Surgical instruments → Germany, USA', 'Leather → Italy, UK'] },
  IN: { gdp: '$3.73T', growth: '7.2%', inflation: '5.4%', unemployment: '4.8%', currencyRate: 'Live rate loads in your browser', exports: ['IT Services → Global', 'Pharmaceuticals → USA, Africa', 'Gems & Jewellery → USA, UAE', 'Engineering goods → USA, Europe'] },
  US: { gdp: '$25.5T', growth: '2.1%', inflation: '3.2%', unemployment: '3.8%', currencyRate: 'Base Currency (USD)', exports: ['Technology → Global', 'Aircraft → Global', 'Pharmaceuticals → Global', 'Financial services → Global'] },
};

const NATIONAL_TEAMS: Record<string, NationalTeam[]> = {
  PK: [
    { sport: 'Cricket', name: 'Pakistan Cricket Team', ranking: 'World #4', achievements: ['T20 World Cup 2009', 'Champions Trophy 2017', 'Asia Cup 2022'] },
    { sport: 'Hockey', name: 'Pakistan Hockey Team', ranking: 'World #16', achievements: ['4x World Cup Winner', '3x Olympic Gold', '4x Asian Games Gold'] },
    { sport: 'Squash', name: 'Pakistan Squash', ranking: 'Historically #1', achievements: ['Jahangir Khan 555 consecutive wins', 'Jansher Khan 8x World Champion'] },
  ],
  IN: [
    { sport: 'Cricket', name: 'India Cricket Team', ranking: 'World #1', achievements: ['2x ODI World Cup', '2x Champions Trophy', 'T20 World Cup 2007'] },
    { sport: 'Hockey', name: 'India Hockey Team', ranking: 'World #4', achievements: ['8x Olympic Gold', 'Asian Cup 2023'] },
    { sport: 'Badminton', name: 'India Badminton', ranking: 'Top 10', achievements: ['Olympic Medals', 'Thomas Cup 2022'] },
  ],
  US: [
    { sport: 'Basketball', name: 'USA Basketball', ranking: 'World #1', achievements: ['17x Olympic Gold', '5x FIBA World Cup'] },
    { sport: 'Soccer', name: 'USMNT', ranking: 'World #13', achievements: ['CONCACAF Gold Cup 2021', 'World Cup R16 2022'] },
    { sport: 'Swimming', name: 'USA Swimming', ranking: 'World #1', achievements: ['Most Olympic medals in swimming'] },
  ],
};

const HOLIDAYS: Record<string, Holiday[]> = {
  PK: [
    { name: 'Pakistan Day', date: 'March 23', type: 'National' },
    { name: 'Independence Day', date: 'August 14', type: 'National' },
    { name: 'Defence Day', date: 'September 6', type: 'National' },
    { name: 'Iqbal Day', date: 'November 9', type: 'National' },
    { name: 'Quaid-e-Azam Day', date: 'December 25', type: 'National' },
    { name: 'Eid ul Fitr', date: 'Varies (Islamic)', type: 'Religious' },
    { name: 'Eid ul Adha', date: 'Varies (Islamic)', type: 'Religious' },
    { name: 'Ashura', date: 'Varies (Islamic)', type: 'Religious' },
  ],
  IN: [
    { name: 'Republic Day', date: 'January 26', type: 'National' },
    { name: 'Independence Day', date: 'August 15', type: 'National' },
    { name: 'Gandhi Jayanti', date: 'October 2', type: 'National' },
    { name: 'Holi', date: 'March (varies)', type: 'Religious' },
    { name: 'Diwali', date: 'October (varies)', type: 'Religious' },
  ],
  US: [
    { name: 'Independence Day', date: 'July 4', type: 'National' },
    { name: 'Thanksgiving', date: 'November (varies)', type: 'National' },
    { name: 'Memorial Day', date: 'May (varies)', type: 'National' },
    { name: 'Veterans Day', date: 'November 11', type: 'National' },
  ],
};

const NEIGHBORS: Record<string, Neighbor[]> = {
  PK: [
    { name: 'India', slug: 'india', border: '3,323 km' },
    { name: 'Afghanistan', slug: 'afghanistan', border: '2,670 km' },
    { name: 'Iran', slug: 'iran', border: '909 km' },
    { name: 'China', slug: 'china', border: '599 km' },
  ],
  IN: [
    { name: 'China', slug: 'china', border: '3,488 km' },
    { name: 'Bangladesh', slug: 'bangladesh', border: '4,096 km' },
    { name: 'Pakistan', slug: 'pakistan', border: '3,323 km' },
    { name: 'Nepal', slug: 'nepal', border: '1,751 km' },
  ],
  US: [
    { name: 'Canada', slug: 'canada', border: '8,891 km' },
    { name: 'Mexico', slug: 'mexico', border: '3,155 km' },
  ],
};

// Market rates start from a DATED snapshot and refresh live in the
// browser (gold-api XAU/XAG spot + ExchangeRate-API open endpoint,
// the same feeds as the Pakistan gold/silver/USD hub pages; petrol
// and diesel are the OGRA-notified prices from pakistan-hubs.ts).
// The old table was undated invention (gold PKR 21,500/g, petrol
// PKR 248, USD/PKR 278.50 while the converter showed 276.68).
// Snapshot figures below are the 20 Dec 2026 hub-page values:
// gold PKR 379,505/tola, silver PKR 4,452/tola, USD/PKR 276.68.
const RATES: Record<string, RateItem[]> = {
  PK: [
    { label: 'Gold 24K (per gram)', value: 'PKR 32,538', note: `Snapshot ${USD_PKR_BAKED.asOf}` },
    { label: 'Gold 22K (per gram)', value: 'PKR 29,827', note: `Snapshot ${USD_PKR_BAKED.asOf}` },
    { label: 'Silver (per gram)', value: 'PKR 382', note: `Snapshot ${USD_PKR_BAKED.asOf}` },
    { label: 'USD/PKR', value: String(USD_PKR_BAKED.rate), note: `Snapshot ${USD_PKR_BAKED.asOf}` },
    { label: 'Petrol (per litre)', value: `PKR ${PETROL_BAKED.prices[0].perLitre}`, note: `OGRA notified, ${PETROL_BAKED.effectiveFrom}` },
    { label: 'Diesel (per litre)', value: `PKR ${PETROL_BAKED.prices[1].perLitre}`, note: `OGRA notified, ${PETROL_BAKED.effectiveFrom}` },
  ],
  IN: [
    { label: 'Gold 24K (per gram)', value: 'Loading live rate', note: 'gold-api spot, in your browser' },
    { label: 'USD/INR', value: 'Loading live rate', note: 'ExchangeRate-API, in your browser' },
  ],
  US: [
    { label: 'Gold 24K (per troy oz)', value: 'Loading live rate', note: 'gold-api spot, in your browser' },
    { label: 'Silver (per troy oz)', value: 'Loading live rate', note: 'gold-api spot, in your browser' },
  ],
};

const RESOURCES: Record<string, Resource[]> = {
  PK: [
    { name: 'Natural Gas', description: 'Top 20 global reserves. Provides significant domestic energy supply.', rank: 'World top 20' },
    { name: 'Coal', description: 'Thar Coal Field, one of the largest lignite reserves in the world.', rank: '2nd largest in Asia' },
    { name: 'Copper & Gold', description: 'Reko Diq in Balochistan, one of the largest undeveloped copper-gold deposits on earth.', rank: 'World top 5 deposit' },
    { name: 'Gemstones', description: 'Emeralds, rubies, topaz, and tourmaline from the mountains of KPK and Gilgit-Baltistan.', rank: 'Globally renowned' },
    { name: 'Salt', description: 'Khewra Salt Mine, world\'s second largest and oldest salt mine, mined since the 1200s.', rank: 'World 2nd largest mine' },
    { name: 'Water', description: 'Indus River system, one of the great river systems of the world, feeding Pakistan\'s agriculture.', rank: 'Top 10 river systems' },
  ],
  IN: [
    { name: 'Coal', description: 'Fourth largest coal reserves in the world.', rank: 'World 4th' },
    { name: 'Iron Ore', description: 'Major iron ore deposits in Jharkhand and Odisha.', rank: 'World top 5' },
    { name: 'IT & Software', description: 'Bangalore is the world\'s second largest tech hub after Silicon Valley.', rank: 'World 2nd tech hub' },
    { name: 'Diamonds', description: 'Historic diamond mining, Golconda diamonds were world-famous.', rank: 'Historically significant' },
  ],
  US: [
    { name: 'Oil & Gas', description: "World's largest oil producer since 2018 through the shale revolution.", rank: 'World #1 producer' },
    { name: 'Coal', description: 'Second largest coal reserves globally.', rank: 'World 2nd largest' },
    { name: 'Agriculture', description: "World's largest agricultural exporter, wheat, corn, soybeans, cotton.", rank: 'World #1 exporter' },
    { name: 'Technology', description: 'Silicon Valley drives global technology innovation and venture capital.', rank: 'World leader' },
  ],
};

const FOODS: Record<string, FoodItem[]> = {
  PK: [
    { name: 'Biryani', description: 'The national obsession, fragrant basmati, tender meat, and spices layered to perfection.', origin: 'Mughal era' },
    { name: 'Nihari', description: 'Slow-cooked beef shank simmered overnight. A Lahori Sunday morning ritual.', origin: 'Old Delhi, adopted by Lahore' },
    { name: 'Chapli Kebab', description: "Peshawar's gift to the world, flat spiced minced meat patty grilled over open flame.", origin: 'Peshawar, KPK' },
    { name: 'Halwa Puri', description: 'Fried bread with sweet semolina halwa and spiced chana, the classic Pakistani breakfast.', origin: 'Punjab' },
    { name: 'Karahi', description: "Pakistan's most loved dish, chicken or mutton cooked fast in a wok with tomatoes and ginger.", origin: 'Nationwide' },
    { name: 'Lassi', description: 'Punjab in a glass. Thick churned yoghurt, sweet or salted, served chilled.', origin: 'Punjab' },
  ],
  IN: [
    { name: 'Butter Chicken', description: 'Tender chicken in a rich tomato-cream sauce. Born in Delhi, loved everywhere.', origin: 'Delhi' },
    { name: 'Masala Dosa', description: "Crispy fermented rice crepe filled with spiced potato. South India's favourite.", origin: 'Karnataka' },
    { name: 'Biryani', description: 'Every region has its own version, Hyderabadi, Lucknowi, Kolkata. All magnificent.', origin: 'Mughal era' },
    { name: 'Samosa', description: 'Deep fried pastry filled with spiced potatoes and peas. Street food perfection.', origin: 'North India' },
  ],
  US: [
    { name: 'Hamburger', description: "America's most iconic food export, beef patty in a bun, now eaten on every continent.", origin: 'German-American' },
    { name: 'BBQ Ribs', description: 'Slow-smoked pork or beef ribs with regional sauces from Texas to Tennessee.', origin: 'Southern USA' },
    { name: 'Apple Pie', description: 'As American as it gets, a cultural symbol as much as a dessert.', origin: 'Colonial America' },
    { name: 'Clam Chowder', description: 'Creamy soup of clams, potatoes, and onions. A New England institution.', origin: 'New England' },
  ],
};

const EMERGENCY: Record<string, EmergencyItem[]> = {
  PK: [
    { label: 'Police', number: '15', color: '#1d4ed8' },
    { label: 'Ambulance', number: '1122', color: '#dc2626' },
    { label: 'Fire', number: '16', color: '#ea580c' },
    { label: 'Rescue', number: '1122', color: '#16a34a' },
    { label: 'Emergency', number: '115', color: '#7c3aed' },
    { label: 'Women Helpline', number: '1043', color: '#db2777' },
    { label: 'Child Helpline', number: '1121', color: '#0891b2' },
    { label: 'Disaster', number: '1700', color: '#b45309' },
    { label: 'Edhi Foundation', number: '115', color: '#059669' },
  ],
  IN: [
    { label: 'Police', number: '100', color: '#1d4ed8' },
    { label: 'Ambulance', number: '108', color: '#dc2626' },
    { label: 'Fire', number: '101', color: '#ea580c' },
    { label: 'Women Helpline', number: '1091', color: '#db2777' },
    { label: 'Child Helpline', number: '1098', color: '#0891b2' },
  ],
  US: [
    { label: 'Emergency (all)', number: '911', color: '#dc2626' },
    { label: 'Non-emergency', number: '311', color: '#1d4ed8' },
    { label: 'Poison Control', number: '1-800-222-1222', color: '#7c3aed' },
    { label: 'Suicide Hotline', number: '988', color: '#059669' },
  ],
};

// ─── Card photos (owner review 3 Nov 2026: photo block on top, data below) ──
// CREDITS — every photo below is either already licensed in this repo or a
// single open-licence Wikimedia Commons file, licence verified on its file
// page before download and converted to WebP at card size:
//   cities/multan-hero.webp — Shah Rukn-e-Alam Shrine, Multan: Tahsin Shah,
//     CC BY-SA 4.0 (media registry verified)
//   cities/peshawar-hero.webp — Islamia College, Peshawar: Saadkhan12345,
//     CC0 (media registry verified)
//   cities/faisalabad-hero.webp — Ghanta Ghar, Faisalabad: Bijay Chaurasia,
//     CC BY-SA 4.0 (media registry verified)
//   cities/rawalpindi-hero.webp — Saddar, Rawalpindi: Idontknow1213,
//     CC BY-SA 4.0 (media registry verified)
//   cities/{lahore,karachi,islamabad}-hero.webp — repo images from earlier
//     verified batches (see media registry)
//   personalities/muhammad-ali-jinnah.webp — File:Muhammad Ali Jinnah.jpg,
//     Ministry of Information & Broadcasting, Government of Pakistan,
//     public domain
//   home28/pers-iqbal.webp — Iqbal Academy Pakistan, public domain
//   personalities/imran-khan.webp — World Economic Forum, CC BY-SA 2.0
//   personalities/wasim-akram.webp — Arijit Basak via Flickr, CC BY 2.0
//   personalities/nusrat-fateh-ali-khan.webp — Thomas Rome via Flickr,
//     CC BY 2.0
//   personalities/abdus-salam.webp — File:Abdus Salam 1987.jpg,
//     Bart Molendijk / Anefo, CC BY-SA 3.0 nl
//   personalities/malala-yousafzai.webp —
//     File:Malala Yousafzai 2023 portrait 2x3.jpg, flowcomm, CC BY 2.0
//   personalities/abdul-sattar-edhi.webp — File:Abdul Sattar Edhi.jpg,
//     Hussain, CC BY-SA 3.0
//   country-pakistan/food-biryani.webp — File:Chicken Hyderabadi Biryani.JPG,
//     Dheerajk88, CC BY-SA 4.0
//   country-pakistan/food-chapli-kebab.webp — File:Chapli Kebab.jpg,
//     Murcotipton, CC BY-SA 3.0
//   country-pakistan/food-lassi.webp — File:Lassi 1.jpg,
//     Gaurav Dhwaj Khadka, CC BY-SA 4.0
//   country-pakistan/resource-khewra-salt.webp —
//     File:Khewra Salt Mines 03.jpg, Shahzaib Damn Cruze, CC BY-SA 4.0
//   country-pakistan/heritage-badshahi-mosque.webp —
//     File:Badshahi mosque of Lahore, Pakistan.jpg, Zapata1000,
//     CC BY-SA 4.0 (media registry verified)
//   country-pakistan/heritage-mohenjo-daro.webp —
//     File:Mohenjo-daro.jpg, Saqib Qayyum, CC BY-SA 3.0
//   country-pakistan/heritage-shalimar-gardens.webp —
//     File:Shalimar Gardens, Lahore.jpg, M Umair Astro, CC BY-SA 4.0
//     (media registry verified)
//   country-pakistan/heritage-lahore-fort.webp —
//     File:Lahore Fort view from Baradari.jpg, Rohaan Bhatti,
//     CC BY-SA 3.0 (Commons API extmetadata verified)
//   country-pakistan/heritage-faisal-mosque.webp —
//     File:Faisal Mosque in Islamabad.jpg, Guilhem Vellut, CC BY 2.0
//     (media registry verified)
//   home28/ctry-india.webp (neighbour card) — Red Fort: Syed Sajidul Islam,
//     CC BY-SA 4.0
//   flags/{af,ir}.png — national flags, public domain (vendored from
//     Wikimedia Commons); flags/{in,cn,pk,ca}.png already vendored in repo.
//   Before-8 batch (6 Nov 2026): the IN/US hero + landmark photos that
//   used to be Pexels hotlinks are local Commons files now, every
//   licence verified via the Commons API extmetadata channel and every
//   photo viewed before wiring (registry: docs/media-registry/subjects/
//   taj-mahal, red-fort, gateway-of-india, hawa-mahal,
//   statue-of-liberty, grand-canyon, golden-gate-bridge,
//   mount-rushmore):
//   country-india/hero-taj-mahal.webp: File:Taj Mahal, Agra, India
//     edit3.jpg, Yann Forget, edited by King of Hearts, CC BY-SA 3.0
//   country-india/landmark-taj-mahal.webp: File:Agra-Taj Mahal-View
//     from the Mughal garden reflecting pond-20131019.jpg, Daniel
//     Villafruela, CC BY-SA 3.0
//   country-india/landmark-red-fort.webp: Lahori Gate, Red Fort:
//     Rickard Törnblad, CC BY-SA 4.0
//   country-india/landmark-gateway-of-india.webp: Gateway of India in
//     the evening: SriSriChinmaya, CC BY-SA 4.0
//   country-india/landmark-hawa-mahal.webp: Hawa Mahal east facade:
//     Chainwit., CC BY-SA 4.0
//   country-united-states/hero-statue-of-liberty.webp:
//     File:Statue of Liberty, NY.jpg, William Warby, CC BY 2.0
//   country-united-states/landmark-statue-of-liberty.webp: Liberty
//     Island aerial: Don Ramey Logan, CC BY 4.0
//   country-united-states/landmark-grand-canyon.webp: Grand Canyon
//     Hopi Point with rainbow 2013: Tuxyso, CC BY-SA 3.0
//   country-united-states/landmark-golden-gate.webp: Golden Gate
//     Bridge from Marshall's Beach: Frank Schulenburg, CC BY-SA 4.0
//   country-united-states/landmark-mount-rushmore.webp: Mount
//     Rushmore Monument: Dean Franklin, public domain
// Subjects with no verifiable open-licence photo keep the text card and
// are reported, never filled with a wrong-subject image.
const CITY_CARD_IMAGES: Record<string, string> = {
  karachi: '/images/cities/karachi-hero.webp',
  lahore: '/images/cities/lahore-hero.webp',
  islamabad: '/images/cities/islamabad-hero.webp',
  multan: '/images/cities/multan-hero.webp',
  peshawar: '/images/cities/peshawar-hero.webp',
  faisalabad: '/images/cities/faisalabad-hero.webp',
  rawalpindi: '/images/cities/rawalpindi-hero.webp',
};

const PERSONALITY_PHOTOS: Record<string, string> = {
  'Quaid-e-Azam Jinnah': '/images/personalities/muhammad-ali-jinnah.webp',
  'Allama Iqbal': '/images/home28/pers-iqbal.webp',
  'Imran Khan': '/images/personalities/imran-khan.webp',
  'Wasim Akram': '/images/personalities/wasim-akram.webp',
  'Nusrat Fateh Ali Khan': '/images/personalities/nusrat-fateh-ali-khan.webp',
  'Dr Abdus Salam': '/images/personalities/abdus-salam.webp',
  'Malala Yousafzai': '/images/personalities/malala-yousafzai.webp',
  'Abdul Sattar Edhi': '/images/personalities/abdul-sattar-edhi.webp',
};

// Object positions measured per portrait (3 Nov 2026) so the complete
// head — hair to chin — stays inside the 4/5 frame: Iqbal's head spans
// y 0–83% of his portrait, Wasim's y 2–80%, Imran's y 1–79%, Nusrat's
// head sits right-of-centre in a square photo (x 19–94%).
const PERSONALITY_POS: Record<string, string> = {
  'Quaid-e-Azam Jinnah': '50% 0%',
  'Allama Iqbal': '50% 0%',
  'Imran Khan': '50% 0%',
  'Wasim Akram': '50% 0%',
  'Nusrat Fateh Ali Khan': '80% 50%',
  'Dr Abdus Salam': '50% 50%',
  'Malala Yousafzai': '50% 20%',
  'Abdul Sattar Edhi': '50% 0%',
};

const FOOD_PHOTOS: Record<string, string> = {
  Biryani: '/images/country-pakistan/food-biryani.webp',
  'Chapli Kebab': '/images/country-pakistan/food-chapli-kebab.webp',
  Lassi: '/images/country-pakistan/food-lassi.webp',
  Nihari: '/images/country-pakistan/food-nihari.webp',
  'Halwa Puri': '/images/country-pakistan/food-halwa-puri.webp',
  Karahi: '/images/country-pakistan/food-karahi.webp',
  // Phase 2 (2026-11-08): India and USA cards get the same photo
  // standard; records in docs/media-registry/subjects/foods-phase2.json.
  // India also has a "Biryani" card, so its photo is keyed by country
  // code to keep the two biryanis apart (see the lookup in the foods
  // section render).
  'IN:Biryani': '/images/foods/india-biryani.webp',
  'Butter Chicken': '/images/foods/butter-chicken.webp',
  'Masala Dosa': '/images/foods/masala-dosa.webp',
  Samosa: '/images/foods/samosa.webp',
  Hamburger: '/images/foods/hamburger.webp',
  'BBQ Ribs': '/images/foods/bbq-ribs.webp',
  'Apple Pie': '/images/foods/apple-pie.webp',
  'Clam Chowder': '/images/foods/clam-chowder.webp',
};

// Credits for the food photos; each licence was verified via the
// Commons API extmetadata channel for the exact file and the record is
// kept in docs/media-registry/subjects/. The first three entries are
// the 3 Nov 2026 photos whose Commons file titles were stored in the
// CREDITS comment above; their creator + licence were re-verified
// through the API in the 4 Nov fix batch before this caption was added.
const FOOD_PHOTO_CREDITS: Record<string, string> = {
  Biryani: 'Dheerajk88 · CC BY-SA 4.0, via Wikimedia Commons',
  'Chapli Kebab': 'Murcotipton · CC BY-SA 3.0, via Wikimedia Commons',
  Lassi: 'Gaurav Dhwaj Khadka · CC BY-SA 4.0, via Wikimedia Commons',
  Nihari: 'Sidheeq · CC BY-SA 4.0, via Wikimedia Commons',
  'Halwa Puri': 'Robin Crusoe · CC BY-SA 4.0, via Wikimedia Commons',
  Karahi: 'Kskhh · CC BY-SA 4.0, via Wikimedia Commons',
  'IN:Biryani': 'Sumit Surai · CC BY-SA 4.0, via Wikimedia Commons',
  'Butter Chicken': 'stu_spivack · CC BY-SA 2.0, via Wikimedia Commons',
  'Masala Dosa': 'Marajozkee · CC BY-SA 4.0, via Wikimedia Commons',
  Samosa: 'Ryan Snyder · CC BY 2.0, via Wikimedia Commons',
  Hamburger: 'Len Rizzi · Public domain, via Wikimedia Commons',
  'BBQ Ribs': 'Willis Lam · CC BY-SA 2.0, via Wikimedia Commons',
  'Apple Pie': 'Shisma · CC BY 4.0, via Wikimedia Commons',
  'Clam Chowder': 'Jon Sullivan · Public domain, via Wikimedia Commons',
};

const RESOURCE_PHOTOS: Record<string, string> = {
  Salt: '/images/country-pakistan/resource-khewra-salt.webp',
  'Natural Gas': '/images/country-pakistan/resource-natural-gas.webp',
  Coal: '/images/country-pakistan/resource-coal.webp',
  'Copper & Gold': '/images/country-pakistan/resource-copper-gold.webp',
  Gemstones: '/images/country-pakistan/resource-gemstones.webp',
  Water: '/images/country-pakistan/resource-water.webp',
};

// Same verified batch (4 Nov 2026). The Copper & Gold photo shows the
// Saindak copper-gold mine in Chagai, Balochistan; the Gemstones photo
// is an emerald crystal from the Mingora mines, Swat; the Water photo
// is Tarbela Dam on the Indus. Natural Gas and Coal are generic subject
// photos (a gas flame row, a coal specimen) and claim no location.
const RESOURCE_PHOTO_CREDITS: Record<string, string> = {
  Salt: 'Shahzaib Damn Cruze · CC BY-SA 4.0, via Wikimedia Commons',
  'Natural Gas': 'Matthew Bellemare · CC BY-SA 3.0, via Wikimedia Commons',
  Coal: 'Amcyrus2012 · CC BY 4.0, via Wikimedia Commons',
  'Copper & Gold': 'Faiqah A Jabbar · CC BY-SA 4.0, via Wikimedia Commons',
  Gemstones: 'Parent Géry · CC BY-SA 3.0, via Wikimedia Commons',
  Water: 'USAID · Public domain, via Wikimedia Commons',
};

// Landmark card photos + credits for every built country (the map was
// Pakistan-only until the before-8 batch, 6 Nov 2026, which replaced
// the India and United States Pexels hotlinks with local Commons files
// on the same pattern; each photo was viewed before wiring so every
// landmark shows its own true subject: the old set showed one Pexels
// photo, 208371, a Gateway of India shot, as both Gateway of India and
// Mount Rushmore).
const HERITAGE_PHOTOS: Record<string, string> = {
  'Badshahi Mosque': '/images/country-pakistan/heritage-badshahi-mosque.webp',
  'Mohenjo-daro': '/images/country-pakistan/heritage-mohenjo-daro.webp',
  'Shalimar Gardens': '/images/country-pakistan/heritage-shalimar-gardens.webp',
  'Lahore Fort': '/images/country-pakistan/heritage-lahore-fort.webp',
  'Faisal Mosque': '/images/country-pakistan/heritage-faisal-mosque.webp',
  K2: '/images/country-pakistan/heritage-k2.webp',
  'Taj Mahal': '/images/country-india/landmark-taj-mahal.webp',
  'Red Fort': '/images/country-india/landmark-red-fort.webp',
  'Gateway of India': '/images/country-india/landmark-gateway-of-india.webp',
  'Hawa Mahal': '/images/country-india/landmark-hawa-mahal.webp',
  'Statue of Liberty': '/images/country-united-states/landmark-statue-of-liberty.webp',
  'Grand Canyon': '/images/country-united-states/landmark-grand-canyon.webp',
  'Golden Gate Bridge': '/images/country-united-states/landmark-golden-gate.webp',
  'Mount Rushmore': '/images/country-united-states/landmark-mount-rushmore.webp',
};

const HERITAGE_PHOTO_CREDITS: Record<string, string> = {
  'Badshahi Mosque': 'Zapata1000 · CC BY-SA 4.0, via Wikimedia Commons',
  'Mohenjo-daro': 'Saqib Qayyum · CC BY-SA 3.0, via Wikimedia Commons',
  'Shalimar Gardens': 'M Umair Astro · CC BY-SA 4.0, via Wikimedia Commons',
  'Lahore Fort': 'Rohaan Bhatti · CC BY-SA 3.0, via Wikimedia Commons',
  'Faisal Mosque': 'Guilhem Vellut · CC BY 2.0, via Wikimedia Commons',
  K2: 'Svy123 · CC BY 3.0, via Wikimedia Commons',
  'Taj Mahal': 'Daniel Villafruela · CC BY-SA 3.0, via Wikimedia Commons',
  'Red Fort': 'Rickard Törnblad · CC BY-SA 4.0, via Wikimedia Commons',
  'Gateway of India': 'SriSriChinmaya · CC BY-SA 4.0, via Wikimedia Commons',
  'Hawa Mahal': 'Chainwit. · CC BY-SA 4.0, via Wikimedia Commons',
  'Statue of Liberty': 'Don Ramey Logan · CC BY 4.0, via Wikimedia Commons',
  'Grand Canyon': 'Tuxyso · CC BY-SA 3.0, via Wikimedia Commons',
  'Golden Gate Bridge': 'Frank Schulenburg · CC BY-SA 4.0, via Wikimedia Commons',
  'Mount Rushmore': 'Dean Franklin · Public domain, via Wikimedia Commons',
};

const NEIGHBOUR_FLAG_FILES: Record<string, string> = {
  india: 'in', afghanistan: 'af', iran: 'ir', china: 'cn',
  pakistan: 'pk', canada: 'ca',
};

const NEIGHBOUR_PHOTOS: Record<string, string> = {
  india: '/images/home28/ctry-india.webp',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatNumber(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return n.toString();
}

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

// ─── Live weather / rates helpers ────────────────────────────────────────────
// WMO weather codes (Open-Meteo) to a plain condition label and a
// lucide icon. No emoji labels anywhere on this page.
function weatherCondition(code: number | null): string {
  if (code === null) return '';
  if (code === 0) return 'Clear';
  if (code === 1) return 'Mainly clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Fog';
  if (code >= 51 && code <= 55) return 'Drizzle';
  if (code === 56 || code === 57) return 'Freezing drizzle';
  if (code >= 61 && code <= 65) return 'Rain';
  if (code === 66 || code === 67) return 'Freezing rain';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Changeable';
}

function WeatherIcon({ code, color }: { code: number | null; color: string }) {
  const cls = 'w-8 h-8 mx-auto mb-2';
  const style = { color };
  if (code === 0 || code === 1) return <Sun className={cls} style={style} aria-hidden="true" />;
  if (code === 2) return <CloudSun className={cls} style={style} aria-hidden="true" />;
  if (code === 45 || code === 48) return <CloudFog className={cls} style={style} aria-hidden="true" />;
  if (code !== null && code >= 95) return <CloudLightning className={cls} style={style} aria-hidden="true" />;
  if (code !== null && ((code >= 71 && code <= 77) || code === 85 || code === 86))
    return <CloudSnow className={cls} style={style} aria-hidden="true" />;
  if (code !== null && code >= 51) return <CloudRain className={cls} style={style} aria-hidden="true" />;
  return <Cloud className={cls} style={style} aria-hidden="true" />;
}

async function jget(url: string): Promise<any | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

const fmtRate = (n: number, digits = 0) =>
  n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

// ─── Section Header ───────────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, title, accent }: { icon: any; title: string; accent: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="w-1.5 h-7 rounded-full flex-shrink-0" style={{ backgroundColor: accent }} />
      <Icon className="w-5 h-5 flex-shrink-0" style={{ color: accent }} />
      <h2 className="text-xl font-bold text-white">{title}</h2>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CountryPage({ wbPopulation, wbEconomy, news }: {
  wbPopulation?: { value: number; year: number } | null;
  wbEconomy?: WBValues | null;
  news?: NewsArticle[];
} = {}) {
  const params = useParams<{ country: string }>();
  // Template data below is local and synchronous — initialize state from
  // it so the server render contains the full page (real content for
  // crawlers and first paint) instead of a "Loading..." shell. The effect
  // further down still re-runs on client-side navigation.
  const initialCountry = COUNTRIES[((params.country as string) || '').toLowerCase()] || null;
  const initialCode = initialCountry?.code;
  const [country, setCountry] = useState<Country | null>(initialCountry);
  const [cities, setCities] = useState<CityWeather[]>(initialCode ? MAJOR_CITIES[initialCode] || [] : []);
  const [majorCities, setMajorCities] = useState<SupabaseCity[]>([]);
  const [majorCitiesLoading, setMajorCitiesLoading] = useState(true);
  const [provinces, setProvinces] = useState<Province[]>(initialCode ? PROVINCES[initialCode] || [] : []);
  const [personalities, setPersonalities] = useState<Personality[]>(initialCode ? PERSONALITIES[initialCode] || [] : []);
  const [activeCategory, setActiveCategory] = useState('All');
  const [landmarks, setLandmarks] = useState<Landmark[]>(initialCode ? LANDMARKS[initialCode] || [] : []);
  const [economy, setEconomy] = useState<Economy | null>(initialCode ? ECONOMIES[initialCode] || null : null);
  const [teams, setTeams] = useState<NationalTeam[]>(initialCode ? NATIONAL_TEAMS[initialCode] || [] : []);
  const [holidays, setHolidays] = useState<Holiday[]>(initialCode ? HOLIDAYS[initialCode] || [] : []);
  const [activeHolidayType, setActiveHolidayType] = useState('All');
  const [neighbors, setNeighbors] = useState<Neighbor[]>(initialCode ? NEIGHBORS[initialCode] || [] : []);
  const [rates, setRates] = useState<RateItem[]>(initialCode ? RATES[initialCode] || [] : []);
  const [resources, setResources] = useState<Resource[]>(initialCode ? RESOURCES[initialCode] || [] : []);
  const [foods, setFoods] = useState<FoodItem[]>(initialCode ? FOODS[initialCode] || [] : []);
  const [emergency, setEmergency] = useState<EmergencyItem[]>(initialCode ? EMERGENCY[initialCode] || [] : []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const slug = params.country as string;
    const key = slug.toLowerCase();
    const countryData = COUNTRIES[key] || null;

    if (!countryData) {
      setCountry(null);
      setLoading(false);
      return;
    }

    setCountry(countryData);
    setCities(MAJOR_CITIES[countryData.code] || []);
    setProvinces(PROVINCES[countryData.code] || []);
    setPersonalities(PERSONALITIES[countryData.code] || []);
    setLandmarks(LANDMARKS[countryData.code] || []);
    setEconomy(ECONOMIES[countryData.code] || null);
    setTeams(NATIONAL_TEAMS[countryData.code] || []);
    setHolidays(HOLIDAYS[countryData.code] || []);
    setNeighbors(NEIGHBORS[countryData.code] || []);
    setRates(RATES[countryData.code] || []);
    setResources(RESOURCES[countryData.code] || []);
    setFoods(FOODS[countryData.code] || []);
    setEmergency(EMERGENCY[countryData.code] || []);
    setLoading(false);
  }, [params]);

  // Real Supabase-backed major cities for THIS country's URL slug — works for
  // any of the 195 countries as soon as rows exist in the `cities` table,
  // independent of the hardcoded COUNTRIES/PROVINCES fallback data above.
  useEffect(() => {
    const countrySlug = (params.country as string || '').toLowerCase();
    if (!countrySlug) return;
    let cancelled = false;
    setMajorCitiesLoading(true);

    // Snapshot cities (static conversion): same rows the live query
    // returned, baked at build from the 20 Dec 2026 export.
    const data = SNAPSHOT_CITIES
      .filter((r) => r.country_slug === countrySlug)
      .sort((a, b) => Number(b.population ?? 0) - Number(a.population ?? 0))
      .slice(0, 6)
      .map((r) => ({
        name: r.name as string,
        city_slug: r.slug as string,
        province_slug: r.province_slug as string,
        population: r.population as number,
        primary_color: r.primary_color as string,
        famous_for: r.tagline as string,
      }));
    if (!cancelled) {
      setMajorCities(data.map((row) => ({
        ...row,
        population: censusPopulationOr(`${countrySlug}/${row.province_slug}/${row.city_slug}`, row.population),
      })));
      setMajorCitiesLoading(false);
    }

    return () => { cancelled = true; };
  }, [params]);

  // Live weather + market rates (20 Dec 2026 visual check fix).
  // Weather: Open-Meteo current conditions for the six major
  // cities, replacing the empty baked cards on load. Rates:
  // gold-api XAU/XAG spot and the ExchangeRate-API open USD rates,
  // the same keyless feeds as the Pakistan hub pages, replacing
  // the dated snapshot. A failed feed leaves the dated snapshot
  // (Pakistan) or the loading label (India/USA) in place and the
  // section source line says which state is on screen.
  const [weatherState, setWeatherState] = useState<'loading' | 'live' | 'failed'>('loading');
  const [ratesLive, setRatesLive] = useState(false);
  const [fxLive, setFxLive] = useState<number | null>(null);
  const countryCode = country?.code;
  useEffect(() => {
    if (!countryCode) return;
    const base = MAJOR_CITIES[countryCode] || [];
    if (!base.length) return;
    let cancelled = false;
    setWeatherState('loading');
    const lats = base.map((c) => c.lat).join(',');
    const lngs = base.map((c) => c.lng).join(',');
    jget(
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,weather_code&timezone=auto`,
    ).then((d) => {
      if (cancelled) return;
      const rows = Array.isArray(d) ? d : d ? [d] : [];
      const next = base.map((c, i) => {
        const cur = rows[i]?.current;
        const temp = typeof cur?.temperature_2m === 'number' ? Math.round(cur.temperature_2m) : null;
        const code = typeof cur?.weather_code === 'number' ? cur.weather_code : null;
        return { ...c, temp, code, condition: weatherCondition(code) };
      });
      if (next.some((c) => c.temp !== null)) {
        setCities(next);
        setWeatherState('live');
      } else {
        setWeatherState('failed');
      }
    });
    return () => { cancelled = true; };
  }, [countryCode]);

  useEffect(() => {
    if (!countryCode) return;
    let cancelled = false;
    (async () => {
      const [fx, xau, xag] = await Promise.all([
        jget('https://open.er-api.com/v6/latest/USD'),
        jget('https://api.gold-api.com/price/XAU'),
        jget('https://api.gold-api.com/price/XAG'),
      ]);
      if (cancelled) return;
      const ratesUsd = fx?.rates as Record<string, number> | undefined;
      const goldUsd = typeof xau?.price === 'number' ? xau.price : null;
      const silverUsd = typeof xag?.price === 'number' ? xag.price : null;
      const liveNote = 'Live, refreshed in your browser';
      const items: RateItem[] = [];
      if (countryCode === 'PK' && ratesUsd?.PKR) {
        const pkr = ratesUsd.PKR;
        setFxLive(pkr);
        if (goldUsd) {
          const perGram = (goldUsd / 31.1035) * pkr;
          items.push({ label: 'Gold 24K (per gram)', value: `PKR ${fmtRate(perGram)}`, note: liveNote });
          items.push({ label: 'Gold 22K (per gram)', value: `PKR ${fmtRate(perGram * (22 / 24))}`, note: liveNote });
        }
        if (silverUsd) {
          items.push({ label: 'Silver (per gram)', value: `PKR ${fmtRate((silverUsd / 31.1035) * pkr)}`, note: liveNote });
        }
        items.push({ label: 'USD/PKR', value: fmtRate(pkr, 2), note: liveNote });
        for (const [label, code] of [['EUR/PKR', 'EUR'], ['GBP/PKR', 'GBP'], ['SAR/PKR', 'SAR'], ['AED/PKR', 'AED']] as const) {
          if (ratesUsd[code]) items.push({ label, value: fmtRate(pkr / ratesUsd[code], 2), note: liveNote });
        }
        items.push({ label: 'Petrol (per litre)', value: `PKR ${PETROL_BAKED.prices[0].perLitre}`, note: `OGRA notified, ${PETROL_BAKED.effectiveFrom}` });
        items.push({ label: 'Diesel (per litre)', value: `PKR ${PETROL_BAKED.prices[1].perLitre}`, note: `OGRA notified, ${PETROL_BAKED.effectiveFrom}` });
      } else if (countryCode === 'IN' && ratesUsd?.INR) {
        const inr = ratesUsd.INR;
        setFxLive(inr);
        if (goldUsd) items.push({ label: 'Gold 24K (per gram)', value: `₹${fmtRate((goldUsd / 31.1035) * inr)}`, note: liveNote });
        if (silverUsd) items.push({ label: 'Silver (per gram)', value: `₹${fmtRate((silverUsd / 31.1035) * inr)}`, note: liveNote });
        items.push({ label: 'USD/INR', value: fmtRate(inr, 2), note: liveNote });
        if (ratesUsd.EUR) items.push({ label: 'EUR/INR', value: fmtRate(inr / ratesUsd.EUR, 2), note: liveNote });
      } else if (countryCode === 'US') {
        if (goldUsd) items.push({ label: 'Gold 24K (per troy oz)', value: `$${fmtRate(goldUsd)}`, note: liveNote });
        if (silverUsd) items.push({ label: 'Silver (per troy oz)', value: `$${fmtRate(silverUsd, 2)}`, note: liveNote });
      }
      if (items.length) {
        setRates(items);
        setRatesLive(true);
      }
    })();
    return () => { cancelled = true; };
  }, [countryCode]);

  // Live multi-faith calendar dates (owner review 3 Nov 2026). The old
  // cards hard-coded "24 Dhul Hijjah 1446" and "23 June 2026", which went
  // stale. Dates are now computed on the visitor's device with the same
  // Intl calendar support the rest of the site uses for the Hijri date
  // (HoroscopeSection uses Intl.DateTimeFormat with the islamic
  // calendar). A card renders ONLY when the runtime resolves the real
  // calendar requested — where a calendar is unavailable (for example
  // the Hindu lunisolar calendar, which Intl does not implement) the
  // card is omitted instead of showing a fixed or wrong date, and the
  // hard-coded festival/event claims that went with the old cards are
  // gone. Nothing here is a stored date.
  const [faithDates, setFaithDates] = useState<{ faith: string; date: string }[]>([]);
  useEffect(() => {
    const now = new Date();
    const out: { faith: string; date: string }[] = [];
    const add = (faith: string, locale: string, calendar: string) => {
      try {
        const fmt = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' });
        if (fmt.resolvedOptions().calendar !== calendar) return;
        out.push({ faith, date: fmt.format(now) });
      } catch { /* calendar unsupported in this runtime */ }
    };
    add('Islamic (Hijri)', 'en-u-ca-islamic', 'islamic');
    add('Christian (Gregorian)', 'en-GB', 'gregory');
    add('Hindu (Panchang)', 'en-u-ca-hindu', 'hindu');
    add('Jewish (Hebrew)', 'en-u-ca-hebrew', 'hebrew');
    setFaithDates(out);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0a0f1e' }}>
        <div className="animate-pulse text-white text-lg">Loading...</div>
      </div>
    );
  }

  // FIX-POP1 (billi audit): the displayed population is the World Bank's
  // latest SP.POP.TOTL for this country, fetched server-side through the
  // same worldbank.ts path as the economy data. Pakistan's dated fallback
  // (255,219,554 — WB 2025) applies only when the live value is absent.
  const popFigure = wbPopulation ?? (country?.slug === 'pakistan' ? { value: 255219554, year: 2025 } : null);

  // Economy display figures: World Bank latest values passed from the
  // server (same fetch as the population above), each carrying its data
  // year. A figure the Bank did not return is hidden, never replaced by
  // the old undated static table (which showed Pakistan inflation at
  // 28.2%, the 2023 annual figure, as if current).
  const fmtWbUsd = (v: number): string =>
    v >= 1e12 ? `$${(v / 1e12).toFixed(2)}T` : v >= 1e9 ? `$${(v / 1e9).toFixed(1).replace(/\.0$/, '')}B` : `$${formatNumber(v)}`;
  const fmtWbPct = (v: number): string => `${Number(v.toFixed(2))}%`;
  const wbStats = wbEconomy ? {
    gdp: wbEconomy.gdpUsd ? { value: fmtWbUsd(wbEconomy.gdpUsd.value), year: wbEconomy.gdpUsd.year } : null,
    growth: wbEconomy.gdpGrowth ? { value: fmtWbPct(wbEconomy.gdpGrowth.value), year: wbEconomy.gdpGrowth.year } : null,
    inflation: wbEconomy.inflation ? { value: fmtWbPct(wbEconomy.inflation.value), year: wbEconomy.inflation.year } : null,
    unemployment: wbEconomy.unemployment ? { value: fmtWbPct(wbEconomy.unemployment.value), year: wbEconomy.unemployment.year } : null,
  } : null;
  const wbStatList = wbStats
    ? [
        wbStats.gdp && { key: 'gdp', label: 'GDP', ...wbStats.gdp },
        wbStats.growth && { key: 'growth', label: 'Growth Rate', ...wbStats.growth },
        wbStats.inflation && { key: 'inflation', label: 'Inflation', ...wbStats.inflation },
        wbStats.unemployment && { key: 'unemployment', label: 'Unemployment', ...wbStats.unemployment },
      ].filter((s): s is { key: string; label: string; value: string; year: number } => Boolean(s))
    : [];

  if (!country) {
    const slug = (params.country as string) || '';
    const name = slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0a0f1e' }}>
        <div className="text-center px-6">
          <Globe className="w-14 h-14 mx-auto mb-4 text-cyan-400" aria-hidden="true" />
          <p className="text-cyan-400 text-sm font-semibold uppercase tracking-wide mb-2">Country Guide</p>
          <h1 className="text-white text-3xl md:text-4xl font-bold mb-3">{name}</h1>
          <p className="text-white/60 max-w-md mx-auto mb-6">
            We&apos;re building out the full country profile for {name}, capital city data,
            economy, culture and more. Check back soon.
          </p>
          <Link href="/countries" className="inline-block px-6 py-3 rounded-full bg-cyan-500 hover:bg-cyan-400 text-black font-semibold transition-colors">
            Explore other countries
          </Link>
        </div>
      </div>
    );
  }

  const accent = country.primaryColor;
  const bg = '#0a0f1e';
  const cardBg = 'rgba(255,255,255,0.04)';
  const cardBorder = `${accent}30`;

  const personalityCategories = ['All', ...Array.from(new Set(personalities.map(p => p.category)))];
  const filteredPersonalities = activeCategory === 'All' ? personalities : personalities.filter(p => p.category === activeCategory);
  const holidayTypes = ['All', ...Array.from(new Set(holidays.map(h => h.type)))];
  const filteredHolidays = activeHolidayType === 'All' ? holidays : holidays.filter(h => h.type === activeHolidayType);

  // ── B9: Pakistan Assistant (Phase 1) snapshot ───────────────────────
  // ONLY this page's own data: World Bank population (server prop),
  // provinces/capital (page dataset), emergency numbers (page panel),
  // holidays (page list). No live prayer/weather/gold panel exists at
  // country level, so those fields are null and the bot answers
  // "I don't have that yet" + the real section anchor — never a
  // capital-city figure passed off as a national one. The page's
  // static market-rates/weather cards are NOT fed to the bot (they
  // are dated fallbacks, not live feeds).
  const pakistanAssistantSnapshot = country
    ? {
        scopeName: 'Pakistan',
        countryCode: 'PK',
        basePath: '/pakistan',
        prayerTimes: null,
        temp: null,
        feelsLike: null,
        weatherDesc: null,
        rainMm: null,
        goldPerGram: null,
        goldPerTola: null,
        police: emergency.find((e) => e.label === 'Police')?.number ?? '15',
        ambulance: emergency.find((e) => e.label === 'Ambulance')?.number ?? '1122',
        fire: emergency.find((e) => e.label === 'Fire')?.number ?? '16',
        eventsCount: holidays.length,
        links: {
          prayerTimes: { label: 'Faith & spiritual section', href: '#faith' },
          weather: { label: 'Weather today section', href: '#weather' },
          rates: { label: 'Market rates section', href: '#rates' },
          events: { label: 'Holidays & events section', href: '#holidays' },
          emergency: { label: 'Emergency contacts section', href: '#emergency' },
        },
        topics: 'emergency numbers, holidays and events, its capital, provinces and cities',
        extraFacts: [
          {
            keywords: ['capital'],
            answer: `${country.capital} is the capital of Pakistan.`,
            link: { label: 'Islamabad city guide', href: '/pakistan/islamabad-capital-territory/islamabad' },
          },
          {
            keywords: ['province', 'territor'],
            answer: `The provinces and territories listed on this page are: ${provinces.map((p) => p.name).join(', ')}.`,
            link: { label: 'Provinces section', href: '#provinces' },
          },
          ...(wbPopulation
            ? [
                {
                  keywords: ['population', 'how many people'],
                  answer: `Pakistan's population is ${wbPopulation.value.toLocaleString('en-US')} (World Bank, ${wbPopulation.year}).`,
                  link: { label: 'Country facts section', href: '#glance' },
                },
              ]
            : []),
        ],
        sectionLinks: {
          news: { label: 'News section', href: '#news' },
          sports: { label: 'Sports section', href: '#sports' },
          economy: { label: 'Economy section', href: '#economy' },
          places: { label: 'Must-see section', href: '#places' },
          food: { label: 'Famous foods section', href: '#foods' },
          jobs: { label: 'Economy section', href: '#economy' },
          holidays: { label: 'Holidays & events section', href: '#holidays' },
          glance: { label: 'Country facts section', href: '#glance' },
        },
      }
    : null;

  return (
    <div className="min-h-screen" style={{ backgroundColor: bg }}>

      {/* Plain ground only: the aurora orbs and flag-symbol
          watermark layer sat over/near the hero photo and behind
          the fact cards (20 Dec 2026 visual check), so both are
          removed from the country page. */}

      {/* Breadcrumb */}
      <div className="relative z-10 px-4 pt-4 pb-2 max-w-6xl mx-auto">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-gray-300 transition-colors">World</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-white">{country.name}</span>
        </div>
      </div>
      {/* Hero */}
      <div className="relative z-10 h-80 md:h-[26rem] overflow-hidden">
        {/* object-position measured on the Badshahi Mosque hero
            (1280x847): domes and minaret tops sit in the top fifth,
            the courtyard fills the bottom two fifths, so the frame
            anchors high instead of centre-cropping the domes. */}
        <img src={country.heroImage} alt={country.name} fetchPriority="high" className="w-full h-full object-cover" style={{ objectPosition: '50% 18%' }} />
        <div className="absolute inset-x-0 bottom-0 h-2/5" style={{ background: `linear-gradient(to top, ${bg} 8%, transparent)` }} />
        <div className="absolute bottom-6 left-6 md:left-8">
          <div className="flex items-center gap-4">
            <img src={`/images/flags/${country.code.toLowerCase()}.png`} alt={`Flag of ${country.name}`}
              className="h-14 md:h-16 w-auto rounded-md border border-white/25 shadow-lg" />
            <div>
              <h1 className="text-4xl md:text-5xl font-black" style={{ color: accent }}>{country.name}</h1>
              <p className="text-gray-300 text-base mt-1">{country.tagline}</p>
              <p className="text-gray-500 text-sm">{country.region} · {country.continent}</p>
            </div>
          </div>
        </div>
      </div>

      {country.heroCredit && (
        <div className="relative z-10 max-w-6xl mx-auto px-4">
          <p className="text-xs text-gray-500 pt-2">Photo: {country.heroCredit}</p>
        </div>
      )}

      <div className="relative z-10 max-w-6xl mx-auto px-4 pb-20 space-y-14 pt-8">

        {/* ── 1. COUNTRY FACTS ── */}
        <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="glance">
          <SectionHeader icon={Globe} title="Country Facts" accent={accent} />
          <p className="text-gray-400 text-sm leading-relaxed mb-5">
            {generateFactsParagraph(country.name, country.capital)}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {[
              { label: popFigure ? `Population · World Bank ${popFigure.year}` : 'Population', value: formatNumber(popFigure?.value ?? country.population), Icon: Users },
              { label: 'Area', value: `${formatNumber(country.area)} km²`, Icon: MapIcon },
              { label: 'Capital', value: country.capital, Icon: Building2 },
              { label: 'Currency', value: country.currency.split('(')[0].trim(), Icon: Banknote },
              { label: 'Languages', value: country.languages.slice(0, 2).join(', '), Icon: Languages },
              { label: 'Major Faith', value: `${country.majorFaith} ${country.majorFaithPct}%`, Icon: BookOpen },
              { label: 'Timezone', value: country.timezone, Icon: Clock },
              { label: 'Independence', value: country.independence, Icon: CalendarDays },
              { label: 'Government', value: country.government, Icon: Landmark },
              { label: 'Climate', value: country.climate, Icon: Thermometer },
            ].map(item => (
              <div key={item.label} className="rounded-xl p-4 border" style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                <item.Icon className="w-5 h-5 mb-2" style={{ color: accent }} aria-hidden="true" />
                <div className="text-gray-500 text-xs mb-1">{item.label}</div>
                <div className="text-white text-sm font-semibold leading-tight">{item.value}</div>
              </div>
            ))}
          </div>
          <p className="text-gray-500 text-sm leading-relaxed mt-5">
            {generateFactsAfter(country.name)}
          </p>
        </motion.section>

        {/* ── 1b. MAJOR CITIES (live from Supabase — works for any country) ── */}
        <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="cities">
          <SectionHeader icon={Building2} title={`Major Cities of ${country.name}`} accent={accent} />
          {majorCitiesLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl p-4 border animate-pulse h-28"
                  style={{ backgroundColor: cardBg, borderColor: cardBorder }} />
              ))}
            </div>
          ) : majorCities.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {majorCities.map(city => {
                const photo = CITY_CARD_IMAGES[city.city_slug];
                return (
                  <Link key={city.city_slug}
                    href={`/${country.slug}/${city.province_slug}/${city.city_slug}`}
                    className="group rounded-2xl border overflow-hidden text-center hover:border-opacity-60 transition-all"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                    {photo ? (
                      <div className="h-24 overflow-hidden">
                        <img loading="lazy" decoding="async" src={photo} alt={city.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      </div>
                    ) : (
                      <Building2 className="w-8 h-8 mx-auto pt-4 mb-1 box-content" style={{ color: accent }} aria-hidden="true" />
                    )}
                    <div className="p-3">
                      <div className="text-white font-semibold text-sm">{city.name}</div>
                      <div className="font-bold text-sm mt-1" style={{ color: city.primary_color || accent }}>
                        {formatNumber(city.population)}
                      </div>
                      <div className="text-gray-500 text-xs mt-1 line-clamp-1">{city.famous_for || 'Explore city'}</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">
              City data for {country.name} is being added, check back soon.
            </p>
          )}
        </motion.section>

        {/* ── 2. LIVE DATA STRIP ── */}
        {economy && (
          <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              {generateLiveDataParagraph(country.name)}
            </p>
            <div className="rounded-2xl p-5 border"
              style={{ backgroundColor: 'rgba(0,0,0,0.4)', borderColor: `${accent}30` }}>
              <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="text-center">
                  <div className="text-gray-500 text-xs mb-1">Currency</div>
                  <div className="text-white font-bold text-sm">
                    {fxLive !== null && country.code !== 'US'
                      ? `1 USD = ${fxLive.toFixed(2)} ${country.code === 'PK' ? 'PKR' : 'INR'} · live`
                      : economy.currencyRate}
                  </div>
                </div>
                {/* World Bank figures only — the old strip also carried a
                    hard-coded "Next Prayer (Capital): Maghrib 6:45 PM",
                    a fixed time presented as live; removed. */}
                {wbStatList.filter(s => s.key !== 'unemployment').map(item => (
                  <div key={item.key} className="text-center">
                    <div className="text-gray-500 text-xs mb-1">{item.label}</div>
                    <div className="text-white font-bold text-sm">{item.value}</div>
                  </div>
                ))}
              </div>
              {wbStatList.length > 0 && (
                <div className="text-gray-600 text-[11px] mt-4">Economy figures: World Bank, latest available year for each figure (years labelled in the Economy section below).</div>
              )}
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mt-4">
              {generateLiveDataAfter(country.name)}
            </p>
          </motion.section>
        )}

        {/* ── 3. WEATHER ── */}
        <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="weather">
          <SectionHeader icon={Thermometer} title={`${country.name} Weather Today`} accent={accent} />
          <p className="text-gray-400 text-sm leading-relaxed mb-5">
            {generateCitiesWeatherParagraph(country.name)}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {cities.map(city => (
              <Link key={city.slug}
                href={`/${country.slug}/${city.provinceSlug}/${city.slug}/weather`}
                className="group rounded-2xl p-4 border text-center hover:border-opacity-60 transition-all"
                style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                <WeatherIcon code={city.code} color={accent} />
                <div className="text-white font-semibold text-sm">{city.name}</div>
                <div className="font-bold text-xl mt-1" style={{ color: accent }}>
                  {city.temp !== null ? `${city.temp}°C` : '...'}
                </div>
                <div className="text-gray-500 text-xs mt-1">
                  {city.condition || (weatherState === 'failed' ? 'Live feed did not load' : 'Loading live weather')}
                </div>
              </Link>
            ))}
          </div>
          <p className="text-gray-600 text-xs mt-3">
            {weatherState === 'live'
              ? 'Live current conditions from Open-Meteo, refreshed in your browser. Tap a city for its full forecast.'
              : weatherState === 'failed'
                ? 'The live Open-Meteo feed did not load, so no temperature is shown rather than a stale one. Tap a city for its weather page.'
                : 'Loading live conditions from Open-Meteo.'}
          </p>
          <p className="text-gray-500 text-sm leading-relaxed mt-5">
            {generateCitiesWeatherAfter(country.name)}
          </p>
        </motion.section>

        {/* ── 4. FAITH & SPIRITUAL ── */}
        <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="faith">
          <SectionHeader icon={Star} title="Faith & Spiritual" accent={accent} />
          <p className="text-gray-400 text-sm leading-relaxed mb-5">
            {country.majorFaith} is the dominant faith in {country.name} at {country.majorFaithPct}% of the population,
            but the country is home to communities from multiple faith traditions, each observing their own calendar,
            prayer times, and sacred sites. The cards below show today's date in each faith calendar,
            computed live on your device for the day you visit.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl p-5 border" style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
              <div className="text-white font-semibold text-sm mb-4">Religious Population</div>
              {[
                { faith: country.majorFaith, pct: country.majorFaithPct },
                { faith: 'Christianity', pct: country.code === 'PK' ? 2 : country.code === 'IN' ? 2.3 : 63 },
                { faith: 'Other', pct: country.code === 'PK' ? 2 : 17.7 },
              ].map(r => (
                <div key={r.faith} className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-300">{r.faith}</span>
                    <span style={{ color: accent }}>{r.pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10">
                    <div className="h-1.5 rounded-full" style={{ width: `${r.pct}%`, backgroundColor: accent }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="md:col-span-2 grid grid-cols-2 gap-3">
              {faithDates.length > 0 ? faithDates.map(f => (
                <div key={f.faith} className="rounded-xl p-4 border" style={{ backgroundColor: cardBg, borderColor: `${accent}25` }}>
                  <div className="mb-2">
                    <span className="text-gray-400 text-xs font-semibold uppercase tracking-wide">{f.faith}</span>
                  </div>
                  <div className="text-white text-sm font-medium">{f.date}</div>
                  <div className="text-gray-500 text-xs mt-1">Today, computed live</div>
                </div>
              )) : (
                <div className="rounded-xl p-4 border col-span-2" style={{ backgroundColor: cardBg, borderColor: `${accent}25` }}>
                  <div className="text-gray-400 text-sm">Today's calendar dates are computed live in your browser.</div>
                </div>
              )}
            </div>
          </div>
          {/* National faith pie (Pakistan only) — exact PBS Table 9
            breakdown; the pre-existing rounded bars above are untouched. */}
          {country.code === 'PK' && (
            <div className="mt-4">
              <PopulationPie
                title="Population by faith"
                unit="Pakistan: four provinces + Islamabad Capital Territory"
                slices={NATIONAL_FAITH_SLICES}
                source="PBS Census-2023, Table 9"
                note="Table 9 records religion for 240,458,089 people; religion was not recorded for the remaining 1,041,342 (sensitive areas / collective residences), shown as its own slice so the pie sums to the Table 1 total of 241,499,431. Hindu combines Table 9's Hindu Jati + Scheduled Castes columns."
              />
            </div>
          )}
        </motion.section>

        {/* ── 5. MARKET RATES ── */}
        <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="rates">
          <SectionHeader icon={Coins} title={`${country.name} Market Rates Today`} accent={accent} />
          <p className="text-gray-400 text-sm leading-relaxed mb-5">
            Gold, silver, currency exchange rates, and fuel prices for {country.name}.
            These figures are the most searched daily reference points for traders, travellers,
            businesses, and households across the country. They refresh live in your browser
            from the gold-api spot and the ExchangeRate-API open endpoint
            {country.code === 'PK' ? ', with petrol and diesel at the OGRA-notified prices' : ''};
            until the live feed lands, each card carries its snapshot date. For a full 30-day
            history and trend charts, visit the dedicated Rates page.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-4">
            {rates.map(r => (
              <div key={r.label} className="rounded-xl p-4 border"
                style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                <div className="text-gray-400 text-xs">{r.label}</div>
                <div className="text-white font-bold text-sm mt-0.5">{r.value}</div>
                <div className="text-gray-600 text-[11px] mt-1">{r.note}</div>
              </div>
            ))}
          </div>
          <p className="text-gray-600 text-xs mb-3">
            {ratesLive
              ? 'Live figures: gold-api XAU/XAG spot and ExchangeRate-API open endpoint, refreshed in your browser.'
              : `Snapshot figures dated ${USD_PKR_BAKED.asOf}; live refresh runs in your browser.`}
          </p>
          <Link href={`/${country.slug}/rates`} className="inline-flex items-center gap-2 text-sm font-medium" style={{ color: accent }}>
            Full rates & 30-day history <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.section>

        {/* ── 6. NEWS ── */}
        <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="news">
          <SectionHeader icon={Newspaper} title={`${country.name} Today`} accent={accent} />
          <p className="text-gray-400 text-sm leading-relaxed mb-5">
            The latest headlines about {country.name}, pulled from the same live news feed
            that powers the homepage and the city pages, refreshed through the day. If no
            headlines were captured for this snapshot, this section says so instead of
            showing old headlines as new.
          </p>
          {/* Live feed (GNews via the server wrapper). The previous version
              of this section rendered hard-coded sample headlines ("PSL
              2025 playoffs", "International economic outlook for Pakistan
              2025") that read as current news; they are removed. */}
          {news && news.length > 0 ? (
            <div className="rounded-2xl p-5 border mb-4" style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
              <div className="text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color: accent }}>Latest headlines · Live feed</div>
              <div className="space-y-3">
                {news.slice(0, 6).map((a, i) => (
                  <a key={a.id || i} href={a.url} target="_blank" rel="noopener noreferrer"
                    className="group flex gap-3 pb-3 border-b border-white/5 last:border-0 last:pb-0">
                    <span className="text-gray-600 text-xs mt-0.5 w-3">{i + 1}</span>
                    <span>
                      <span className="block text-gray-200 text-sm leading-snug group-hover:underline">{a.title}</span>
                      <span className="block text-gray-500 text-xs mt-1">
                        {(typeof a.source === 'string' ? a.source : a.source?.name) || 'News source'} · {new Date(a.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl p-5 border mb-4" style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
              <p className="text-gray-400 text-sm leading-relaxed mb-3">
                No live headlines were captured in the 20 December 2026 snapshot of this page.
                The dedicated news page carries the latest coverage for {country.name}.
              </p>
              <Link href="/news" className="inline-flex items-center gap-2 text-sm font-medium" style={{ color: accent }}>
                Go to the news page <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </motion.section>

        {/* ── 7. PROVINCES ── */}
        {provinces.length > 0 && (
          <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="provinces">
            <SectionHeader icon={MapPin as any} title={`Explore ${country.name} by Province`} accent={accent} />
            <p className="text-gray-400 text-sm leading-relaxed mb-5">
              {generateProvincesParagraph(country.name)}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {provinces.map(prov => {
                // Link Law (dead-link batch 24 Dec 2026): only built
                // province pages are linked; Balochistan, Gilgit-
                // Baltistan and Azad Kashmir cards render plain until
                // their guides exist (they were /pakistan/* 404s).
                const hasPage = ['punjab', 'sindh', 'khyber-pakhtunkhwa', 'islamabad-capital-territory'].includes(prov.slug);
                const inner = (
                  <>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="text-white font-bold">{prov.name}</div>
                        <div className="text-xs mt-0.5" style={{ color: accent }}>{prov.tagline}</div>
                      </div>
                      {hasPage && <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-300 mt-1 transition-colors" />}
                    </div>
                    <div className="text-gray-500 text-xs">Capital: <span className="text-gray-300">{prov.capital}</span></div>
                    <div className="text-gray-500 text-xs mt-1">Pop: <span className="text-gray-300">{formatNumber(prov.population)}</span> · Area: <span className="text-gray-300">{formatNumber(prov.area)} km²</span></div>
                    <div className="text-gray-600 text-xs mt-2">{prov.cities.join(' · ')}</div>
                    {!hasPage && <div className="text-gray-500 text-[11px] mt-2">Guide in preparation</div>}
                  </>
                );
                return hasPage ? (
                  <Link key={prov.slug} href={`/${country.slug}/${prov.slug}`}
                    className="group rounded-2xl p-5 border hover:border-opacity-60 transition-all"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                    {inner}
                  </Link>
                ) : (
                  <div key={prov.slug} className="rounded-2xl p-5 border"
                    style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                    {inner}
                  </div>
                );
              })}
            </div>
            {/* Population-by-province pie (Pakistan only) — PBS Table 1.
              The total is the four provinces + ICT; Gilgit-Baltistan and
              Azad Kashmir are tabulated separately by PBS and are not in
              this pie (their province cards above keep pre-existing
              fallback figures). */}
            {country.code === 'PK' && (
              <div className="mt-4">
                <PopulationPie
                  title="Population by province"
                  unit="Pakistan: four provinces + Islamabad Capital Territory"
                  slices={PAKISTAN_PROVINCE_POPULATION}
                  source="PBS Census-2023, Table 1"
                  note={`Total ${PAKISTAN_PROVINCE_TOTAL.toLocaleString('en-US')}, the PBS Table 1 national total for these five units.`}
                />
              </div>
            )}
            {/* Province population bars — the same PBS Census-2023 Table 1
                figures as the pie above, drawn as bars so the ranking and
                scale read at a glance. No new data is introduced. */}
            {country.code === 'PK' && (
              <div className="mt-4 rounded-2xl border p-5" style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                <div className="text-white font-semibold text-sm mb-1">Province populations at a glance</div>
                <div className="text-gray-500 text-xs mb-4">PBS Census-2023, Table 1 · Total {PAKISTAN_PROVINCE_TOTAL.toLocaleString('en-US')}</div>
                {PAKISTAN_PROVINCE_POPULATION.map(s => {
                  const pct = (s.value / PAKISTAN_PROVINCE_TOTAL) * 100;
                  return (
                    <div key={s.label} className="mb-3 last:mb-0">
                      <div className="flex justify-between gap-3 text-xs mb-1">
                        <span className="text-gray-300">{s.label}</span>
                        <span className="text-gray-400">{s.value.toLocaleString('en-US')} · {pct.toFixed(1)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10">
                        <div className="h-2 rounded-full" style={{ width: `${pct}%`, backgroundColor: accent }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <p className="text-gray-500 text-sm leading-relaxed mt-5">
              {generateProvincesAfter(country.name)}
            </p>
          </motion.section>
        )}

        {/* ── 8. ECONOMY DASHBOARD ── */}
        {economy && (
          <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="economy">
            <SectionHeader icon={TrendingUp} title={`${country.name} Economy`} accent={accent} />
            <p className="text-gray-400 text-sm leading-relaxed mb-5">
              {generateEconomyDashboardParagraph(country.name)}
            </p>
            {wbStatList.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
                {wbStatList.map(stat => {
                  const STAT_COLORS: Record<string, string> = { gdp: '#34d399', growth: '#60a5fa', inflation: '#f87171', unemployment: '#fb923c' };
                  const color = STAT_COLORS[stat.key] || accent;
                  return (
                    <div key={stat.key} className="rounded-2xl p-5 border text-center"
                      style={{ backgroundColor: cardBg, borderColor: `${color}30` }}>
                      <div className="text-2xl font-bold mb-1" style={{ color }}>{stat.value}</div>
                      <div className="text-gray-500 text-xs">{stat.label}</div>
                      <div className="text-gray-600 text-[11px] mt-1">World Bank {stat.year}</div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-500 text-sm leading-relaxed mb-5">
                World Bank economy figures were not captured in the 20 December 2026 snapshot
                of this page; the exports list below still stands.
              </p>
            )}
            {economy.exports && (
              <div className="rounded-2xl p-5 border mb-4" style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                <div className="text-white font-semibold text-sm mb-3">What {country.name} sells to the world</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {economy.exports.map((exp, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-400">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: accent }} />
                      {exp}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <p className="text-gray-500 text-sm leading-relaxed">
              {generateEconomyDashboardAfter(country.name)}
            </p>
          </motion.section>
        )}

        {/* ── 9b. GROWTH DASHBOARD ── */}
        <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <SectionHeader icon={TrendingUp} title={`${country.name} 10-Year Growth`} accent={accent} />
          <p className="text-gray-400 text-sm leading-relaxed mb-5">
            {generateGrowthDashboardParagraph(country.name)}
          </p>
          <GrowthDashboard countryCode={country.code} accentColor={accent} />
          <p className="text-gray-500 text-sm leading-relaxed mt-5">
            {generateGrowthDashboardAfter(country.name)}
          </p>
        </motion.section>

        {/* ── 9. PERSONALITIES ── */}
        {personalities.length > 0 && (
          <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <SectionHeader icon={Users} title={`${country.name}'s Finest`} accent={accent} />
            <p className="text-gray-400 text-sm leading-relaxed mb-5">
              {generatePersonalitiesParagraph(country.name)}
            </p>
            <div className="flex gap-2 flex-wrap mb-5">
              {personalityCategories.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)}
                  className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all border"
                  style={activeCategory === cat
                    ? { backgroundColor: accent, color: '#fff', borderColor: accent }
                    : { backgroundColor: `${accent}15`, color: accent, borderColor: `${accent}40` }}>
                  {cat}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {filteredPersonalities.map(p => {
                const photo = PERSONALITY_PHOTOS[p.name];
                return (
                  <div key={p.id} className="rounded-2xl border overflow-hidden text-center"
                    style={{ backgroundColor: cardBg, borderColor: `${accent}25` }}>
                    {photo ? (
                      <div className="aspect-[4/5] overflow-hidden">
                        <img loading="lazy" decoding="async" src={photo} alt={p.name}
                          className="w-full h-full object-cover" style={{ objectPosition: PERSONALITY_POS[p.name] ?? '50% 0%' }} />
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-full mx-auto mt-5 mb-1 flex items-center justify-center text-lg font-bold text-gray-100"
                        style={{ backgroundColor: `${accent}20`, border: `2px solid ${accent}40` }}>
                        {p.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                      </div>
                    )}
                    <div className="p-4">
                      <div className="text-white font-semibold text-sm leading-tight">{p.name}</div>
                      <div className="text-xs mt-1" style={{ color: accent }}>{p.profession}</div>
                      <div className="text-gray-500 text-xs mt-2 leading-snug">{p.achievements}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mt-5">
              {generatePersonalitiesAfter(country.name)}
            </p>
          </motion.section>
        )}

        {/* ── 10. FAMOUS PLACES ── */}
        {landmarks.length > 0 && (
          <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="places">
            <SectionHeader icon={Mountain} title={`${country.name} Must See`} accent={accent} />
            <p className="text-gray-400 text-sm leading-relaxed mb-5">
              {generatePlacesParagraph(country.name)}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {landmarks.map(lm => {
                const heritagePhoto = HERITAGE_PHOTOS[lm.name];
                const imageSrc = heritagePhoto ?? lm.image;
                return (
                <div key={lm.id} className="group rounded-2xl overflow-hidden border hover:border-opacity-60 transition-all"
                  style={{ backgroundColor: cardBg, borderColor: cardBorder }}>
                  {/* Photo carries no overlays (G3): the UNESCO chip and the
                      name sit below the photo, not on it. */}
                  {imageSrc && (
                    <div className="h-40 overflow-hidden">
                      <img loading="lazy" decoding="async" src={imageSrc} alt={lm.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  )}
                  {heritagePhoto && (
                    <div className="px-4 pt-2 text-[10px] text-gray-500">
                      Photo: {HERITAGE_PHOTO_CREDITS[lm.name]}
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="text-white font-bold text-sm">{lm.name}</div>
                      {lm.unesco && <span className="bg-amber-500/90 text-black text-[10px] font-bold px-2 py-0.5 rounded-full">UNESCO World Heritage</span>}
                    </div>
                    <div className="text-gray-400 text-xs mt-1">{lm.city} · {lm.era} · {lm.type}</div>
                  </div>
                </div>
                );
              })}
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mt-5">
              {generatePlacesAfter(country.name)}
            </p>
          </motion.section>
        )}

        {/* ── 11. HERITAGE PRODUCTS ── */}
        <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <SectionHeader icon={Gem} title={`${country.name} Heritage Products`} accent={accent} />
          <p className="text-gray-400 text-sm leading-relaxed mb-5">
            The crafts and products made in {country.name} carry centuries of knowledge and skill.
            These are not mass-produced items but handcrafted works that reflect the region,
            the community, and the generation that made them. From intricate embroidery and pottery
            to sports goods and surgical instruments, {country.name}'s heritage products are sold
            in markets across the world and represent a living tradition as much as an economic activity.
          </p>
          <div className="flex gap-3 overflow-x-auto pb-4" style={{ scrollbarWidth: 'none' }}>
            {(country.code === 'PK' ? [
              { name: 'Truck Art', origin: 'Nationwide' },
              { name: 'Ajrak Sindhi', origin: 'Sindh' },
              { name: 'Multani Pottery', origin: 'Multan' },
              { name: 'Kashmiri Shawl', origin: 'AJK' },
              { name: 'Peshawari Chappal', origin: 'Peshawar' },
              { name: 'Balochi Embroidery', origin: 'Balochistan' },
              { name: 'Khussa Shoes', origin: 'Lahore' },
              { name: 'Sports Goods', origin: 'Sialkot' },
            ] : country.code === 'IN' ? [
              { name: 'Pashmina', origin: 'Kashmir' },
              { name: 'Banarasi Silk', origin: 'Varanasi' },
              { name: 'Madhubani Art', origin: 'Bihar' },
              { name: 'Blue Pottery', origin: 'Jaipur' },
              { name: 'Kanjivaram Silk', origin: 'Tamil Nadu' },
            ] : [
              { name: 'Navajo Textiles', origin: 'Southwest' },
              { name: 'Pueblo Pottery', origin: 'New Mexico' },
              { name: 'Cherokee Baskets', origin: 'Southeast' },
              { name: 'Alaskan Ivory', origin: 'Alaska' },
            ]).map(prod => (
              <div key={prod.name} className="flex-shrink-0 min-w-[130px] rounded-2xl p-4 border text-center"
                style={{ backgroundColor: cardBg, borderColor: `${accent}25` }}>
                <Gem className="w-7 h-7 mx-auto mb-2" style={{ color: accent }} aria-hidden="true" />
                <div className="text-white text-sm font-medium">{prod.name}</div>
                <div className="text-gray-500 text-xs mt-1">{prod.origin}</div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* ── 12. NATURAL RESOURCES ── */}
        {resources.length > 0 && (
          <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <SectionHeader icon={Leaf} title={`${country.name} Natural Resources`} accent={accent} />
            <p className="text-gray-400 text-sm leading-relaxed mb-5">
              {country.name} holds substantial natural wealth that has shaped its history and continues
              to drive its economic potential. From mineral deposits and energy resources to river
              systems and agricultural land, these resources represent both the foundation of the
              current economy and the basis for long-term development.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {resources.map(res => {
                const photo = RESOURCE_PHOTOS[res.name];
                return (
                  <div key={res.name} className="rounded-2xl border overflow-hidden"
                    style={{ backgroundColor: cardBg, borderColor: `${accent}25` }}>
                    {photo && (
                      <div className="h-36 overflow-hidden">
                        <img loading="lazy" decoding="async" src={photo} alt={res.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    {photo && RESOURCE_PHOTO_CREDITS[res.name] && (
                      <div className="px-5 pt-2 text-[10px] text-gray-500">
                        Photo: {RESOURCE_PHOTO_CREDITS[res.name]}
                      </div>
                    )}
                    <div className="p-5">
                      {!photo && <Leaf className="w-7 h-7 mb-3" style={{ color: accent }} aria-hidden="true" />}
                      <div className="text-white font-semibold text-sm mb-1">{res.name}</div>
                      <div className="text-xs mb-2 font-medium" style={{ color: accent }}>{res.rank}</div>
                      <div className="text-gray-400 text-xs leading-relaxed">{res.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* ── 13. NATIONAL TEAMS ── */}
        {teams.length > 0 && (
          <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="sports">
            <SectionHeader icon={Trophy} title={`${country.name} in Sport`} accent={accent} />
            <p className="text-gray-400 text-sm leading-relaxed mb-5">
              {generateTeamsParagraph(country.name)}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {teams.map(team => (
                <div key={team.sport} className="rounded-2xl p-5 border"
                  style={{ backgroundColor: cardBg, borderColor: `${accent}25` }}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-white font-bold text-sm">{team.name}</div>
                    <div className="text-xs px-2 py-0.5 rounded-full font-semibold"
                      style={{ backgroundColor: `${accent}20`, color: accent }}>{team.ranking}</div>
                  </div>
                  <ul className="space-y-1.5">
                    {team.achievements.map(ach => (
                      <li key={ach} className="flex items-start gap-2 text-xs text-gray-400">
                        <Trophy className="w-3.5 h-3.5 text-yellow-400 mt-0.5 flex-shrink-0" aria-hidden="true" />{ach}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mt-5">
              {generateTeamsAfter(country.name)}
            </p>
          </motion.section>
        )}

        {/* ── 14. FAMOUS FOODS ── */}
        {foods.length > 0 && (
          <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="foods">
            <SectionHeader icon={Utensils} title={`${country.name} Famous Foods`} accent={accent} />
            <p className="text-gray-400 text-sm leading-relaxed mb-5">
              The food of {country.name} is as varied as its geography and as layered as its history.
              Each region has developed its own flavours, cooking techniques, and signature dishes
              over centuries, shaped by trade routes, migration, climate, and agriculture.
              These are the dishes {country.name} is known for across the world.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {foods.map(food => {
                // A country-scoped key (e.g. "IN:Biryani") wins over the
                // plain dish name when the two countries share a dish.
                const photo = FOOD_PHOTOS[`${country.code}:${food.name}`] || FOOD_PHOTOS[food.name];
                const photoCredit = FOOD_PHOTO_CREDITS[`${country.code}:${food.name}`] || FOOD_PHOTO_CREDITS[food.name];
                return (
                  <div key={food.name} className="rounded-2xl border overflow-hidden"
                    style={{ backgroundColor: cardBg, borderColor: `${accent}25` }}>
                    {photo && (
                      <div className="h-40 overflow-hidden">
                        <img loading="lazy" decoding="async" src={photo} alt={food.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    {photo && photoCredit && (
                      <div className="px-5 pt-2 text-[10px] text-gray-500">
                        Photo: {photoCredit}
                      </div>
                    )}
                    <div className="p-5">
                      {!photo && <Utensils className="w-7 h-7 mb-3" style={{ color: accent }} aria-hidden="true" />}
                      <div className="text-white font-semibold mb-1">{food.name}</div>
                      <div className="text-gray-500 text-xs mb-2">{food.origin}</div>
                      <div className="text-gray-400 text-xs leading-relaxed">{food.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* ── 15. HOLIDAYS ── */}
        {holidays.length > 0 && (
          <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="holidays">
            <SectionHeader icon={Calendar} title={`${country.name} Holidays & Events`} accent={accent} />
            <p className="text-gray-400 text-sm leading-relaxed mb-5">
              {generateHolidaysParagraph(country.name)}
            </p>
            <div className="flex gap-2 flex-wrap mb-5">
              {holidayTypes.map(t => (
                <button key={t} onClick={() => setActiveHolidayType(t)}
                  className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all border"
                  style={activeHolidayType === t
                    ? { backgroundColor: accent, color: '#fff', borderColor: accent }
                    : { backgroundColor: `${accent}15`, color: accent, borderColor: `${accent}40` }}>
                  {t}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {filteredHolidays.map(h => (
                <div key={h.name} className="rounded-xl p-4 border flex items-center justify-between"
                  style={{ backgroundColor: cardBg, borderColor: `${accent}25` }}>
                  <div>
                    <div className="text-white text-sm font-medium">{h.name}</div>
                    <div className="text-gray-500 text-xs mt-0.5">{h.date}</div>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: `${accent}20`, color: accent }}>{h.type}</span>
                </div>
              ))}
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mt-5">
              {generateHolidaysAfter(country.name)}
            </p>
          </motion.section>
        )}

        {/* ── 16. EMERGENCY CONTACTS ── */}
        <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} id="emergency">
          <SectionHeader icon={ShieldAlert} title={`${country.name} Emergency Contacts`} accent={accent} />
          <p className="text-gray-400 text-sm leading-relaxed mb-5">
            {generateEmergencyParagraph(country.name)}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {emergency.map(e => (
              <div key={e.label} className="rounded-2xl p-4 text-center border"
                style={{ backgroundColor: `${e.color}15`, borderColor: `${e.color}40` }}>
                <div className="text-2xl font-black mb-1" style={{ color: e.color }}>{e.number}</div>
                <div className="text-gray-300 text-xs">{e.label}</div>
              </div>
            ))}
          </div>
        </motion.section>

        {/* ── 17. NEIGHBOURS ── */}
        {neighbors.length > 0 && (
          <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <SectionHeader icon={Globe} title={`${country.name} Neighbouring Countries`} accent={accent} />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
              {neighbors.map(n => {
                const flagFile = NEIGHBOUR_FLAG_FILES[n.slug];
                const photo = NEIGHBOUR_PHOTOS[n.slug];
                // Only Pakistan's country page is built (dead-link
                // batch 24 Dec 2026); other neighbours render plain.
                const inner = (
                  <>
                    {photo && (
                      <div className="h-28 overflow-hidden">
                        <img loading="lazy" decoding="async" src={photo} alt={n.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      </div>
                    )}
                    <div className="p-5">
                      {flagFile ? (
                        <img loading="lazy" decoding="async" src={`/images/flags/${flagFile}.png`} alt={`Flag of ${n.name}`}
                          className="h-9 w-auto mx-auto mb-3 rounded-[3px] border border-white/15" />
                      ) : (
                        <Globe className="w-9 h-9 mx-auto mb-2 text-gray-400" aria-hidden="true" />
                      )}
                      <div className="text-white font-semibold text-sm group-hover:underline">{n.name}</div>
                      <div className="text-gray-500 text-xs mt-1">Border: {n.border}</div>
                    </div>
                  </>
                );
                return n.slug === 'pakistan' ? (
                  <Link key={n.slug} href={`/${n.slug}`}
                    className="group rounded-2xl border overflow-hidden text-center hover:border-opacity-60 transition-all"
                    style={{ backgroundColor: cardBg, borderColor: `${accent}25` }}>
                    {inner}
                  </Link>
                ) : (
                  <div key={n.slug}
                    className="group rounded-2xl border overflow-hidden text-center"
                    style={{ backgroundColor: cardBg, borderColor: `${accent}25` }}>
                    {inner}
                  </div>
                );
              })}
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              {generateEmergencyAfter(country.name)}
            </p>
          </motion.section>
        )}

        {/* ── 18. EXPLORE LINKS ── */}
        <motion.section variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <SectionHeader icon={Globe} title={`Explore ${country.name} in Detail`} accent={accent} />
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Provinces', href: `/${country.slug}` },
              // Dead-link batch 24 Dec 2026: every chip points at a
              // page that exists. Islamabad lives under ICT, not the
              // first province; news/people/places/events are the
              // real site hubs; country economy and heritage-product
              // hubs do not exist, so those chips are gone rather
              // than linking /pakistan/* 404s.
              { label: 'Weather', href: `/${country.slug}/islamabad-capital-territory/islamabad/weather` },
              { label: 'Prayer Times', href: `/${country.slug}/prayer-times` },
              { label: 'Rates', href: `/${country.slug}/rates` },
              { label: 'News', href: '/news' },
              { label: 'Famous People', href: '/personalities' },
              { label: 'Famous Places', href: '/places' },
              { label: 'Events', href: '/events' },
              // Calendar family sample (4 Nov 2026): the country calendar
              // exists for Pakistan only until the family replicates, so
              // the chip renders for Pakistan alone (Link Law: never link
              // to a page that does not exist).
              ...(country.slug === 'pakistan'
                ? [{ label: 'Calendar', href: `/${country.slug}/calendar` }]
                : []),
              { label: 'Compare', href: `/compare?a=${country.slug}` },
            ].map(link => (
              <Link key={link.label} href={link.href}
                className="px-4 py-2 rounded-xl text-sm font-medium border transition-all hover:text-white"
                style={{ backgroundColor: `${accent}10`, borderColor: `${accent}35`, color: accent }}>
                {link.label}
              </Link>
            ))}
          </div>
        </motion.section>

      {/* ── B9: Pakistan Assistant — floating widget only, no new page
          section (no design change). Pakistan only: other countries
          carry no verified snapshot here. */}
      {country?.slug === 'pakistan' && pakistanAssistantSnapshot && (
        <CityAssistant snapshot={pakistanAssistantSnapshot} />
      )}

      </div>
    </div>
  );
}

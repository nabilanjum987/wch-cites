// ─────────────────────────────────────────────────────────────────────────────
// THE Moon computation for the whole site: one function, every surface.
//
// Before this module existed, five separate implementations answered the
// question "what is the Moon doing right now" and they disagreed with
// each other on the same day (on 8 Nov 2026 the horoscope hub said the
// Moon was in Libra at 8 percent lit, the Scorpio daily page said the
// Moon was in Scorpio, and the Lahore city page said 3 percent lit).
// The implementations were: three mean-synodic epoch counters with
// different epochs and different phase bands (city Sun and Moon section,
// home My City panel, city weather data), one anchor-stepping counter
// (prayer-times Moon Sighting tiles), and the computed engine below.
// Every one of those call sites now delegates here, so the site can only
// ever give one answer.
//
// Method: the computed geocentric ecliptic longitudes of the Sun and the
// Moon from src/lib/transits.ts (Schlyter Keplerian elements), evaluated
// at noon UTC of the given date. Noon UTC is the engine's documented
// convention, so a call at any hour of the same UTC day returns the same
// state, and the Moon sign returned here always matches the Moon row of
// the sign pages' computed transit tables, because both come out of the
// same computePositions call. The phase is read off the true Sun-Moon
// elongation, never off a mean synodic clock: fraction = elongation /
// 360, illumination = (1 - cos(elongation)) / 2, and the phase name comes
// from the single band table in moonPhaseFromElongation below. The cycle
// age and the next-new-moon estimate are derived from that same fraction
// (age = fraction x synodic month), so they cannot drift away from the
// phase and illumination the same call returns.
// ─────────────────────────────────────────────────────────────────────────────

import { computePositions, moonDistanceKm } from './transits';

export const SYNODIC_MONTH_DAYS = 29.530588853;

export interface MoonPhaseBands {
  /** Elongation / 360, 0 to 1. */
  fraction: number;
  name: string;
  emoji: string;
  /** Percent of the disc lit, rounded. */
  illumination: number;
}

/** The one phase band table. Every phase name on the site comes from here. */
export function moonPhaseFromElongation(elongationDeg: number): MoonPhaseBands {
  const fraction = (((elongationDeg % 360) + 360) % 360) / 360;
  const illumination = Math.round(((1 - Math.cos(fraction * 2 * Math.PI)) / 2) * 100);
  let name: string;
  let emoji: string;
  if (fraction < 0.03 || fraction > 0.97) { name = 'New Moon'; emoji = '\u{1F311}'; }
  else if (fraction < 0.22) { name = 'Waxing Crescent'; emoji = '\u{1F312}'; }
  else if (fraction < 0.28) { name = 'First Quarter'; emoji = '\u{1F313}'; }
  else if (fraction < 0.47) { name = 'Waxing Gibbous'; emoji = '\u{1F314}'; }
  else if (fraction < 0.53) { name = 'Full Moon'; emoji = '\u{1F315}'; }
  else if (fraction < 0.72) { name = 'Waning Gibbous'; emoji = '\u{1F316}'; }
  else if (fraction < 0.78) { name = 'Last Quarter'; emoji = '\u{1F317}'; }
  else { name = 'Waning Crescent'; emoji = '\u{1F318}'; }
  return { fraction, name, emoji, illumination };
}

export interface MoonState {
  /** Moon geocentric ecliptic longitude, degrees 0 to 360. */
  longitude: number;
  /** Zodiac sign the Moon is in, e.g. 'Scorpio'. */
  sign: string;
  /** Sign key, e.g. 'scorpio'. */
  signKey: string;
  /** Degree within the sign, 0 to 30. */
  degreeInSign: number;
  /** Sun geocentric ecliptic longitude, degrees 0 to 360. */
  sunLongitude: number;
  /** Moon longitude minus Sun longitude, 0 to 360. */
  elongation: number;
  /** Elongation / 360, 0 to 1. */
  fraction: number;
  /** Percent of the disc lit, rounded. */
  illumination: number;
  phaseName: string;
  emoji: string;
  /** Cycle age in days implied by the computed elongation. */
  ageDays: number;
  /**
   * Geocentric distance to the Moon in km, rounded, from the engine's
   * computed lunar position for this date (Schlyter distance in Earth
   * radii x 6,378.14 km). It is a computed value for the day, never an
   * average and never jittered.
   */
  distanceKm: number;
  /** Estimated instant of the next conjunction (astronomical estimate). */
  nextNewMoon: Date;
}

/**
 * The Moon's state for a date (default: now). The engine evaluates the
 * positions at noon UTC of the date's UTC day, so every surface asking
 * on the same day gets the same answer.
 */
export function getMoonState(date: Date = new Date()): MoonState {
  const positions = computePositions(date);
  const moon = positions.find((p) => p.planet === 'moon')!;
  const sun = positions.find((p) => p.planet === 'sun')!;
  const elongation = (((moon.longitude - sun.longitude) % 360) + 360) % 360;
  const bands = moonPhaseFromElongation(elongation);
  const ageDays = bands.fraction * SYNODIC_MONTH_DAYS;
  const noonUtcMs = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12);
  const nextNewMoon = new Date(noonUtcMs + (1 - bands.fraction) * SYNODIC_MONTH_DAYS * 86400000);
  return {
    longitude: moon.longitude,
    sign: moon.sign,
    signKey: moon.signKey,
    degreeInSign: moon.degreeInSign,
    sunLongitude: sun.longitude,
    elongation,
    fraction: bands.fraction,
    illumination: bands.illumination,
    phaseName: bands.name,
    emoji: bands.emoji,
    ageDays,
    distanceKm: Math.round(moonDistanceKm(date)),
    nextNewMoon,
  };
}

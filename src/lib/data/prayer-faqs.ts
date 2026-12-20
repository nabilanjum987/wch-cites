// Prayer-times AEO layer (final30 cluster, extended 3 Nov 2026,
// expanded 20 Dec 2026 research-add from the 30 Nov 2026 priority
// sheet: Lahore 86 WIN keywords, Karachi 35, Islamabad 30, Peshawar
// 17). ONE source for the visible AEO Q&A: PrayerTimesClient renders
// its AEO card from buildPrayerAeo(), and the server template
// (prayer-times/page.tsx) emits the FAQPage JSON-LD from the SAME
// array, composed from the SAME server-fetched times, so visible
// text and schema can never drift apart.
//
// City scope:
//   lahore:    full keyword set (Fajr, Sehri, Maghrib, Asr, Isha,
//              Zuhr, Azan, Tahajjud, Ishraq, Zawal, Iftar, Fajr end,
//              Jummah) + two problem questions
//   karachi:   Fajr, Sehri, Maghrib, Asr, Isha, Zuhr, Azan, Fajr end,
//              Jummah
//   islamabad: full set on the Lahore model (20 Dec 2026 locked
//              scope superseded the earlier flank-only rule)
//   multan / peshawar: Fajr, Sehri, Maghrib, Asr, Isha, Zuhr, Azan,
//              Jummah (Peshawar adds Qaza Fajr)
// Every other city returns an empty array and renders no AEO card.
// Times are the city's OWN live timetable values (Karachi method,
// Hanafi school). A missing timetable yields the 'loading'
// placeholder the client has always used; the server only emits
// schema when it holds real times, never for the placeholder.
import type { AeoFaq } from '@/components/aeo/AnswerLayer';

export interface PrayerAeoTimes {
  Fajr: string;
  Sunrise?: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

/** Same 12-hour formatting the prayer client has always applied. */
export function formatPrayerTime(t: string): string {
  const match = t.match(/\d{1,2}:\d{2}/);
  if (!match) return t;
  const [h, m] = match[0].split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function buildPrayerAeo(
  citySlug: string,
  cityName: string,
  times: PrayerAeoTimes | null,
): AeoFaq[] {
  const lower = cityName.toLowerCase();
  const fajrT = times ? formatPrayerTime(times.Fajr) : 'loading';
  const sunriseT = times?.Sunrise ? formatPrayerTime(times.Sunrise) : 'loading';
  const maghribT = times ? formatPrayerTime(times.Maghrib) : 'loading';
  const asrT = times ? formatPrayerTime(times.Asr) : 'loading';
  const dhuhrT = times ? formatPrayerTime(times.Dhuhr) : 'loading';
  const ishaT = times ? formatPrayerTime(times.Isha) : 'loading';

  const fajr: AeoFaq = {
    q: `fajr time in ${lower} today`,
    a: `Fajr time in ${cityName} today is ${fajrT}. The Fajr prayer window opens at true dawn, at ${fajrT}, and closes at sunrise, so worshippers should pray after ${fajrT} and before sunrise. Times on this page use the University of Islamic Sciences, Karachi method with the Hanafi school and are computed live for today, so the time shifts slightly each day.`,
  };
  const sehri: AeoFaq = {
    q: `sehri time in ${lower} today`,
    a: `Sehri in ${cityName} today ends at ${fajrT}, when Fajr begins. Worshippers fasting should finish eating and drinking before ${fajrT}, and many stop a few minutes early as a precaution. Sehri is the pre-dawn meal before the fast, and the fast then runs until Maghrib at sunset. This page's Sehri time is today's live Fajr time, using the Karachi method.`,
  };
  const maghrib: AeoFaq = {
    q: `maghrib time in ${lower} today`,
    a: `Maghrib time in ${cityName} today is ${maghribT}. Maghrib begins at sunset, when the fast is broken at Iftar during Ramadan, and its prayer window runs until Isha. The time on this page is computed live using the University of Islamic Sciences, Karachi method, so it moves a minute or two each day as sunset shifts.`,
  };
  const asr: AeoFaq = {
    q: `what time is asr prayer in ${lower} today`,
    a: `Asr prayer in ${cityName} today is at ${asrT}, using the Hanafi school, which is the default on this page. Under the Hanafi school, Asr begins when an object's shadow is twice its length, so it falls later than the Shafi'i start. The live Shafi'i Asr time for today is shown in the Calculation Method section below, from the same calculation.`,
  };
  const isha: AeoFaq = {
    q: `isha time in ${lower} today`,
    a: `Isha time in ${cityName} today is ${ishaT}. Isha, the night prayer, begins when twilight has fully disappeared, calculated here at 18 degrees under the Karachi method, and its window runs into the night. Esha time moves with the seasons like the other prayers, so check this page for today's figure rather than relying on a printed timetable.`,
  };
  const zuhr: AeoFaq = {
    q: `zuhr time in ${lower} today`,
    a: `Zuhr time in ${cityName} today is ${dhuhrT}, shortly after the sun passes its highest point at solar noon. Zuhr, also written Dhuhr, is the midday prayer, and on Fridays Jummah prayer replaces it in congregation. The time on this page is computed live for today using the Karachi method.`,
  };
  const azan: AeoFaq = {
    q: `azan time in ${lower} today`,
    a: `Azan time in ${cityName} today follows each prayer window: Fajr azan at ${fajrT}, Zuhr azan at ${dhuhrT}, Asr azan at ${asrT}, Maghrib azan at ${maghribT} and Isha azan at ${ishaT}. Mosques call the azan at or a few minutes after these times, and the exact minute varies by mosque, so treat these as the prayer start times the azan announces.`,
  };
  const fajrEnd: AeoFaq = {
    q: `fajr time end in ${lower} today`,
    a: `Fajr time ends in ${cityName} today at sunrise, ${sunriseT}. The Fajr window opens at ${fajrT} and closes the moment the sun rises, so the prayer should be completed before ${sunriseT}. Fajr last time and qaza time of Fajr both refer to this sunrise boundary; after it, a missed Fajr is prayed as qaza.`,
  };
  const jummah: AeoFaq = {
    q: `jummah prayer time in ${lower}`,
    a: `Jummah prayer in ${cityName} is held at ${dhuhrT}, replacing the Dhuhr prayer on Fridays. The khutbah, or sermon, begins shortly before the congregational prayer, so worshippers should arrive early to hear it in full. The time shown is today's live Dhuhr time, using the Karachi method, and Friday congregations are the week's largest.`,
  };
  const tahajjud: AeoFaq = {
    q: `tahajjud time in ${lower} today`,
    a: `Tahajjud time in ${cityName} today is the last third of the night, in the hours before Fajr begins at ${fajrT}. Tahajjud is a voluntary night prayer, most commonly prayed after sleeping and before Sehri ends. Because Fajr moves through the year, the tahajjud window moves with it; the night thirds for ${cityName} are shown on this page.`,
  };
  const ishraq: AeoFaq = {
    q: `ishraq time in ${lower} today`,
    a: `Ishraq time in ${cityName} today begins after sunrise at ${sunriseT}, once the sun has risen clear of the horizon, commonly taken as about fifteen to twenty minutes after sunrise. Ishraq is a voluntary morning prayer, prayed after staying in remembrance following Fajr. Sunrise itself is a prohibited time for prayer, which is why Ishraq waits for the sun to climb.`,
  };
  const zawal: AeoFaq = {
    q: `zawal time in ${lower} today`,
    a: `Zawal time in ${cityName} today is around solar noon, just before Zuhr begins at ${dhuhrT}. Zawal is the brief period when the sun is at its highest point, a prohibited time for voluntary prayer, and it ends as the sun begins to decline and the Zuhr window opens. The exact zawal minutes sit either side of midday.`,
  };
  const iftar: AeoFaq = {
    q: `iftar time in ${lower} today`,
    a: `Iftar time in ${cityName} today is ${maghribT}, at sunset, when Maghrib begins and the fast is broken. During Ramadan, worshippers break the fast at this time, often with dates and water, before praying Maghrib. Iftar time moves with sunset through the year, so this page computes it live for today.`,
  };

  switch (citySlug) {
    case 'lahore':
      return [
        fajr,
        sehri,
        maghrib,
        asr,
        isha,
        zuhr,
        azan,
        tahajjud,
        ishraq,
        zawal,
        iftar,
        fajrEnd,
        jummah,
        {
          q: 'namaz timing in lahore hanafi and ahle sunnat',
          a: `Namaz timing in Lahore on this page follows the Hanafi school, the practice of the Ahle Sunnat majority in the city: Asr at ${asrT}, when the shadow reaches twice an object's length. A Shafi'i Asr would start earlier in the afternoon, and the Calculation Method section below shows both times for today so the difference is clear.`,
        },
        {
          q: "Why is Hanafi Asr later than Shafi'i Asr?",
          a: `Hanafi Asr is later because the two schools define Asr's start differently. The Hanafi school starts Asr when an object's shadow reaches twice its length, plus the shadow at noon, while the Shafi'i, Maliki and Hanbali schools start it at one shadow length. The same afternoon sun therefore gives a later Hanafi time, often by about an hour.`,
        },
        {
          q: 'Why do prayer time apps show different times?',
          a: `Prayer apps differ because they use different calculation methods, schools and location settings. One app may use the Karachi method while another uses the Muslim World League method, one may follow Hanafi Asr and another Shafi'i Asr, and small differences in latitude, longitude or manual minute adjustments shift results further. Check the method and school settings before comparing times.`,
        },
      ];
    case 'karachi':
      return [fajr, sehri, maghrib, asr, isha, zuhr, azan, fajrEnd, jummah];
    case 'islamabad':
      return [fajr, sehri, maghrib, asr, isha, zuhr, azan, fajrEnd, jummah];
    case 'multan':
      return [fajr, sehri, maghrib, asr, isha, zuhr, azan, jummah];
    case 'peshawar':
      return [
        fajr,
        sehri,
        maghrib,
        asr,
        isha,
        zuhr,
        azan,
        {
          q: 'qaza time of fajr in peshawar',
          a: `Qaza time of Fajr in Peshawar begins at sunrise, ${sunriseT} today, when the Fajr window that opened at ${fajrT} closes. A Fajr missed before sunrise is prayed as qaza after the sun has risen clear of the horizon. The times on this page are computed live for today using the Karachi method with the Hanafi school.`,
        },
        jummah,
      ];
    default:
      return [];
  }
}

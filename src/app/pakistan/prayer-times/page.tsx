import type { Metadata } from 'next';
import HubShell, { HubSection, prose } from '@/components/research/HubShell';
import { PrayerHubTable, type PrayerRow } from '@/components/research/LiveHubs';
import { calculatePrayerTimes } from '@/lib/prayer-calc';
import { formatPrayerTime } from '@/lib/data/prayer-faqs';
import { HUB_CITIES } from '@/lib/data/pakistan-hubs';
import type { AeoFaq } from '@/components/aeo/AnswerLayer';
import Link from 'next/link';

// Pakistan prayer times hub (research-add, 20 Dec 2026). Built from
// the 30 Nov 2026 priority sheet: 73 WIN keywords headed by fajr
// time, namaz timing, maghrib time and prayer time. Times are
// computed by solar formula in the visitor's browser for the
// current date (Karachi method, Hanafi Asr), never baked stale; the
// server render carries the build day's table for crawlers.

const PATH = '/pakistan/prayer-times';
const TITLE = 'Prayer Times in Pakistan Today | WorldCityHub';
const DESCRIPTION =
  'Prayer times in Pakistan today for Lahore, Karachi, Islamabad, Peshawar and more: live Fajr, Zuhr, Asr, Maghrib and Isha namaz timings.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `https://worldcityhub.com${PATH}` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `https://worldcityhub.com${PATH}`,
    siteName: 'WorldCityHub',
    type: 'website',
  },
};

function initialRows(): PrayerRow[] {
  const nowPk = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'Asia/Karachi' }),
  );
  return HUB_CITIES.map((c) => {
    const t = calculatePrayerTimes(nowPk, c.lat, c.lng, 1, 1, 5);
    return {
      slug: c.slug,
      Fajr: t.Fajr,
      Sunrise: t.Sunrise,
      Dhuhr: t.Dhuhr,
      Asr: t.Asr,
      Maghrib: t.Maghrib,
      Isha: t.Isha,
    };
  });
}

export default function Page() {
  const rows = initialRows();
  const lahore = rows.find((r) => r.slug === 'lahore');
  const karachi = rows.find((r) => r.slug === 'karachi');
  const fajrL = lahore ? formatPrayerTime(lahore.Fajr) : '';
  const maghribL = lahore ? formatPrayerTime(lahore.Maghrib) : '';
  const fajrK = karachi ? formatPrayerTime(karachi.Fajr) : '';

  const faqs: AeoFaq[] = [
    {
      q: 'What is the fajr time in Pakistan today?',
      a: `Fajr time in Pakistan today depends on your city: in Lahore Fajr begins at ${fajrL} and in Karachi at ${fajrK}, with every other city in the table above. Fajar ka time is the start of the dawn prayer, calculated here with the University of Islamic Sciences, Karachi method at 18 degrees, and it shifts by a minute or two each day.`,
    },
    {
      q: 'What are the namaz timings in Pakistan today?',
      a: `Namaz timings in Pakistan today are listed city by city in the live table above: Fajr at dawn, Zuhr after midday, Asr in the afternoon, Maghrib at sunset and Isha at night. Timing of namaz differs by city because the sun rises and sets at different moments across the country, so always read your own city's row for today.`,
    },
    {
      q: 'What time is maghrib in Pakistan today?',
      a: `Maghrib time in Pakistan today is sunset in your city: ${maghribL} in Lahore, with Karachi, Islamabad, Peshawar, Multan, Quetta and the other cities in the table above. Maghrib namaz time begins the moment the sun sets, which is also Iftar time in Ramadan, and its window runs until Isha begins.`,
    },
    {
      q: 'What time is asr prayer in Pakistan today?',
      a: `Asr time in Pakistan today is shown for each city in the table above using the Hanafi school, the majority practice in Pakistan. Asar ki namaz ka time begins when an object's shadow reaches twice its length, so Hanafi Asr falls later than the Shafi'i start. City pages linked from the table show both schools side by side.`,
    },
    {
      q: 'When is azan time in Pakistan?',
      a: `Azan time in Pakistan is the start of each prayer window: the Fajr azan at dawn, Zuhr azan after midday, Asr azan in the afternoon, Maghrib azan at sunset and Isha azan at night. Mosques call the azan at or a few minutes after these times, and the exact minute varies by mosque and city.`,
    },
    {
      q: 'What is tahajjud time in Pakistan?',
      a: `Tahajjud time in Pakistan is the last third of the night, between Isha and Fajr, and it is most commonly prayed in the hours just before Fajr begins. Because Fajr moves through the year, the tahajjud window moves with it; the city pages linked above show the night thirds for each city.`,
    },
    {
      q: 'What time is zuhr and isha in Pakistan today?',
      a: `Zuhr time in Pakistan today falls shortly after solar noon and Isha time after twilight disappears; both are listed per city in the table above. Zuhr is called Dhuhr in the table, and on Fridays Jummah prayer replaces Zuhr in congregation, usually with the khutbah beginning a little before the prayer itself.`,
    },
    {
      q: 'Why do prayer times differ between cities in Pakistan?',
      a: `Prayer times differ between Pakistani cities because each prayer is tied to the sun's position, and the sun reaches cities at different longitudes at different moments. Karachi, far west and south, prays later than Lahore, while Peshawar and Quetta differ again. The table above computes each city from its own coordinates for today.`,
    },
  ];

  return (
    <HubShell
      name="Prayer Times in Pakistan"
      path={PATH}
      description={DESCRIPTION}
      eyebrow="Pakistan · Prayer times"
      h1="Prayer Times in Pakistan Today"
      directAnswer={`Prayer times in Pakistan today are listed live for eleven cities in the table below, computed in your browser for the current date. In Lahore, Fajr begins at ${fajrL} and Maghrib at ${maghribL}; in Karachi, Fajr begins at ${fajrK}. Times use the Karachi method with Hanafi Asr, and each city name opens its full prayer page.`}
      directSource="Source: solar-position calculation (Karachi method, 18 degrees, Hanafi Asr) from each city's coordinates, recomputed in your browser for today's date in Asia/Karachi."
      faqs={faqs}
      faqSource="Method: University of Islamic Sciences, Karachi (Fajr and Isha at 18 degrees), Hanafi Asr. Times are computed live; mosque azan minutes can differ slightly."
    >
      <HubSection title="Namaz timing in Pakistan today, city by city">
        <PrayerHubTable initial={rows} />
        <p className={`mt-4 ${prose}`}>
          This is the Pakistan prayer time table for today: fajr time, sunrise, zuhr time, asr
          time, maghrib time and isha time for Lahore, Karachi, Islamabad, Peshawar, Multan,
          Faisalabad, Rawalpindi, Gujranwala, Quetta, Sialkot and Sargodha. Prayer timings move a
          minute or two every day, so the table recomputes itself in your browser each time you
          open the page. Click a city for its full namaz timing page with the monthly calendar,
          Qibla direction, Sehri and Jummah timings and the Shafi&apos;i Asr time beside the Hanafi
          one.
        </p>
      </HubSection>

      <HubSection title="Fajr, Maghrib and the shape of the prayer day">
        <p className={prose}>
          The two searches Pakistan makes most are fajr time and maghrib time, the start and the
          sunset end of the fasting day. Fajr, also searched as fajar ka time, opens at true dawn
          and closes at sunrise; Sehri ends when Fajr begins. Maghrib namaz time opens at sunset,
          which is Iftar time in Ramadan, and runs until Isha. Between them, Zuhr follows solar
          noon, Asr fills the afternoon, and Isha closes the day after twilight. Tahajjud, the
          voluntary night prayer, is prayed in the last third of the night before Fajr.
        </p>
        <p className={`mt-3 ${prose}`}>
          Calculation method matters. This page uses the University of Islamic Sciences, Karachi
          method, the standard across Pakistan, with Fajr and Isha at 18 degrees and Hanafi Asr.
          Apps set to another method, or to Shafi&apos;i Asr, will show different minutes for the
          same city, which is why prayer time apps disagree. The city pages show the method
          section in full so you can compare like with like.
        </p>
      </HubSection>

      <HubSection title="City prayer times pages">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HUB_CITIES.filter((c) => c.prayerPath).map((c) => (
            <li key={c.slug}>
              <Link
                href={c.prayerPath as string}
                className="block rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-cyan-300 hover:border-amber-400"
              >
                Prayer times in {c.name} today
              </Link>
            </li>
          ))}
        </ul>
        <p className={`mt-4 ${prose}`}>
          Quetta, Gujranwala, Sialkot and Sargodha are in the live table above; their full city
          pages join this site as their city guides are published. Neighbourhoods follow their
          city row: fajr time in Johar Town, for example, is the Lahore Fajr time in the table,
          since Johar Town is part of Lahore and the difference across the city is under a minute. Comparing the two biggest
          cities? See{' '}
          <Link href="/compare/lahore-vs-islamabad" className="text-cyan-300 underline">
            Lahore vs Islamabad
          </Link>{' '}
          for live weather, prayer times and population side by side.
        </p>
      </HubSection>
    </HubShell>
  );
}

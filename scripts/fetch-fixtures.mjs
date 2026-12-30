#!/usr/bin/env node
/**
 * Fetches upcoming Sunderland AFC Home AND Away fixtures across all competitions
 * (Premier League, FA Cup, EFL Cup, UEFA Europa League) from ESPN's free
 * public soccer APIs (both team schedule endpoints AND competition scoreboard /
 * calendar endpoints, because ESPN's cup team-schedule feeds often omit cup ties),
 * normalizes opponent/competition names, deduplicates overlapping feeds,
 * and writes a sorted fixtures.json file.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(REPO_ROOT, 'fixtures.json');

const SAFC_ESPN_TEAM_ID = '366';
const THREE_HOURS_MS = 3 * 60 * 60 * 1000;
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const COMPETITION_FEEDS = [
  { slug: 'eng.1', competition: 'Premier League', isCup: false },
  { slug: 'eng.fa', competition: 'FA Cup', isCup: true },
  { slug: 'eng.league_cup', competition: 'EFL Cup', isCup: true },
  { slug: 'uefa.europa', competition: 'UEFA Europa League', isCup: true }
];

export const ESPN_ENDPOINTS = [
  ...COMPETITION_FEEDS.flatMap((feed) => [
    {
      url: `https://site.api.espn.com/apis/site/v2/sports/soccer/${feed.slug}/teams/${SAFC_ESPN_TEAM_ID}/schedule?fixture=true`,
      fallbackCompetition: feed.competition,
      slug: feed.slug
    },
    {
      url: `https://site.api.espn.com/apis/site/v2/sports/soccer/${feed.slug}/teams/${SAFC_ESPN_TEAM_ID}/schedule`,
      fallbackCompetition: feed.competition,
      slug: feed.slug
    }
  ]),
  {
    url: `https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/${SAFC_ESPN_TEAM_ID}/schedule?fixture=true`,
    fallbackCompetition: null,
    slug: 'all'
  },
  {
    url: `https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/${SAFC_ESPN_TEAM_ID}/schedule`,
    fallbackCompetition: null,
    slug: 'all'
  }
];

const OPPONENT_ALIASES = {
  'tottenham hotspur': 'Tottenham',
  'tottenham': 'Tottenham',
  'spurs': 'Tottenham',
  'crystal palace': 'Crystal Palace',
  'c palace': 'Crystal Palace',
  'c. palace': 'Crystal Palace',
  'palace': 'Crystal Palace',
  'manchester city': 'Man City',
  'man city': 'Man City',
  'man. city': 'Man City',
  'm city': 'Man City',
  'manchester united': 'Man Utd',
  'manchester utd': 'Man Utd',
  'man united': 'Man Utd',
  'man utd': 'Man Utd',
  'man. united': 'Man Utd',
  'man. utd': 'Man Utd',
  'newcastle united': 'Newcastle',
  'newcastle utd': 'Newcastle',
  'newcastle': 'Newcastle',
  'nottingham forest': "Nott'm Forest",
  "nott'm forest": "Nott'm Forest",
  'nottm forest': "Nott'm Forest",
  'nott forest': "Nott'm Forest",
  'brighton & hove albion': 'Brighton',
  'brighton and hove albion': 'Brighton',
  'brighton & hove': 'Brighton',
  'brighton': 'Brighton',
  'wolverhampton wanderers': 'Wolves',
  'wolverhampton': 'Wolves',
  'wolves': 'Wolves',
  'west ham united': 'West Ham',
  'west ham utd': 'West Ham',
  'west ham': 'West Ham',
  'west bromwich albion': 'West Brom',
  'west brom': 'West Brom',
  'sheffield united': 'Sheffield Utd',
  'sheffield utd': 'Sheffield Utd',
  'sheffield wednesday': 'Sheffield Wed',
  'sheffield wed': 'Sheffield Wed',
  'bournemouth': 'Bournemouth',
  'leeds united': 'Leeds United',
  'leeds utd': 'Leeds United',
  'leeds': 'Leeds United',
  'coventry city': 'Coventry City',
  'coventry': 'Coventry City',
  'hull city': 'Hull City',
  'hull': 'Hull City',
  'ipswich town': 'Ipswich Town',
  'ipswich': 'Ipswich Town',
  'leicester city': 'Leicester City',
  'leicester': 'Leicester City',
  'norwich city': 'Norwich City',
  'norwich': 'Norwich City',
  'middlesbrough': 'Middlesbrough',
  'boro': 'Middlesbrough',
  'aston villa': 'Aston Villa',
  'arsenal': 'Arsenal',
  'brentford': 'Brentford',
  'chelsea': 'Chelsea',
  'everton': 'Everton',
  'fulham': 'Fulham',
  'liverpool': 'Liverpool',
  'burnley': 'Burnley',
  'southampton': 'Southampton',
  'levski sofia': 'Levski Sofia',
  'jagiellonia bialystok': 'Jagiellonia',
  'jagiellonia białystok': 'Jagiellonia',
  'jagiellonia': 'Jagiellonia',
  'anderlecht': 'Anderlecht'
};

export function normalizeOpponentName(rawName) {
  if (!rawName) return 'TBC';
  let cleaned = String(rawName).trim().replace(/\s+/g, ' ');
  cleaned = cleaned
    .replace(/^(?:A\.?F\.?C\.?|F\.?C\.?|P\.?F\.?C\.?|R\.?S\.?C\.?)\s+/i, '')
    .replace(/\s+(?:A\.?F\.?C\.?|F\.?C\.?|P\.?F\.?C\.?)$/i, '')
    .trim();

  const key = cleaned.toLowerCase();
  if (OPPONENT_ALIASES[key]) {
    return OPPONENT_ALIASES[key];
  }
  return cleaned;
}

export function normalizeCompetitionName(rawComp) {
  const s = String(rawComp || '').trim();
  const lower = s.toLowerCase();
  if (!s) return 'Premier League';
  if (lower.includes('premier league') || lower.includes('eng.1')) return 'Premier League';
  if (lower.includes('fa cup') || lower.includes('eng.fa')) return 'FA Cup';
  if (lower.includes('carabao') || lower.includes('efl cup') || lower.includes('league cup') || lower.includes('eng.league_cup')) return 'EFL Cup';
  if (lower.includes('europa league') || lower.includes('uefa.europa')) return 'UEFA Europa League';
  return s;
}

export function formatYmd(dateObj) {
  const y = dateObj.getUTCFullYear();
  const m = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

/**
 * Extracts upcoming YYYYMMDD matchday dates from an ESPN scoreboard payload's
 * leagues[0].calendar array (handles ISO strings, YYYYMMDD strings, or objects).
 */
export function extractCalendarDates(scoreboardData, nowMs = Date.now(), maxDaysAhead = 180) {
  const calendar = scoreboardData?.leagues?.[0]?.calendar;
  if (!Array.isArray(calendar)) return [];

  const minMs = nowMs - ONE_DAY_MS;
  const maxMs = nowMs + maxDaysAhead * ONE_DAY_MS;
  const ymdSet = new Set();

  for (const entry of calendar) {
    const raw = typeof entry === 'string'
      ? entry
      : (entry?.startDate || entry?.value || entry?.date || '');
    if (!raw) continue;

    let dt = null;
    if (/^\d{8}$/.test(raw)) {
      dt = new Date(`${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}T12:00:00Z`);
    } else {
      dt = new Date(raw);
    }
    if (!dt || Number.isNaN(dt.getTime())) continue;
    const ts = dt.getTime();
    if (ts >= minMs && ts <= maxMs) {
      ymdSet.add(formatYmd(dt));
    }
  }

  return Array.from(ymdSet).sort();
}

/**
 * Builds monthly / 60-day scoreboard date-range URLs for a competition slug
 * so cup rounds (FA Cup, EFL Cup, Europa League) are fetched reliably even
 * when ESPN's team-schedule endpoint omits cup fixtures.
 */
export function buildScoreboardDateRangeUrls(slug, nowMs = Date.now(), totalDaysAhead = 180) {
  const urls = [];
  const stepDays = 45;
  for (let offset = 0; offset < totalDaysAhead; offset += stepDays) {
    const startDt = new Date(nowMs + offset * ONE_DAY_MS);
    const endDt = new Date(nowMs + Math.min(totalDaysAhead, offset + stepDays) * ONE_DAY_MS);
    urls.push(
      `https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/scoreboard?dates=${formatYmd(startDt)}-${formatYmd(endDt)}&limit=500`
    );
  }
  return urls;
}

export function formatFixtureEntry({ id, opponent, competition, kickoffIso, venue, isHome, city = '', country = '' }) {
  const dt = new Date(kickoffIso);
  if (Number.isNaN(dt.getTime())) return null;

  const iso = dt.toISOString().replace('.000Z', 'Z');
  const dateDisplay = dt.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Europe/London'
  }).replace(/,/g, '');

  const timeDisplay = dt.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Europe/London'
  });

  const normalizedOpp = normalizeOpponentName(opponent);
  const homeBool = isHome !== false;

  return {
    id: String(id),
    opponent: normalizedOpp,
    competition: normalizeCompetitionName(competition),
    isHome: homeBool,
    homeAway: homeBool ? 'home' : 'away',
    kickoffIso: iso,
    dateDisplay,
    timeDisplay,
    venue: venue || (homeBool ? 'Stadium of Light' : `${normalizedOpp} Stadium`),
    city: city || (homeBool ? 'Sunderland' : ''),
    country: country || (homeBool ? 'UK' : '')
  };
}

export function parseEspnEventsToFixtures(rawEvents, optsOrComp = {}, maybeNowDate = null) {
  let nowMs = Date.now();
  let existingFixtures = [];
  let defaultComp = null;

  if (typeof optsOrComp === 'string') {
    defaultComp = optsOrComp;
    if (maybeNowDate instanceof Date && !Number.isNaN(maybeNowDate.getTime())) {
      nowMs = maybeNowDate.getTime();
    } else if (typeof maybeNowDate === 'number') {
      nowMs = maybeNowDate;
    }
  } else if (optsOrComp && typeof optsOrComp === 'object') {
    if (optsOrComp.nowMs != null) nowMs = optsOrComp.nowMs;
    if (Array.isArray(optsOrComp.existingFixtures)) existingFixtures = optsOrComp.existingFixtures;
    if (optsOrComp.defaultCompetition) defaultComp = optsOrComp.defaultCompetition;
  }

  const cutoffMs = nowMs - THREE_HOURS_MS;
  const deduped = [];

  for (const ev of rawEvents) {
    if (!ev || !ev.date) continue;
    const eventTime = new Date(ev.date).getTime();
    if (Number.isNaN(eventTime) || eventTime < cutoffMs) continue;

    const comp = Array.isArray(ev.competitions) ? ev.competitions[0] : null;
    if (!comp || !Array.isArray(comp.competitors)) continue;

    const safcComp = comp.competitors.find((c) => {
      const tid = c?.team?.id != null ? String(c.team.id) : '';
      const dname = String(c?.team?.displayName || c?.team?.name || '').toLowerCase();
      return tid === SAFC_ESPN_TEAM_ID || dname.includes('sunderland');
    });
    const oppComp = comp.competitors.find((c) => c !== safcComp);
    if (!safcComp || !oppComp) continue;

    const isHome = safcComp.homeAway === 'home';
    const rawOpp = oppComp.team?.displayName || oppComp.team?.shortDisplayName || oppComp.team?.name || 'TBC';
    const rawLeague =
      ev._fallbackCompetition ||
      ev.league?.name ||
      ev.seasonType?.name ||
      comp.notes?.[0]?.headline ||
      defaultComp ||
      'Premier League';

    const venueObj = comp.venue || {};
    const venueName = venueObj.fullName || (isHome ? 'Stadium of Light' : `${normalizeOpponentName(rawOpp)} Stadium`);
    const cityName = venueObj.address?.city || (isHome ? 'Sunderland' : '');
    const countryName = venueObj.address?.country || (isHome ? 'UK' : '');

    const candidate = formatFixtureEntry({
      id: `${isHome ? 'H' : 'A'}-ESPN-${ev.id}`,
      opponent: rawOpp,
      competition: rawLeague,
      kickoffIso: ev.date,
      venue: venueName,
      isHome,
      city: cityName,
      country: countryName
    });
    if (!candidate) continue;

    // Preserve stable existing ID from previous fixtures.json if matched (same Home/Away + Opponent + Comp or ±14d)
    const prevMatch = existingFixtures.find((ef) => {
      const efHome = ef.isHome !== undefined ? Boolean(ef.isHome) : (ef.homeAway ? ef.homeAway === 'home' : true);
      if (efHome !== candidate.isHome) return false;
      const sameOpp = normalizeOpponentName(ef.opponent).toLowerCase() === candidate.opponent.toLowerCase();
      if (!sameOpp) return false;
      const sameComp = normalizeCompetitionName(ef.competition) === candidate.competition;
      const efTs = new Date(ef.kickoffIso).getTime();
      const within14Days = !Number.isNaN(efTs) && Math.abs(efTs - eventTime) <= FOURTEEN_DAYS_MS;
      return sameComp || within14Days;
    });
    if (prevMatch && prevMatch.id) {
      candidate.id = String(prevMatch.id);
    }

    // Deduplicate across overlapping ESPN endpoints (e.g. /eng.1 + /eng.fa + /all + /scoreboard)
    const dupIdx = deduped.findIndex((item) => {
      if (item.isHome !== candidate.isHome) return false;
      const sameOpp = item.opponent.toLowerCase() === candidate.opponent.toLowerCase();
      if (!sameOpp) return false;
      const sameComp = item.competition === candidate.competition;
      const itemTs = new Date(item.kickoffIso).getTime();
      const within14Days = !Number.isNaN(itemTs) && Math.abs(itemTs - eventTime) <= FOURTEEN_DAYS_MS;
      return sameComp || within14Days;
    });

    if (dupIdx !== -1) {
      if (deduped[dupIdx].competition === 'Premier League' && candidate.competition !== 'Premier League' && ev._fallbackCompetition) {
        deduped[dupIdx] = candidate;
      }
    } else {
      deduped.push(candidate);
    }
  }

  deduped.sort((a, b) => new Date(a.kickoffIso).getTime() - new Date(b.kickoffIso).getTime());
  return deduped;
}

/**
 * If an ESPN cup feed (e.g., eng.fa, eng.league_cup, uefa.europa) returns 0 events
 * or is temporarily unavailable, retain confirmed upcoming fixtures for that
 * competition from existingFixtures so cup ties (like FA Cup vs Middlesbrough)
 * are never accidentally wiped.
 */
export function mergePreservingUnfetchedCompetitions(fetchedFixtures, existingFixtures = [], nowMs = Date.now()) {
  const cutoffMs = nowMs - THREE_HOURS_MS;
  const result = Array.isArray(fetchedFixtures) ? [...fetchedFixtures] : [];
  const fetchedComps = new Set(result.map((f) => normalizeCompetitionName(f.competition)));

  for (const ef of existingFixtures) {
    if (!ef || !ef.kickoffIso) continue;
    const efTs = new Date(ef.kickoffIso).getTime();
    if (Number.isNaN(efTs) || efTs < cutoffMs) continue;

    const comp = normalizeCompetitionName(ef.competition);
    const efHome = ef.isHome !== undefined ? Boolean(ef.isHome) : (ef.homeAway ? ef.homeAway === 'home' : true);
    const efOpp = normalizeOpponentName(ef.opponent).toLowerCase();

    const alreadyPresent = result.some((item) => {
      if (Boolean(item.isHome) !== efHome) return false;
      if (normalizeOpponentName(item.opponent).toLowerCase() !== efOpp) return false;
      const itemComp = normalizeCompetitionName(item.competition);
      const itemTs = new Date(item.kickoffIso).getTime();
      return itemComp === comp || (!Number.isNaN(itemTs) && Math.abs(itemTs - efTs) <= FOURTEEN_DAYS_MS);
    });

    // Retain upcoming cup fixtures if ESPN didn't return any events for that cup competition
    if (!alreadyPresent && !fetchedComps.has(comp)) {
      const normalizedEntry = formatFixtureEntry({
        id: ef.id,
        opponent: ef.opponent,
        competition: comp,
        kickoffIso: ef.kickoffIso,
        venue: ef.venue,
        isHome: efHome,
        city: ef.city || '',
        country: ef.country || ''
      });
      if (normalizedEntry) result.push(normalizedEntry);
    }
  }

  result.sort((a, b) => new Date(a.kickoffIso).getTime() - new Date(b.kickoffIso).getTime());
  return result;
}

// Backwards-compatible alias for home-only callers
export function parseEspnEventsToHomeFixtures(rawEvents, opts = {}) {
  return parseEspnEventsToFixtures(rawEvents, opts).filter((f) => f.isHome);
}

async function fetchJsonWithTimeout(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'coxhoe-branch-app-fixture-sync/3.0',
        Accept: 'application/json'
      }
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchCompetitionScoreboardEvents(feed, nowMs) {
  const events = [];
  let succeeded = false;

  // 1. Fetch base scoreboard to discover official competition calendar matchdays (critical for FA Cup / EFL Cup / Europa League)
  const baseUrl = `https://site.api.espn.com/apis/site/v2/sports/soccer/${feed.slug}/scoreboard?limit=500`;
  let calendarDates = [];
  try {
    const baseData = await fetchJsonWithTimeout(baseUrl);
    succeeded = true;
    if (Array.isArray(baseData?.events)) {
      for (const ev of baseData.events) {
        events.push({ ...ev, _fallbackCompetition: feed.competition });
      }
    }
    calendarDates = extractCalendarDates(baseData, nowMs, 180);
  } catch (err) {
    console.warn(`Warning: failed fetching base scoreboard ${baseUrl}: ${err.message}`);
  }

  // 2. Fetch each upcoming competition matchday from the official calendar (single-day YYYYMMDD only; ESPN rejects ranges with HTTP 400)
  for (const ymd of calendarDates.slice(0, 25)) {
    const dayUrl = `https://site.api.espn.com/apis/site/v2/sports/soccer/${feed.slug}/scoreboard?dates=${ymd}&limit=500`;
    try {
      const dayData = await fetchJsonWithTimeout(dayUrl);
      succeeded = true;
      if (Array.isArray(dayData?.events)) {
        for (const ev of dayData.events) {
          events.push({ ...ev, _fallbackCompetition: feed.competition });
        }
      }
    } catch (err) {
      console.warn(`Warning: failed fetching calendar date ${dayUrl}: ${err.message}`);
    }
  }

  return { events, succeeded };
}

async function main() {
  const nowMs = Date.now();
  let existingFixtures = [];
  if (fs.existsSync(OUTPUT_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'));
      if (Array.isArray(parsed)) existingFixtures = parsed;
    } catch (err) {
      console.warn('Warning: could not parse existing fixtures.json:', err.message);
    }
  }

  const rawEvents = [];
  let successfulEndpoints = 0;

  // 1. Fetch team schedule endpoints across all competitions
  for (const endpoint of ESPN_ENDPOINTS) {
    try {
      const data = await fetchJsonWithTimeout(endpoint.url);
      successfulEndpoints++;
      const events = Array.isArray(data?.events) ? data.events : [];
      const leagueName = data?.team?.defaultLeague?.name || data?.league?.name || endpoint.fallbackCompetition;
      for (const ev of events) {
        rawEvents.push({
          ...ev,
          _fallbackCompetition: endpoint.fallbackCompetition || leagueName || null
        });
      }
    } catch (err) {
      console.warn(`Warning: failed fetching ${endpoint.url}: ${err.message}`);
    }
  }

  // 2. Fetch competition scoreboards + calendar matchdays for all cup competitions (FA Cup, EFL Cup, Europa League)
  for (const feed of COMPETITION_FEEDS.filter((f) => f.isCup)) {
    const { events, succeeded } = await fetchCompetitionScoreboardEvents(feed, nowMs);
    if (succeeded) successfulEndpoints++;
    rawEvents.push(...events);
  }

  if (successfulEndpoints === 0) {
    console.warn('All ESPN endpoints were unreachable; keeping existing fixtures.json unchanged.');
    process.exit(0);
  }

  const parsedFixtures = parseEspnEventsToFixtures(rawEvents, {
    nowMs,
    existingFixtures
  });

  const upcomingFixtures = mergePreservingUnfetchedCompetitions(parsedFixtures, existingFixtures, nowMs);

  if (upcomingFixtures.length === 0 && existingFixtures.length > 0) {
    console.warn('ESPN returned 0 upcoming fixtures; keeping existing fixtures.json intact to prevent accidental wipe.');
    process.exit(0);
  }

  const jsonOutput = JSON.stringify(upcomingFixtures, null, 2) + '\n';
  fs.writeFileSync(OUTPUT_PATH, jsonOutput, 'utf8');
  const homeCount = upcomingFixtures.filter((f) => f.isHome).length;
  const awayCount = upcomingFixtures.length - homeCount;
  console.log(`Wrote ${upcomingFixtures.length} upcoming Sunderland AFC fixtures (${homeCount} Home, ${awayCount} Away) to fixtures.json`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error('Fixture sync error:', err);
    process.exit(1);
  });
}

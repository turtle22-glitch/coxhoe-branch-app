#!/usr/bin/env node
/**
 * Fetches upcoming Sunderland AFC Home AND Away fixtures across all competitions
 * (Premier League, FA Cup, EFL Cup, UEFA Europa League) from ESPN's free
 * public soccer schedule API, normalizes opponent/competition names,
 * deduplicates overlapping feeds, and writes a sorted fixtures.json file.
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

export const ESPN_ENDPOINTS = [
  {
    url: `https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/teams/${SAFC_ESPN_TEAM_ID}/schedule?fixture=true`,
    fallbackCompetition: 'Premier League'
  },
  {
    url: `https://site.api.espn.com/apis/site/v2/sports/soccer/eng.fa/teams/${SAFC_ESPN_TEAM_ID}/schedule?fixture=true`,
    fallbackCompetition: 'FA Cup'
  },
  {
    url: `https://site.api.espn.com/apis/site/v2/sports/soccer/eng.league_cup/teams/${SAFC_ESPN_TEAM_ID}/schedule?fixture=true`,
    fallbackCompetition: 'EFL Cup'
  },
  {
    url: `https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.europa/teams/${SAFC_ESPN_TEAM_ID}/schedule?fixture=true`,
    fallbackCompetition: 'UEFA Europa League'
  },
  {
    url: `https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/${SAFC_ESPN_TEAM_ID}/schedule?fixture=true`,
    fallbackCompetition: null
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

export function parseEspnEventsToFixtures(rawEvents, { nowMs = Date.now(), existingFixtures = [] } = {}) {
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

    // Deduplicate across overlapping ESPN endpoints (e.g. /eng.1 + /eng.fa + /all)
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
        'User-Agent': 'coxhoe-branch-app-fixture-sync/2.0',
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

async function main() {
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

  if (successfulEndpoints === 0) {
    console.warn('All ESPN endpoints were unreachable; keeping existing fixtures.json unchanged.');
    process.exit(0);
  }

  const upcomingFixtures = parseEspnEventsToFixtures(rawEvents, {
    nowMs: Date.now(),
    existingFixtures
  });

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

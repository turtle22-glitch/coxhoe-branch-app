// ========================================================
// COXHOE BRANCH SAFC - MASTER APPLICATION CORE
// Supabase Sync, Modular State, White-Label & Branch Ops
// ========================================================

// --- SUPABASE CLIENT INITIALIZATION ---
var SUPABASE_URL = "https://nitzzfwtcfzgjqmbxkwn.supabase.co";
var SUPABASE_ANON_KEY = "sb_publishable_9GSFeMOaqVmW7p_t19eNEQ_uUMCMBSz";

var sbClient = null;
if (window.supabase && typeof window.supabase.createClient === "function") {
  try {
    sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch (err) {
    console.warn("Supabase initialization error:", err);
  }
}

// --- MASTER DIRECTORY & CONFIG DATA ---
var MASTER_MEMBERS = [];

var DEFAULT_STOPS = [
  { id: 1, name: "Cassop Dene View", time: "12:15" },
  { id: 2, name: "Q'Hill Half Moon", time: "12:20" },
  { id: 3, name: "Kelloe War Memorial", time: "12:25" },
  { id: 4, name: "Coxhoe Londis Shop", time: "12:30" },
  { id: 5, name: "Park Hill", time: "12:32" }
];

function normalizeStopName(stopName) {
  return String(stopName || "").replace(/Cassop\s+Dene\s+VIew/gi, "Cassop Dene View");
}

// Purge legacy cached fixtures & stops so updates to DEFAULT_STOPS and live fixtures load cleanly
["coxhoe_stops_v20", "coxhoe_home_matches_v20", "coxhoe_away_fixtures_v20",
 "coxhoe_home_matches_live_v21", "coxhoe_away_fixtures_live_v21", "coxhoe_master_fixtures_live_v21",
 "coxhoe_home_matches_v22", "coxhoe_away_fixtures_v22"].forEach(function(k) {
  localStorage.removeItem(k);
});

// Verified 2026/27 Sunderland AFC Multi-Competition Schedule (Premier League, FA Cup, Europa League, EFL Cup)
var VERIFIED_2026_27_SAFC_SCHEDULE = [
  { id: "A-401", opponent: "Aston Villa", type: "AWAY", competition: "Premier League", venue: "Villa Park", city: "Birmingham", country: "UK", dateTime: "2026-11-21T15:00:00Z", coords: { lat: 52.5092, lon: -1.8847 } },
  { id: "H-402", opponent: "Jagiellonia", type: "HOME", competition: "UEFA Europa League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2026-11-26T20:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "H-403", opponent: "Tottenham", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2026-11-29T14:05:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "A-404", opponent: "Liverpool", type: "AWAY", competition: "Premier League", venue: "Anfield", city: "Liverpool", country: "UK", dateTime: "2026-12-02T19:30:00Z", coords: { lat: 53.4308, lon: -2.9608 } },
  { id: "A-405", opponent: "Newcastle", type: "AWAY", competition: "Premier League", venue: "St. James' Park", city: "Newcastle", country: "UK", dateTime: "2026-12-06T14:00:00Z", coords: { lat: 54.9756, lon: -1.6217 } },
  { id: "A-406", opponent: "AC Milan", type: "AWAY", competition: "UEFA Europa League", venue: "San Siro Stadium", city: "Milan", country: "Italy", dateTime: "2026-12-10T20:00:00Z", coords: { lat: 45.4781, lon: 9.1240 } },
  { id: "H-407", opponent: "Nott'm Forest", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2026-12-13T14:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "A-408", opponent: "Crystal Palace", type: "AWAY", competition: "EFL Cup", venue: "Selhurst Park", city: "London", country: "UK", dateTime: "2026-12-16T19:30:00Z", coords: { lat: 51.3983, lon: -0.0855 } },
  { id: "H-409", opponent: "Crystal Palace", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2026-12-20T14:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "A-410", opponent: "Everton", type: "AWAY", competition: "Premier League", venue: "Hill Dickinson Stadium", city: "Liverpool", country: "UK", dateTime: "2026-12-26T15:00:00Z", coords: { lat: 53.4389, lon: -3.0003 } },
  { id: "A-411", opponent: "Man Utd", type: "AWAY", competition: "Premier League", venue: "Old Trafford", city: "Manchester", country: "UK", dateTime: "2026-12-30T19:30:00Z", coords: { lat: 53.4631, lon: -2.2913 } },
  { id: "H-412", opponent: "Hull City", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-01-02T15:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "H-413", opponent: "Liverpool", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-01-05T20:15:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "H-FA-414", opponent: "Middlesbrough", type: "HOME", competition: "FA Cup", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-01-09T12:15:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "A-414", opponent: "Chelsea", type: "AWAY", competition: "Premier League", venue: "Stamford Bridge", city: "London", country: "UK", dateTime: "2027-01-16T15:00:00Z", coords: { lat: 51.4817, lon: -0.1910 } },
  { id: "A-415", opponent: "Anderlecht", type: "AWAY", competition: "UEFA Europa League", venue: "Lotto Park", city: "Brussels", country: "Belgium", dateTime: "2027-01-21T20:00:00Z", coords: { lat: 50.8342, lon: 4.2983 } },
  { id: "H-416", opponent: "Coventry City", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-01-24T14:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "H-417", opponent: "Levski Sofia", type: "HOME", competition: "UEFA Europa League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-01-28T20:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "A-418", opponent: "Tottenham", type: "AWAY", competition: "Premier League", venue: "Tottenham Hotspur Stadium", city: "London", country: "UK", dateTime: "2027-01-30T15:00:00Z", coords: { lat: 51.6042, lon: -0.0662 } },
  { id: "H-419", opponent: "Aston Villa", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-02-06T15:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "A-420", opponent: "Hull City", type: "AWAY", competition: "Premier League", venue: "MKM Stadium", city: "Hull", country: "UK", dateTime: "2027-02-10T20:00:00Z", coords: { lat: 53.7461, lon: -0.3678 } },
  { id: "H-421", opponent: "Everton", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-02-20T15:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "A-422", opponent: "Crystal Palace", type: "AWAY", competition: "Premier League", venue: "Selhurst Park", city: "London", country: "UK", dateTime: "2027-02-27T15:00:00Z", coords: { lat: 51.3983, lon: -0.0855 } },
  { id: "H-423", opponent: "Man Utd", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-03-03T20:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "H-424", opponent: "Brentford", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-03-13T15:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "A-425", opponent: "Arsenal", type: "AWAY", competition: "Premier League", venue: "Emirates Stadium", city: "London", country: "UK", dateTime: "2027-03-20T15:00:00Z", coords: { lat: 51.5549, lon: -0.1084 } },
  { id: "H-426", opponent: "Ipswich Town", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-04-10T14:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "A-427", opponent: "Fulham", type: "AWAY", competition: "Premier League", venue: "Craven Cottage", city: "London", country: "UK", dateTime: "2027-04-17T14:00:00Z", coords: { lat: 51.4749, lon: -0.2217 } },
  { id: "A-428", opponent: "Nott'm Forest", type: "AWAY", competition: "Premier League", venue: "City Ground", city: "Nottingham", country: "UK", dateTime: "2027-04-24T14:00:00Z", coords: { lat: 52.9399, lon: -1.1325 } },
  { id: "H-429", opponent: "Newcastle", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-05-01T14:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "A-430", opponent: "Brighton", type: "AWAY", competition: "Premier League", venue: "Amex Stadium", city: "Brighton", country: "UK", dateTime: "2027-05-08T14:00:00Z", coords: { lat: 50.8616, lon: -0.0837 } },
  { id: "H-431", opponent: "Bournemouth", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-05-15T14:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } },
  { id: "A-432", opponent: "Leeds United", type: "AWAY", competition: "Premier League", venue: "Elland Road", city: "Leeds", country: "UK", dateTime: "2027-05-23T14:00:00Z", coords: { lat: 53.7778, lon: -1.5730 } },
  { id: "H-433", opponent: "Man City", type: "HOME", competition: "Premier League", venue: "Stadium of Light", city: "Sunderland", country: "UK", dateTime: "2027-05-30T15:00:00Z", coords: { lat: 54.9146, lon: -1.3882 } }
];

var VENUE_COORDS_CACHE = JSON.parse(localStorage.getItem("coxhoe_venue_coords_cache_v23") || '{"Stadium of Light":{"lat":54.9146,"lon":-1.3882}}');

// Dynamic Worldwide Stadium & City Geocoder (Open-Meteo Geocoding API)
async function resolveDynamicVenueCoords(venueName, cityName, countryName, opponentName) {
  var homeDefault = { lat: 54.9146, lon: -1.3882 };
  if (!venueName || venueName.toLowerCase().indexOf("stadium of light") !== -1) {
    return homeDefault;
  }

  var cacheKey = (venueName + "_" + (cityName || "")).trim();
  if (VENUE_COORDS_CACHE[cacheKey]) {
    return VENUE_COORDS_CACHE[cacheKey];
  }

  var searchQueries = [
    venueName,
    cityName ? (cityName + (countryName ? " " + countryName : "")) : "",
    opponentName || ""
  ].filter(function(q) { return q && q.trim().length > 2; });

  for (var i = 0; i < searchQueries.length; i++) {
    try {
      var url = "https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(searchQueries[i].trim()) + "&count=1&language=en&format=json";
      var res = await fetch(url);
      if (res.ok) {
        var data = await res.json();
        if (data && Array.isArray(data.results) && data.results.length > 0) {
          var coords = {
            lat: Number(data.results[0].latitude),
            lon: Number(data.results[0].longitude)
          };
          VENUE_COORDS_CACHE[cacheKey] = coords;
          localStorage.setItem("coxhoe_venue_coords_cache_v23", JSON.stringify(VENUE_COORDS_CACHE));
          return coords;
        }
      }
    } catch (e) {}
  }

  return homeDefault;
}

// Canonical Club & Competition Normalizers (prevents Spurs/Tottenham, C Palace/Crystal Palace, Man City/Man Utd duplicates)
var CLUB_OPPONENT_ALIASES = {
  "tottenham hotspur": "Tottenham",
  "tottenham": "Tottenham",
  "spurs": "Tottenham",
  "crystal palace": "Crystal Palace",
  "c palace": "Crystal Palace",
  "c. palace": "Crystal Palace",
  "palace": "Crystal Palace",
  "manchester city": "Man City",
  "man city": "Man City",
  "man. city": "Man City",
  "m city": "Man City",
  "manchester united": "Man Utd",
  "manchester utd": "Man Utd",
  "man united": "Man Utd",
  "man utd": "Man Utd",
  "man. united": "Man Utd",
  "man. utd": "Man Utd",
  "newcastle united": "Newcastle",
  "newcastle utd": "Newcastle",
  "newcastle": "Newcastle",
  "nottingham forest": "Nott'm Forest",
  "nott'm forest": "Nott'm Forest",
  "nottm forest": "Nott'm Forest",
  "nott forest": "Nott'm Forest",
  "brighton & hove albion": "Brighton",
  "brighton and hove albion": "Brighton",
  "brighton & hove": "Brighton",
  "brighton": "Brighton",
  "wolverhampton wanderers": "Wolves",
  "wolverhampton": "Wolves",
  "wolves": "Wolves",
  "west ham united": "West Ham",
  "west ham utd": "West Ham",
  "west ham": "West Ham",
  "west bromwich albion": "West Brom",
  "west brom": "West Brom",
  "sheffield united": "Sheffield Utd",
  "sheffield utd": "Sheffield Utd",
  "sheffield wednesday": "Sheffield Wed",
  "sheffield wed": "Sheffield Wed",
  "bournemouth": "Bournemouth",
  "leeds united": "Leeds United",
  "leeds utd": "Leeds United",
  "leeds": "Leeds United",
  "coventry city": "Coventry City",
  "coventry": "Coventry City",
  "hull city": "Hull City",
  "hull": "Hull City",
  "ipswich town": "Ipswich Town",
  "ipswich": "Ipswich Town",
  "leicester city": "Leicester City",
  "leicester": "Leicester City",
  "norwich city": "Norwich City",
  "norwich": "Norwich City",
  "middlesbrough": "Middlesbrough",
  "boro": "Middlesbrough",
  "aston villa": "Aston Villa",
  "arsenal": "Arsenal",
  "brentford": "Brentford",
  "chelsea": "Chelsea",
  "everton": "Everton",
  "fulham": "Fulham",
  "liverpool": "Liverpool",
  "burnley": "Burnley",
  "southampton": "Southampton",
  "levski sofia": "Levski Sofia",
  "jagiellonia bialystok": "Jagiellonia",
  "jagiellonia białystok": "Jagiellonia",
  "jagiellonia": "Jagiellonia",
  "anderlecht": "Anderlecht"
};

function normalizeClubOpponentName(rawName) {
  if (!rawName) return "TBC";
  var cleaned = String(rawName).trim().replace(/\s+/g, " ")
    .replace(/^(?:A\.?F\.?C\.?|F\.?C\.?|P\.?F\.?C\.?|R\.?S\.?C\.?)\s+/i, "")
    .replace(/\s+(?:A\.?F\.?C\.?|F\.?C\.?|P\.?F\.?C\.?)$/i, "")
    .trim();
  var key = cleaned.toLowerCase();
  return CLUB_OPPONENT_ALIASES[key] || cleaned;
}

function normalizeCompetitionName(rawComp) {
  var s = String(rawComp || "").trim();
  var lower = s.toLowerCase();
  if (!s) return "Premier League";
  if (lower.indexOf("premier league") !== -1 || lower.indexOf("eng.1") !== -1) return "Premier League";
  if (lower.indexOf("fa cup") !== -1 || lower.indexOf("eng.fa") !== -1) return "FA Cup";
  if (lower.indexOf("carabao") !== -1 || lower.indexOf("efl cup") !== -1 || lower.indexOf("league cup") !== -1 || lower.indexOf("eng.league_cup") !== -1) return "EFL Cup";
  if (lower.indexOf("europa league") !== -1 || lower.indexOf("uefa.europa") !== -1) return "UEFA Europa League";
  return s;
}

function isSameClubName(nameA, nameB) {
  if (!nameA || !nameB) return false;
  return normalizeClubOpponentName(nameA).toLowerCase() === normalizeClubOpponentName(nameB).toLowerCase();
}

function getHomeMatchTimestamp(match) {
  if (!match) return NaN;
  var iso = match.kickoffIso || match.dateTime;
  if (iso) {
    var ts = new Date(iso).getTime();
    if (!isNaN(ts)) return ts;
  }
  if (match.date) {
    var cleanedDate = String(match.date).replace(/^[A-Za-z]{3},?\s+/, "").trim();
    var combined = cleanedDate + (match.time ? (" " + match.time) : " 15:00");
    var parsed = new Date(combined).getTime();
    if (!isNaN(parsed)) return parsed;
  }
  return NaN;
}

function isHomeMatchUpcoming(match, nowMs) {
  var cutoff = (typeof nowMs === "number" ? nowMs : Date.now()) - (3 * 60 * 60 * 1000);
  var ts = getHomeMatchTimestamp(match);
  if (isNaN(ts)) return true;
  return ts >= cutoff;
}

function getUpcomingHomeMatches() {
  var list = (appState && Array.isArray(appState.homeMatches)) ? appState.homeMatches : [];
  return list
    .filter(function(m) { return isHomeMatchUpcoming(m); })
    .sort(function(a, b) {
      var ta = getHomeMatchTimestamp(a);
      var tb = getHomeMatchTimestamp(b);
      if (isNaN(ta) && isNaN(tb)) return 0;
      if (isNaN(ta)) return 1;
      if (isNaN(tb)) return -1;
      return ta - tb;
    });
}

function areHomeMatchesEquivalent(matchA, matchB) {
  if (!matchA || !matchB) return false;
  if (!isSameClubName(matchA.opponent, matchB.opponent)) return false;

  var compA = normalizeCompetitionName(matchA.competition);
  var compB = normalizeCompetitionName(matchB.competition);
  if (compA === compB) return true;

  var tsA = getHomeMatchTimestamp(matchA);
  var tsB = getHomeMatchTimestamp(matchB);
  var fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
  return !isNaN(tsA) && !isNaN(tsB) && Math.abs(tsA - tsB) <= fourteenDaysMs;
}

function createDefaultHomeMatchBuses(competition) {
  return [
    {
      busId: 1,
      title: "Bus 1 (Main Village Route)",
      subtitle: "Official Branch Travel • " + (competition || "Premier League"),
      capacity: 53,
      adminReservedSeats: 0,
      reservedSeatsFree: false,
      adultFare: 12.00,
      juniorFare: 8.00,
      isFreeBus: false,
      stops: JSON.parse(JSON.stringify(DEFAULT_STOPS))
    }
  ];
}

function isAwayFixtureUpcoming(fix, nowMs) {
  return isHomeMatchUpcoming(fix, nowMs);
}

function getUpcomingAwayFixtures() {
  var list = (appState && Array.isArray(appState.awayFixtures)) ? appState.awayFixtures : [];
  return list
    .filter(function(f) { return isAwayFixtureUpcoming(f); })
    .sort(function(a, b) {
      var ta = getHomeMatchTimestamp(a);
      var tb = getHomeMatchTimestamp(b);
      if (isNaN(ta) && isNaN(tb)) return 0;
      if (isNaN(ta)) return 1;
      if (isNaN(tb)) return -1;
      return ta - tb;
    });
}

function formatFixtureRecord(raw) {
  var iso = raw.kickoffIso || raw.dateTime;
  var dt = new Date(iso);
  var dateStr = raw.dateDisplay || dt.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Europe/London" }).replace(/,/g, "");
  var shortDateStr = dt.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "Europe/London" }).replace(/,/g, "");
  var timeStr = raw.timeDisplay || dt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Europe/London" });

  return {
    id: raw.id,
    opponent: normalizeClubOpponentName(raw.opponent),
    type: raw.type || "HOME",
    competition: normalizeCompetitionName(raw.competition || "Premier League"),
    venue: raw.venue || ((raw.type || "HOME") === "HOME" ? "Stadium of Light" : normalizeClubOpponentName(raw.opponent) + " Stadium"),
    city: raw.city || "",
    country: raw.country || "",
    date: dateStr,
    dateDisplay: shortDateStr + " • " + timeStr,
    time: timeStr,
    kickoffTime: timeStr,
    kickoffIso: iso,
    dateTime: iso,
    timestamp: dt.getTime(),
    coordinates: raw.coords || ((raw.type || "HOME") === "HOME" ? { lat: 54.9146, lon: -1.3882 } : null)
  };
}

function buildBaselineSchedule() {
  var nowMinus3Hours = Date.now() - (3 * 60 * 60 * 1000);
  return VERIFIED_2026_27_SAFC_SCHEDULE
    .map(formatFixtureRecord)
    .filter(function(f) { return f.timestamp >= nowMinus3Hours; })
    .sort(function(a, b) { return a.timestamp - b.timestamp; });
}

// Deduplicate existing homeMatches & merge incoming fixtures.json entries without losing any member bus bookings
function deduplicateAndMergeHomeMatches(existingMatches, incomingFixtures, bookingsRef) {
  var bookings = Array.isArray(bookingsRef) ? bookingsRef : ((typeof appState !== "undefined" && appState && Array.isArray(appState.bookings)) ? appState.bookings : []);
  var countBookingsForMatch = function(matchId) {
    return bookings.filter(function(b) { return b && String(b.matchId) === String(matchId); }).length;
  };
  var repointBookings = function(fromId, toId) {
    if (!fromId || !toId || String(fromId) === String(toId)) return;
    bookings.forEach(function(b) {
      if (b && String(b.matchId) === String(fromId)) {
        b.matchId = toId;
      }
    });
    if (typeof appState !== "undefined" && appState && String(appState.selectedHomeMatchId) === String(fromId)) {
      appState.selectedHomeMatchId = toId;
    }
  };

  // Step 1: Collapse any existing duplicates in appState.homeMatches, keeping bookings & open status
  var merged = [];
  (existingMatches || []).forEach(function(rawMatch) {
    if (!rawMatch || !rawMatch.opponent) return;
    var normalized = Object.assign({}, rawMatch, {
      opponent: normalizeClubOpponentName(rawMatch.opponent),
      competition: normalizeCompetitionName(rawMatch.competition),
      kickoffIso: rawMatch.kickoffIso || rawMatch.dateTime || null,
      dateTime: rawMatch.dateTime || rawMatch.kickoffIso || null,
      venue: rawMatch.venue || "Stadium of Light"
    });
    if (!normalized.buses || normalized.buses.length === 0) {
      normalized.buses = createDefaultHomeMatchBuses(normalized.competition);
    }

    var existingIdx = merged.findIndex(function(kept) {
      return String(kept.id) === String(normalized.id) || areHomeMatchesEquivalent(kept, normalized);
    });

    if (existingIdx === -1) {
      merged.push(normalized);
      return;
    }

    var kept = merged[existingIdx];
    var keptBookings = countBookingsForMatch(kept.id);
    var dupBookings = countBookingsForMatch(normalized.id);

    // Prefer keeping the ID that has bookings attached (or "open" status)
    var primary = kept;
    var secondary = normalized;
    if ((dupBookings > keptBookings) || (dupBookings === keptBookings && normalized.bookingStatus === "open" && kept.bookingStatus !== "open")) {
      primary = normalized;
      secondary = kept;
      merged[existingIdx] = primary;
    }

    repointBookings(secondary.id, primary.id);

    if (secondary.bookingStatus === "open") {
      primary.bookingStatus = "open";
    }
    if ((!primary.buses || primary.buses.length === 0) && secondary.buses && secondary.buses.length > 0) {
      primary.buses = secondary.buses;
    } else if (secondary.buses && secondary.buses.length > (primary.buses ? primary.buses.length : 0)) {
      primary.buses = secondary.buses;
    }
    if (!primary.kickoffIso && secondary.kickoffIso) {
      primary.kickoffIso = secondary.kickoffIso;
      primary.dateTime = secondary.kickoffIso;
      primary.date = secondary.date || primary.date;
      primary.time = secondary.time || primary.time;
    }
  });

  // Step 2: Merge incoming fixtures.json entries in-place (preserving IDs, buses, bookingStatus & member bookings)
  (incomingFixtures || []).forEach(function(incRaw) {
    if (!incRaw || !incRaw.opponent) return;
    var inc = formatFixtureRecord(Object.assign({ type: "HOME" }, incRaw));

    var matchIdx = merged.findIndex(function(existing) {
      return String(existing.id) === String(inc.id) || areHomeMatchesEquivalent(existing, inc);
    });

    if (matchIdx !== -1) {
      var target = merged[matchIdx];
      target.opponent = inc.opponent;
      target.competition = inc.competition;
      target.kickoffIso = inc.kickoffIso;
      target.dateTime = inc.dateTime;
      target.date = incRaw.dateDisplay || inc.date;
      target.time = incRaw.timeDisplay || inc.time;
      target.venue = inc.venue || target.venue || "Stadium of Light";
      if (!target.buses || target.buses.length === 0) {
        target.buses = createDefaultHomeMatchBuses(target.competition);
      }
    } else {
      merged.push({
        id: inc.id,
        opponent: inc.opponent,
        date: incRaw.dateDisplay || inc.date,
        time: incRaw.timeDisplay || inc.time,
        kickoffIso: inc.kickoffIso,
        dateTime: inc.dateTime,
        venue: inc.venue || "Stadium of Light",
        competition: inc.competition,
        bookingStatus: "draft",
        buses: createDefaultHomeMatchBuses(inc.competition)
      });
    }
  });

  // Sort chronologically while keeping archived past fixtures intact for admin records
  merged.sort(function(a, b) {
    var ta = getHomeMatchTimestamp(a);
    var tb = getHomeMatchTimestamp(b);
    if (isNaN(ta) && isNaN(tb)) return 0;
    if (isNaN(ta)) return 1;
    if (isNaN(tb)) return -1;
    return ta - tb;
  });

  // Ensure at least the next upcoming match is open if no upcoming match is currently open
  var upcoming = merged.filter(function(m) { return isHomeMatchUpcoming(m); });
  if (upcoming.length > 0 && !upcoming.some(function(m) { return m.bookingStatus === "open"; })) {
    upcoming[0].bookingStatus = "open";
  }

  return merged;
}

// Always uses your custom DEFAULT_STOPS array and preserves buses & bookings even if match date moves
function buildHomeMatchesFromMaster(masterList, existingHome) {
  var homeFixes = (masterList || []).filter(function(f) { return f.type === "HOME"; });
  return deduplicateAndMergeHomeMatches(existingHome || [], homeFixes);
}

function deduplicateAndMergeAwayFixtures(existingAway, incomingAway, awayRegsRef) {
  var regs = Array.isArray(awayRegsRef) ? awayRegsRef : ((typeof appState !== "undefined" && appState && Array.isArray(appState.awayRegistrations)) ? appState.awayRegistrations : []);
  var repointRegs = function(fromId, toId) {
    if (!fromId || !toId || String(fromId) === String(toId)) return;
    regs.forEach(function(r) {
      if (r && String(r.fixtureId) === String(fromId)) {
        r.fixtureId = toId;
      }
    });
  };

  var merged = [];
  (existingAway || []).forEach(function(rawFix) {
    if (!rawFix || !rawFix.opponent) return;
    var normalized = Object.assign({}, rawFix, {
      opponent: normalizeClubOpponentName(rawFix.opponent),
      competition: normalizeCompetitionName(rawFix.competition),
      kickoffIso: rawFix.kickoffIso || rawFix.dateTime || null,
      dateTime: rawFix.dateTime || rawFix.kickoffIso || null,
      allocation: rawFix.allocation !== undefined ? rawFix.allocation : 25,
      status: rawFix.status || "Open"
    });

    var existingIdx = merged.findIndex(function(kept) {
      return String(kept.id) === String(normalized.id) || areHomeMatchesEquivalent(kept, normalized);
    });
    if (existingIdx === -1) {
      merged.push(normalized);
    } else {
      var kept = merged[existingIdx];
      repointRegs(normalized.id, kept.id);
      if (!kept.kickoffIso && normalized.kickoffIso) {
        kept.kickoffIso = normalized.kickoffIso;
        kept.dateTime = normalized.kickoffIso;
        kept.date = normalized.date || kept.date;
        kept.time = normalized.time || kept.time;
      }
    }
  });

  (incomingAway || []).forEach(function(incRaw) {
    if (!incRaw || !incRaw.opponent) return;
    var inc = formatFixtureRecord(Object.assign({ type: "AWAY" }, incRaw));
    var matchIdx = merged.findIndex(function(existing) {
      return String(existing.id) === String(inc.id) || areHomeMatchesEquivalent(existing, inc);
    });
    if (matchIdx !== -1) {
      var target = merged[matchIdx];
      target.opponent = inc.opponent;
      target.competition = inc.competition;
      target.kickoffIso = inc.kickoffIso;
      target.dateTime = inc.dateTime;
      target.date = incRaw.dateDisplay || inc.date;
      target.time = incRaw.timeDisplay || inc.time;
      target.venue = inc.venue || target.venue;
      if (inc.city) target.city = inc.city;
      if (inc.country) target.country = inc.country;
    } else {
      merged.push({
        id: inc.id,
        opponent: inc.opponent,
        date: incRaw.dateDisplay || inc.date,
        time: incRaw.timeDisplay || inc.time,
        kickoffIso: inc.kickoffIso,
        dateTime: inc.dateTime,
        venue: inc.venue,
        city: inc.city || "",
        country: inc.country || "",
        competition: inc.competition,
        allocation: 25,
        status: "Open"
      });
    }
  });

  merged.sort(function(a, b) {
    var ta = getHomeMatchTimestamp(a);
    var tb = getHomeMatchTimestamp(b);
    if (isNaN(ta) && isNaN(tb)) return 0;
    if (isNaN(ta)) return 1;
    if (isNaN(tb)) return -1;
    return ta - tb;
  });

  return merged;
}

function buildAwayFixturesFromMaster(masterList, existingAway) {
  var awayFixes = (masterList || []).filter(function(f) { return f.type === "AWAY"; });
  return deduplicateAndMergeAwayFixtures(existingAway || [], awayFixes);
}

var INITIAL_MASTER_FIXTURES = buildBaselineSchedule();
var SEASON_HOME_MATCHES = buildHomeMatchesFromMaster(INITIAL_MASTER_FIXTURES, JSON.parse(localStorage.getItem("coxhoe_home_matches_v23") || "[]"));
var SEASON_AWAY_FIXTURES = buildAwayFixturesFromMaster(INITIAL_MASTER_FIXTURES, JSON.parse(localStorage.getItem("coxhoe_away_fixtures_v23") || "[]"));

window._cachedLiveHomeFixtures = INITIAL_MASTER_FIXTURES.filter(function(f) { return f.type === "HOME"; });
window._cachedLiveAwayFixtures = INITIAL_MASTER_FIXTURES.filter(function(f) { return f.type === "AWAY"; });

// Auto-Sync Sunderland AFC Home & Away Fixtures from ./fixtures.json (populated daily by GitHub Actions)
window.syncLiveSAFCFixtures = async function() {
  var incomingFixtures = [];

  try {
    var res = await fetch("./fixtures.json?t=" + Date.now(), { cache: "no-store" });
    if (res && res.ok) {
      var data = await res.json();
      if (Array.isArray(data)) {
        incomingFixtures = data;
      } else if (data && Array.isArray(data.fixtures)) {
        incomingFixtures = data.fixtures;
      }
    }
  } catch (err) {
    console.warn("Offline or unavailable fixtures.json — using existing appState fixtures:", err);
  }

  var incomingHomeFixtures = incomingFixtures.filter(function(f) {
    if (!f) return false;
    if (typeof f.isHome === "boolean") return f.isHome;
    if (f.homeAway) return String(f.homeAway).toLowerCase() === "home";
    if (f.type) return String(f.type).toUpperCase() === "HOME";
    return true;
  });
  var incomingAwayFixtures = incomingFixtures.filter(function(f) {
    if (!f) return false;
    if (typeof f.isHome === "boolean") return !f.isHome;
    if (f.homeAway) return String(f.homeAway).toLowerCase() === "away";
    if (f.type) return String(f.type).toUpperCase() === "AWAY";
    return false;
  });

  if (incomingHomeFixtures.length > 0) {
    window._cachedLiveHomeFixtures = incomingHomeFixtures;
  }
  if (incomingAwayFixtures.length > 0) {
    window._cachedLiveAwayFixtures = incomingAwayFixtures;
  }

  // Always run deduplication & merge (even offline) so legacy duplicates are merged without losing bookings or EOIs
  appState.homeMatches = deduplicateAndMergeHomeMatches(appState.homeMatches || [], window._cachedLiveHomeFixtures || incomingHomeFixtures, appState.bookings);
  appState.awayFixtures = deduplicateAndMergeAwayFixtures(appState.awayFixtures || [], window._cachedLiveAwayFixtures || incomingAwayFixtures, appState.awayRegistrations);

  // Keep masterFixtures aligned with synced upcoming home & away fixtures for the HUD spotlight
  var upcomingHomeMaster = getUpcomingHomeMatches().map(function(hm) {
    return formatFixtureRecord({
      id: hm.id,
      opponent: hm.opponent,
      type: "HOME",
      competition: hm.competition,
      venue: hm.venue || "Stadium of Light",
      city: "Sunderland",
      country: "UK",
      kickoffIso: hm.kickoffIso || hm.dateTime,
      dateTime: hm.dateTime || hm.kickoffIso,
      dateDisplay: hm.date,
      timeDisplay: hm.time,
      coords: { lat: 54.9146, lon: -1.3882 }
    });
  });
  var upcomingAwayMaster = getUpcomingAwayFixtures().map(function(af) {
    return formatFixtureRecord({
      id: af.id,
      opponent: af.opponent,
      type: "AWAY",
      competition: af.competition,
      venue: af.venue || (af.opponent + " Stadium"),
      city: af.city || "",
      country: af.country || "",
      kickoffIso: af.kickoffIso || af.dateTime,
      dateTime: af.dateTime || af.kickoffIso,
      dateDisplay: af.date,
      timeDisplay: af.time
    });
  });

  appState.masterFixtures = upcomingAwayMaster.concat(upcomingHomeMaster).sort(function(a, b) {
    return (a.timestamp || 0) - (b.timestamp || 0);
  });

  var upcomingHome = getUpcomingHomeMatches();
  if (upcomingHome.length > 0) {
    var validHomeSel = upcomingHome.some(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); });
    if (!validHomeSel) appState.selectedHomeMatchId = upcomingHome[0].id;
  }

  // Trigger automatic 24-hour bus allocation check on upcoming matches
  if (typeof window.checkAuto24HourBusAllocations === "function") {
    await window.checkAuto24HourBusAllocations();
  }

  saveLocalCacheOnly();
  if (appState.currentUser) {
    saveState();
  }
  window.refreshAllViews();
};

// 100-Team Master Pool: 1-92 Top 4 English Leagues (PL, Champ, L1, L2) + 93-100 Top European Clubs
var MASTER_100_TEAMS = [
  // 1-20: Premier League
  "Sunderland", "Arsenal", "Aston Villa", "AFC Bournemouth", "Brentford",
  "Brighton", "Chelsea", "Coventry City", "Crystal Palace", "Everton",
  "Fulham", "Hull City", "Ipswich Town", "Leeds United", "Liverpool",
  "Man City", "Man United", "Newcastle", "Nottm Forest", "Tottenham",
  // 21-44: Championship
  "Burnley", "Middlesbrough", "Sheffield Utd", "West Brom", "Norwich City",
  "Luton Town", "Watford", "Millwall", "Blackburn", "Preston NE",
  "Bristol City", "Swansea City", "Cardiff City", "Stoke City", "Derby County",
  "QPR", "Portsmouth", "Oxford United", "Sheffield Wed", "Plymouth Argyle",
  "Leicester City", "Southampton", "Wolves", "West Ham",
  // 45-68: League One
  "Birmingham City", "Wrexham", "Huddersfield", "Bolton", "Barnsley",
  "Peterborough", "Blackpool", "Charlton", "Reading", "Stockport",
  "Wigan Athletic", "Wycombe", "Lincoln City", "Leyton Orient", "Stevenage",
  "Exeter City", "Rotherham Utd", "Bristol Rovers", "Northampton", "Burton Albion",
  "Mansfield Town", "Crawley Town", "Shrewsbury", "Cambridge Utd",
  // 69-92: League Two
  "Bradford City", "MK Dons", "Doncaster", "Notts County", "Crewe Alex",
  "Carlisle Utd", "Gillingham", "Chesterfield", "Port Vale", "Walsall",
  "Grimsby Town", "Tranmere", "Barrow", "Fleetwood Town", "AFC Wimbledon",
  "Salford City", "Colchester Utd", "Morecambe", "Swindon Town", "Newport County",
  "Harrogate Town", "Accrington", "Bromley", "Cheltenham",
  // 93-100: Top European Leagues (used when card size is 100)
  "Real Madrid", "Barcelona", "Bayern Munich", "AC Milan",
  "Inter Milan", "PSG", "Juventus", "Borussia Dortmund"
];

var DEFAULT_40_TEAMS = MASTER_100_TEAMS.slice(0, 40);

var BASE_PROFANITIES = [
  "fuck", "fucking", "fucked", "fucker", "fucks", "shit", "shite", "shitting", "shitter",
  "bastard", "bastards", "cunt", "cunts", "twat", "twats", "wanker", "wankers",
  "piss", "pissed", "bitch", "prick", "pricks", "cock", "dick", "arse", "arsehole",
  "asshole", "bollocks", "bellend", "knob", "slag", "minger", "tosser", "nonce",
  "spastic", "retard", "radge", "radgie", "divvy", "pillock", "plonker"
];

var AGGRESSIVE_PHRASES = [
  "shut up", "shut your mouth", "shut your face", "piss off", "fuck off", "shove it",
  "ill smash", "ill sort you out", "fight me", "dirty bastard", "daft cunt"
];

function normalizeText(str) {
  if (!str) return "";
  return str.toLowerCase()
    .replace(/[@4]/g, "a").replace(/[!1|]/g, "i").replace(/[0]/g, "o").replace(/[$5]/g, "s").replace(/[3]/g, "e")
    .replace(/[*#_+~-]/g, "").replace(/\s+/g, " ").trim();
}

function detectAbuseOrProfanity(rawText) {
  if (!rawText) return { flagged: false };
  var norm = normalizeText(rawText);
  var noSp = norm.replace(/\s+/g, "");
  var words = norm.split(/\s+/);
  for (var i = 0; i < words.length; i++) {
    if (BASE_PROFANITIES.indexOf(words[i]) !== -1) return { flagged: true, reason: "Prohibited term: '" + words[i] + "'" };
  }
  for (var j = 0; j < BASE_PROFANITIES.length; j++) {
    var t = BASE_PROFANITIES[j];
    if (t.length >= 4 && (norm.indexOf(t) !== -1 || noSp.indexOf(t) !== -1)) return { flagged: true, reason: "Obfuscated term: '" + t + "'" };
  }
  for (var k = 0; k < AGGRESSIVE_PHRASES.length; k++) {
    if (norm.indexOf(AGGRESSIVE_PHRASES[k]) !== -1) return { flagged: true, reason: "Hostile phrase: '" + AGGRESSIVE_PHRASES[k] + "'" };
  }
  return { flagged: false };
}

// --- MASTER STATE CONTAINER ---
var appState = {
  currentUser: null,
  users: JSON.parse(localStorage.getItem("coxhoe_users_v20")) || MASTER_MEMBERS,
  stops: DEFAULT_STOPS,
  homeMatches: SEASON_HOME_MATCHES,
  selectedHomeMatchId: SEASON_HOME_MATCHES[0] ? SEASON_HOME_MATCHES[0].id : "H-402",
  selectedBookingBusId: 1,
  masterFixtures: INITIAL_MASTER_FIXTURES,

  bookings: JSON.parse(localStorage.getItem("coxhoe_bookings_v20")) || [],

  friendsAndFamily: JSON.parse(localStorage.getItem("coxhoe_friends_v20")) || [],

  pendingLinkRequests: JSON.parse(localStorage.getItem("coxhoe_pending_links_v20")) || [],

  childInviteCodes: JSON.parse(localStorage.getItem("coxhoe_child_invite_codes_v20")) || [],

  duesConfig: JSON.parse(localStorage.getItem("coxhoe_dues_config_v20")) || {
    activeSeason: "2026/27",
    dueDate: "2026-08-31",
    adultFee: 10.00,
    juniorFee: 5.00,
    seniorFee: 5.00,
    enforceDuesGate: true
  },

  announcements: JSON.parse(localStorage.getItem("coxhoe_announcements_v20")) || [],

  matchdayChat: JSON.parse(localStorage.getItem("coxhoe_bus_chat_v20")) || [],

  directMessages: JSON.parse(localStorage.getItem("coxhoe_dms_v20")) || [],

  moderation: JSON.parse(localStorage.getItem("coxhoe_moderation_v20")) || {
    strikes: {},
    mutedMembers: [],
    revokedMembers: [],
    incidents: []
  },

  helpdeskTickets: JSON.parse(localStorage.getItem("coxhoe_helpdesk_v20")) || [],

  readTracker: JSON.parse(localStorage.getItem("coxhoe_read_tracker_v20")) || {},

  awayFixtures: SEASON_AWAY_FIXTURES,
  awayRegistrations: JSON.parse(localStorage.getItem("coxhoe_away_regs_v20")) || [],

  masterAuditTrail: JSON.parse(localStorage.getItem("coxhoe_audit_v20")) || [],

  footballCard: JSON.parse(localStorage.getItem("coxhoe_football_card_v20")) || DEFAULT_40_TEAMS.map(function(t, idx) {
    return { id: idx + 1, team: t, price: 2.00, claimedBy: null };
  }),

  activeCardMeta: JSON.parse(localStorage.getItem("coxhoe_card_meta_v20")) || {
    cardId: 1,
    title: "Matchday 40-Team Scratch Card #1",
    status: "active",
    pricePerTeam: 2.00,
    winnerPrize: 40.00,
    branchPrize: 40.00,
    winnerTeam: null,
    winnerMember: null
  },

  clubIdentity: JSON.parse(localStorage.getItem("coxhoe_club_identity_v20")) || {
    clubName: "Coxhoe Branch",
    subTitle: "Supporters Club",
    badgeInitials: "SAFC",
    crestLogoUrl: null
  },

  modules: JSON.parse(localStorage.getItem("coxhoe_modules_v20")) || {
    travel: true,
    awayTickets: true,
    fundraiser: true,
    commsBusChat: false,
    commsPrivateDms: false,
    commsHelpdesk: false,
    duesAndPass: true
  }
};

// Active Multi-Tenant Club Identifier (Defaults to coxhoe-safc, supports ?club= URL param)
window.ACTIVE_CLUB_ID = (function() {
  try {
    var params = new URLSearchParams(window.location.search);
    return params.get("club") || localStorage.getItem("safc_active_club_id") || "coxhoe-safc";
  } catch (e) {
    return "coxhoe-safc";
  }
})();

var _isApplyingCloudState = false;
var _lastCloudSyncTimestamp = 0;
var _cloudPushTimer = null;

var SHARED_STATE_KEYS = [
  "users", "stops", "homeMatches", "bookings", "friendsAndFamily",
  "pendingLinkRequests", "childInviteCodes", "duesConfig", "announcements", "matchdayChat",
  "directMessages", "moderation", "helpdeskTickets", "awayFixtures",
  "awayRegistrations", "masterAuditTrail", "footballCard", "activeCardMeta",
  "clubIdentity", "modules"
];

function saveLocalCacheOnly() {
  localStorage.setItem("coxhoe_users_v20", JSON.stringify(appState.users));
  localStorage.setItem("coxhoe_stops_v23", JSON.stringify(appState.stops));
  localStorage.setItem("coxhoe_home_matches_v23", JSON.stringify(appState.homeMatches));
  localStorage.setItem("coxhoe_bookings_v20", JSON.stringify(appState.bookings));
  localStorage.setItem("coxhoe_friends_v20", JSON.stringify(appState.friendsAndFamily));
  localStorage.setItem("coxhoe_pending_links_v20", JSON.stringify(appState.pendingLinkRequests));
  localStorage.setItem("coxhoe_child_invite_codes_v20", JSON.stringify(appState.childInviteCodes || []));
  localStorage.setItem("coxhoe_dues_config_v20", JSON.stringify(appState.duesConfig));
  localStorage.setItem("coxhoe_announcements_v20", JSON.stringify(appState.announcements));
  localStorage.setItem("coxhoe_bus_chat_v20", JSON.stringify(appState.matchdayChat));
  localStorage.setItem("coxhoe_dms_v20", JSON.stringify(appState.directMessages));
  localStorage.setItem("coxhoe_moderation_v20", JSON.stringify(appState.moderation));
  localStorage.setItem("coxhoe_helpdesk_v20", JSON.stringify(appState.helpdeskTickets));
  localStorage.setItem("coxhoe_read_tracker_v20", JSON.stringify(appState.readTracker));
  localStorage.setItem("coxhoe_away_fixtures_v23", JSON.stringify(appState.awayFixtures));
  localStorage.setItem("coxhoe_away_regs_v20", JSON.stringify(appState.awayRegistrations));
  localStorage.setItem("coxhoe_audit_v20", JSON.stringify(appState.masterAuditTrail));
  localStorage.setItem("coxhoe_football_card_v20", JSON.stringify(appState.footballCard));
  localStorage.setItem("coxhoe_card_meta_v20", JSON.stringify(appState.activeCardMeta));
  localStorage.setItem("coxhoe_club_identity_v20", JSON.stringify(appState.clubIdentity));
  localStorage.setItem("coxhoe_modules_v20", JSON.stringify(appState.modules));
}

// Helper: Push a single member record to the Supabase members table safely
window.syncMemberRecordToSupabase = async function(u) {
  if (!sbClient || !u || !u.memberNo) return;
  if (!u.id) u.id = Date.now();
  var extCfg = getSettingsForMemberNo(u.memberNo);

  try {
    var existingRow = await sbClient
      .from("members")
      .select("id")
      .eq("member_no", u.memberNo)
      .maybeSingle();

    if (existingRow && existingRow.data && existingRow.data.id) {
      u.id = existingRow.data.id;
    }

    await sbClient.from("members").upsert([{
      id: u.id,
      club_id: window.ACTIVE_CLUB_ID,
      member_no: u.memberNo,
      name: u.name,
      first_name: u.firstName || u.name.split(" ")[0] || "",
      last_name: u.lastName || u.name.split(" ").slice(1).join(" ") || "",
      email: u.email || null,
      email_verified: !!u.emailVerified,
      password_hash: null,
      nickname: u.nickname || null,
      dob: u.dob || null,
      phone: u.phone || null,
      emergency_name: u.emergencyName || null,
      emergency_phone: u.emergencyPhone || null,
      role: u.role || (u.memberNo === "ADMIN-01" ? "admin" : "member"),
      category: u.category || "Adult",
      balance: parseFloat(u.balance) || 0,
      registered_days_ago: u.registeredDaysAgo || 0,
      messaging_allowed: u.messagingAllowed !== false,
      membership_status: u.membershipStatus || "active",
      membership_tier: u.membershipTier || "Adult",
      membership_season: u.membershipSeason || "2026/27",
      valid_until: u.validUntil || "2027-07-31",
      security_pin: u.securityPin || extCfg.securityPin || null,
      biometric_cred_id: u.biometricCredId || extCfg.biometricCredId || null,
      photo_url: u.photoUrl || getSavedAvatar(u) || null,
      manifest_display: u.manifestDisplay || extCfg.manifestDisplay || "nickname",
      dm_privacy: u.dmPrivacy || extCfg.dmPrivacy || "all"
    }], { onConflict: "member_no" });
  } catch (e) {
    console.warn("Member row sync warning:", e);
  }
};

function saveState() {
  saveLocalCacheOnly();
  if (_isApplyingCloudState || !sbClient) return;

  if (_cloudPushTimer) clearTimeout(_cloudPushTimer);
  _cloudPushTimer = setTimeout(function() {
    window.pushMasterStateToCloud();
  }, 120);
}

window.pushMasterStateToCloud = async function() {
  if (!sbClient || !appState.currentUser) return false;

  // Ensure any locally saved PIN/Biometrics on this device are copied into appState.users before pushing
  (appState.users || []).forEach(function(u) {
    if (!u || !u.memberNo) return;
    try {
      var rawLocal = JSON.parse(localStorage.getItem("safc_ext_settings_" + u.memberNo) || "{}");
      if (rawLocal.securityPin && !u.securityPin) u.securityPin = rawLocal.securityPin;
      if (rawLocal.biometricCredId && !u.biometricCredId) u.biometricCredId = rawLocal.biometricCredId;
    } catch (e) {}
  });

  // Generate a unique revision stamp that never suffers from clock-skew between phone and computer
  var nowTs = Date.now() + Math.floor(Math.random() * 999);
  _lastCloudSyncTimestamp = nowTs;

  var payload = { _syncTs: nowTs };
  SHARED_STATE_KEYS.forEach(function(k) {
    payload[k] = appState[k];
  });

  try {
    var pushRes = await sbClient.from("club_state").upsert([{
      club_id: window.ACTIVE_CLUB_ID,
      state_data: payload,
      updated_at: new Date().toISOString()
    }], { onConflict: "club_id" });

    if (pushRes && pushRes.error) {
      console.error("Cloud state push rejected:", pushRes.error);
      alert("⚠️ Cloud sync failed (" + pushRes.error.message + "). Please sign out and sign back in with your email and password.");
      return false;
    }

    var cur = getCurrentUserRecord();
    if (cur) await window.syncMemberRecordToSupabase(cur);
    return true;
  } catch (err) {
    console.warn("Cloud state push error:", err);
    return false;
  }
};

// Detect incoming messages/events addressed to the logged-in member and fire recipient-only notifications
function checkIncomingRecipientNotifications(incomingState) {
  if (!incomingState || !appState.currentUser || !appState.currentUser.name) return;
  var loginView = document.getElementById("view-login");
  if (loginView && loginView.classList.contains("active")) return; // Don't fire if logged out

  var me = appState.currentUser.name;
  var myRole = appState.currentUser.role;

  // 1. Incoming Private DM (Recipient Only — just like WhatsApp)
  var oldDmIds = (appState.directMessages || []).map(function(m) { return m.id; });
  (incomingState.directMessages || []).forEach(function(m) {
    if (m.id && oldDmIds.indexOf(m.id) === -1 && m.to === me && m.from !== me) {
      if (typeof window.dispatchClubNotification === "function") {
        window.dispatchClubNotification("comms", "💬 New Message from " + m.from, m.text, "view-comms");
      }
    }
  });

  // 2. Incoming Helpdesk Reply (Recipient or On-Call Admin Only)
  var oldTickets = appState.helpdeskTickets || [];
  (incomingState.helpdeskTickets || []).forEach(function(incT) {
    var prevT = oldTickets.find(function(o) { return o.id === incT.id; });
    var prevMsgIds = prevT && prevT.messages ? prevT.messages.map(function(x) { return x.id; }) : [];
    var isMyTicket = (incT.member && incT.member.indexOf(me) !== -1) || myRole === "admin";
    if (!isMyTicket) return;

    (incT.messages || []).forEach(function(msg) {
      if (msg.id && prevMsgIds.indexOf(msg.id) === -1 && msg.sender !== me) {
        if (typeof window.dispatchClubNotification === "function") {
          window.dispatchClubNotification("comms", "📬 Helpdesk Reply (#" + incT.id + ")", msg.sender + ": " + msg.text, "view-comms");
        }
      }
    });
  });

  // 3. Incoming Branch Announcement
  var oldAnnIds = (appState.announcements || []).map(function(a) { return String(a.id); });
  (incomingState.announcements || []).forEach(function(a) {
    if (a.id && oldAnnIds.indexOf(String(a.id)) === -1) {
      if (typeof window.dispatchClubNotification === "function") {
        window.dispatchClubNotification("travel", (a.isUrgent ? "🚨 URGENT: " : "📢 ") + a.title, a.content || "", "view-hud");
      }
    }
  });

  // 4. Away Ticket Allocation Update for Me
  var oldRegs = appState.awayRegistrations || [];
  (incomingState.awayRegistrations || []).forEach(function(r) {
    var wasAlloc = oldRegs.some(function(or) { return or.fixtureId === r.fixtureId && or.memberName === r.memberName && or.allocated; });
    var involvesMe = (r.memberName === me) || (r.party && r.party.some(function(p) { return p.indexOf(me) !== -1; }));
    if (r.allocated && !wasAlloc && involvesMe) {
      var fix = (incomingState.awayFixtures || appState.awayFixtures || []).find(function(f) { return f.id === r.fixtureId; });
      if (typeof window.dispatchClubNotification === "function") {
        window.dispatchClubNotification("away", "🎟️ Away Ticket Allocated!", "Your ticket application for " + (fix ? fix.opponent : "Away Fixture") + " has been approved!", "view-travel");
      }
    }
  });
}

function getDirectMessageDedupeKey(m) {
  if (!m) return "";
  if (m.id !== undefined && m.id !== null && String(m.id).trim() !== "") {
    return "id:" + String(m.id);
  }
  return "sig:" + [m.from || "", m.to || "", m.timestamp || m.time || "", m.text || ""].join("|");
}

function deduplicateDirectMessages(list) {
  if (!Array.isArray(list)) return [];
  var seen = {};
  var result = [];
  list.forEach(function(m) {
    if (!m || !m.text) return;
    var idKey = (m.id !== undefined && m.id !== null && String(m.id).trim() !== "") ? ("id:" + String(m.id)) : null;
    var sigKey = "sig:" + [m.from || "", m.to || "", m.timestamp || m.time || "", m.text || ""].join("|");
    if ((idKey && seen[idKey]) || seen[sigKey]) return;
    if (idKey) seen[idKey] = true;
    seen[sigKey] = true;
    result.push(m);
  });
  return result;
}
window.deduplicateDirectMessages = deduplicateDirectMessages;

function hasUnseenIncomingDMs(incomingList) {
  if (!Array.isArray(incomingList) || incomingList.length === 0) return false;
  var existingKeys = {};
  (appState.directMessages || []).forEach(function(m) {
    existingKeys[getDirectMessageDedupeKey(m)] = true;
    existingKeys["sig:" + [m.from || "", m.to || "", m.timestamp || m.time || "", m.text || ""].join("|")] = true;
  });
  return incomingList.some(function(m) {
    if (!m) return false;
    var k1 = getDirectMessageDedupeKey(m);
    var k2 = "sig:" + [m.from || "", m.to || "", m.timestamp || m.time || "", m.text || ""].join("|");
    return !existingKeys[k1] && !existingKeys[k2];
  });
}

function applyIncomingCloudState(stateData, forceApply) {
  if (!stateData || typeof stateData !== "object") return;
  if (window._isUploadingClubCrest) return;

  var incomingHasNewDms = hasUnseenIncomingDMs(stateData.directMessages);
  // Strict !== check plus unseen-DM guard so slight phone/PC clock skew never drops incoming DMs
  if (!forceApply && !incomingHasNewDms && stateData._syncTs && stateData._syncTs === _lastCloudSyncTimestamp) return;
  if (!forceApply && !incomingHasNewDms && stateData._syncTs && stateData._syncTs < _lastCloudSyncTimestamp) return;

  _isApplyingCloudState = true;
  if (_lastCloudSyncTimestamp !== 0 && !forceApply) {
    checkIncomingRecipientNotifications(stateData);
  }
  if (stateData._syncTs && stateData._syncTs > _lastCloudSyncTimestamp) {
    _lastCloudSyncTimestamp = stateData._syncTs;
  }

  SHARED_STATE_KEYS.forEach(function(k) {
    if (stateData[k] !== undefined && stateData[k] !== null) {
      if (k === "directMessages") {
        appState.directMessages = deduplicateDirectMessages((appState.directMessages || []).concat(stateData.directMessages || []));
      } else {
        appState[k] = stateData[k];
      }
    }
  });

  // Clean up any legacy duplicate homeMatches & awayFixtures from cloud state and merge latest fixtures.json while preserving all bookings/EOIs
  if (Array.isArray(appState.homeMatches) && typeof deduplicateAndMergeHomeMatches === "function") {
    appState.homeMatches = deduplicateAndMergeHomeMatches(appState.homeMatches, window._cachedLiveHomeFixtures || [], appState.bookings);
    var upcomingCloudHome = getUpcomingHomeMatches();
    if (upcomingCloudHome.length > 0) {
      var hasValidSel = upcomingCloudHome.some(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); });
      if (!hasValidSel) appState.selectedHomeMatchId = upcomingCloudHome[0].id;
    }
  }
  if (Array.isArray(appState.awayFixtures) && typeof deduplicateAndMergeAwayFixtures === "function") {
    appState.awayFixtures = deduplicateAndMergeAwayFixtures(appState.awayFixtures, window._cachedLiveAwayFixtures || [], appState.awayRegistrations);
  }

  // Remove any locally selected football team IDs that were just claimed by another user
  if (Array.isArray(window._selectedFootballTeamIds) && Array.isArray(appState.footballCard)) {
    window._selectedFootballTeamIds = window._selectedFootballTeamIds.filter(function(tid) {
      var sq = appState.footballCard.find(function(s) { return s.id === tid; });
      return sq && !sq.claimedBy;
    });
  }

  saveLocalCacheOnly();
  if (typeof window.applyClubIdentity === "function") window.applyClubIdentity();
  window.refreshAllViews();

  var drawer = document.getElementById("admin-drawer");
  if (drawer && !drawer.classList.contains("hidden") && drawer.style.display !== "none") {
    if (typeof renderAdminActivePane === "function" && typeof activeAdminTool !== "undefined") {
      renderAdminActivePane(activeAdminTool);
    }
  }

  _isApplyingCloudState = false;
}

// Atomic Pre-Flight Fetch: Pulls exact live state + member security columns before login/claims
window.pullLatestCloudStateNow = async function() {
  if (!sbClient || !navigator.onLine) return false;
  try {
    var csRes = await sbClient
      .from("club_state")
      .select("state_data")
      .eq("club_id", window.ACTIVE_CLUB_ID)
      .maybeSingle();

    if (csRes && csRes.data && csRes.data.state_data && Object.keys(csRes.data.state_data).length > 0) {
      applyIncomingCloudState(csRes.data.state_data, true);
    }

    var mRes = await sbClient.from("members").select("*");
    if (mRes && mRes.data && mRes.data.length > 0) {
      mRes.data.forEach(function(row) {
        var u = (appState.users || []).find(function(x) {
          return (x.memberNo && x.memberNo === row.member_no) || (x.name && row.name && x.name.toLowerCase() === row.name.toLowerCase());
        });
        if (u) {
          if (row.security_pin) u.securityPin = row.security_pin;
          if (row.password_hash) u.passwordHash = row.password_hash;
          if (row.biometric_cred_id) u.biometricCredId = row.biometric_cred_id;
          if (row.email) u.email = row.email;
          if (row.role) u.role = row.role;
        }
      });
      saveLocalCacheOnly();
    }
    return true;
  } catch (e) {
    console.warn("Pre-flight cloud fetch warning:", e);
  }
  return false;
};

// --- SUPABASE CLOUD HYDRATION & REALTIME DISPATCHER ---
async function initSupabaseCloudSync() {
  if (!sbClient) return;

  try {
    var csRes = await sbClient
      .from("club_state")
      .select("*")
      .eq("club_id", window.ACTIVE_CLUB_ID)
      .maybeSingle();

    var hasMasterCloudState = csRes && csRes.data && csRes.data.state_data && Object.keys(csRes.data.state_data).length > 0;
    if (hasMasterCloudState) {
      applyIncomingCloudState(csRes.data.state_data, true);
    }

    var mRes = await sbClient.from("members").select("*");
    if (mRes.data && mRes.data.length > 0) {
      var existingUsers = appState.users || [];
      mRes.data.forEach(function(row) {
        var matchIdx = existingUsers.findIndex(function(u) {
          return (u.memberNo && u.memberNo === row.member_no) ||
                 (u.name && row.name && u.name.toLowerCase() === row.name.toLowerCase());
        });

        var prev = matchIdx !== -1 ? existingUsers[matchIdx] : {};
        var mergedUser = {
          id: row.id || prev.id || Date.now(),
          memberNo: row.member_no || prev.memberNo,
          name: row.name || prev.name,
          firstName: row.first_name || prev.firstName || "",
          lastName: row.last_name || prev.lastName || "",
          email: row.email || prev.email || "",
          emailVerified: row.email_verified !== undefined ? row.email_verified : !!prev.emailVerified,
          passwordHash: row.password_hash || prev.passwordHash || "",
          nickname: row.nickname || prev.nickname || "",
          dob: row.dob || prev.dob || null,
          phone: row.phone || prev.phone || "",
          emergencyName: row.emergency_name || prev.emergencyName || "",
          emergencyPhone: row.emergency_phone || prev.emergencyPhone || "",
          role: row.role || prev.role || (row.member_no === "ADMIN-01" ? "admin" : "member"),
          category: row.category || prev.category || "Adult",
          balance: (prev.balance !== undefined && hasMasterCloudState) ? parseFloat(prev.balance) : (parseFloat(row.balance) || 0),
          registeredDaysAgo: row.registered_days_ago || prev.registeredDaysAgo || 0,
          messagingAllowed: row.messaging_allowed !== false,
          membershipStatus: prev.membershipStatus || row.membership_status || "active",
          membershipTier: row.membership_tier || prev.membershipTier || "Adult",
          membershipSeason: row.membership_season || prev.membershipSeason || "2026/27",
          validUntil: row.valid_until || prev.validUntil || "2027-07-31",
          securityPin: row.security_pin || prev.securityPin || "",
          biometricCredId: row.biometric_cred_id || prev.biometricCredId || null,
          photoUrl: row.photo_url || prev.photoUrl || null,
          manifestDisplay: row.manifest_display || prev.manifestDisplay || "nickname",
          dmPrivacy: row.dm_privacy || prev.dmPrivacy || "all",
          safeguardingStatus: prev.safeguardingStatus || row.safeguarding_status || null,
          linkedGuardian: prev.linkedGuardian || row.linked_guardian || null,
          hasAppAccount: true
        };

        if (matchIdx !== -1) existingUsers[matchIdx] = mergedUser;
        else existingUsers.push(mergedUser);
      });
      appState.users = existingUsers;
    }

    if (!hasMasterCloudState) {
      await window.pushMasterStateToCloud();
    } else {
      saveLocalCacheOnly();
      window.refreshAllViews();
    }

    sbClient
      .channel("branch-master-sync-" + window.ACTIVE_CLUB_ID)
      .on("postgres_changes", { event: "*", schema: "public", table: "club_state" }, function(payload) {
        if (payload.new && payload.new.club_id === window.ACTIVE_CLUB_ID && payload.new.state_data) {
          applyIncomingCloudState(payload.new.state_data, false);
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "bus_bookings" }, function(payload) {
        if (payload.eventType === "UPDATE" && payload.new) {
          var idx = appState.bookings.findIndex(function(b) { return b.id === payload.new.id; });
          if (idx !== -1) {
            appState.bookings[idx].boarded = payload.new.boarded;
            saveLocalCacheOnly();
            window.refreshAllViews();
          }
        }
      })
      .subscribe();

    setInterval(async function() {
      if (document.hidden || !navigator.onLine) return;
      try {
        var pollRes = await sbClient
          .from("club_state")
          .select("state_data")
          .eq("club_id", window.ACTIVE_CLUB_ID)
          .maybeSingle();
        if (pollRes && pollRes.data && pollRes.data.state_data) {
          applyIncomingCloudState(pollRes.data.state_data, false);
        }
      } catch (e) {}
    }, 3000);

    window.addEventListener("focus", function() {
      window.pullLatestCloudStateNow();
    });
  } catch (syncErr) {
    console.warn("Supabase Realtime initial connection fallback:", syncErr);
  }
}

// --- USER & AUTH UTILITIES ---
function getCurrentUserRecord() {
  if (!appState.currentUser) return null;
  var curName = (typeof appState.currentUser === "string") ? appState.currentUser : (appState.currentUser ? appState.currentUser.name : "Gary Miller");
  var curNo = (appState.currentUser && appState.currentUser.memberNo) ? appState.currentUser.memberNo : null;

  var found = appState.users.find(function(u) {
    if (curNo && u.memberNo && u.memberNo.toLowerCase() === curNo.toLowerCase()) return true;
    return u.name && u.name.toLowerCase() === curName.toLowerCase();
  });

  if (!found) {
    found = {
      id: Date.now(),
      name: curName,
      memberNo: curNo || "COX-084",
      category: (appState.currentUser && appState.currentUser.category) ? appState.currentUser.category : "Adult",
      hasAppAccount: true,
      balance: 35.00,
      registeredDaysAgo: 1,
      messagingAllowed: true,
      membershipStatus: "active",
      membershipTier: "Adult",
      membershipSeason: "2026/27",
      validUntil: "2027-07-31"
    };
    appState.users.push(found);
  }
  return found;
}

var DEFAULT_AVATAR_SVG = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='72' height='72' viewBox='0 0 24 24' fill='%2394a3b8'><path d='M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z'/></svg>";

// Check if a member is Under 18 (auto-unlocks on 18th birthday if DOB is recorded)
function isMemberUnder18(user) {
  if (!user) return false;
  if (user.dob) {
    var birthDate = new Date(user.dob);
    if (!isNaN(birthDate.getTime())) {
      var today = new Date();
      var age = today.getFullYear() - birthDate.getFullYear();
      var m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (age >= 18 && user.category === "Child") {
        user.category = "Adult";
        user.membershipTier = "Adult";
        saveState();
      }
      return age < 18;
    }
  }
  return user.category === "Child" || user.membershipTier === "Junior";
}

// Persistent Avatar Map (survives page refreshes & cloud sync)
function getSavedAvatar(user) {
  if (!user) return null;
  try {
    var map = JSON.parse(localStorage.getItem("coxhoe_avatars_v20") || "{}");
    return map[user.memberNo] || map[user.name] || user.photoUrl || null;
  } catch (e) {
    return user.photoUrl || null;
  }
}

function setSavedAvatar(user, dataUrl) {
  if (!user) return;
  user.photoUrl = dataUrl || null;
  try {
    var map = JSON.parse(localStorage.getItem("coxhoe_avatars_v20") || "{}");
    if (dataUrl) {
      if (user.memberNo) map[user.memberNo] = dataUrl;
      map[user.name] = dataUrl;
    } else {
      if (user.memberNo) delete map[user.memberNo];
      delete map[user.name];
    }
    localStorage.setItem("coxhoe_avatars_v20", JSON.stringify(map));
  } catch (e) {
    console.warn("Avatar storage error:", e);
  }
  saveState();
}

window.updateBalanceDisplay = function() {
  var user = getCurrentUserRecord();
  var isU18 = isMemberUnder18(user);
  if (isU18) user.balance = 0.00;

  var hudBal = document.getElementById("hud-wallet-balance");
  if (hudBal && user) {
    hudBal.textContent = "£" + (user.balance || 0).toFixed(2);
  }

  var hudActionRow = document.getElementById("hud-identity-action-row");
  var profileWalletCard = document.getElementById("profile-wallet-card");

  if (hudActionRow) hudActionRow.style.display = isU18 ? "none" : "flex";
  if (profileWalletCard) profileWalletCard.style.display = isU18 ? "none" : "block";
};

window.handleWalletTopUp = async function() {
  var user = getCurrentUserRecord();
  if (isMemberUnder18(user)) {
    alert("🛡️ Under-18 Accounts do not hold a wallet balance. All bookings and payments are managed by your linked adult guardian until your 18th birthday.");
    return;
  }

  var rawAmt = prompt(
    "💳 Top Up Branch Wallet (" + user.name + ")\n\n" +
    "Current Balance: £" + Number(user.balance || 0).toFixed(2) + "\n" +
    "Enter deposit amount (£5.00 – £200.00):",
    "20.00"
  );
  if (rawAmt === null) return;

  var amount = parseFloat(String(rawAmt).replace(/[^0-9.]/g, ""));
  if (isNaN(amount) || amount < 5 || amount > 200) {
    alert("Please enter a valid top-up amount between £5.00 and £200.00.");
    return;
  }

  if (!confirm("Confirm £" + amount.toFixed(2) + " debit card top-up to your Coxhoe Branch wallet?")) {
    return;
  }

  user.balance = (parseFloat(user.balance) || 0) + amount;
  logForensicTransaction(user.name, "Member", user.name, "TOPUP", "Debit Card Wallet Top-Up (+£" + amount.toFixed(2) + ")", 0, amount, 0);
  await window.pushMasterStateToCloud();
  window.refreshAllViews();
  alert("✓ £" + amount.toFixed(2) + " added to your branch wallet! New balance: £" + user.balance.toFixed(2));
};

window.payMyAnnualSubs = async function() {
  var user = getCurrentUserRecord();
  if (!user) return;

  if (user.membershipStatus === "active") {
    alert("✓ Your " + (appState.duesConfig.activeSeason || "2026/27") + " branch membership subs are already active!");
    return;
  }

  if (isMemberUnder18(user)) {
    alert("🛡️ Under-18 Junior Subs (£" + Number(appState.duesConfig.juniorFee || 5).toFixed(2) + ") must be settled by your linked adult guardian or the Branch Treasurer.");
    return;
  }

  var season = (appState.duesConfig && appState.duesConfig.activeSeason) ? appState.duesConfig.activeSeason : "2026/27";
  var tier = user.membershipTier || "Adult";
  var fee = Number(appState.duesConfig ? appState.duesConfig.adultFee : 10.00);
  if (tier === "Senior") fee = Number(appState.duesConfig ? appState.duesConfig.seniorFee : 5.00);

  if ((user.balance || 0) < fee) {
    if (confirm("Your wallet balance is £" + Number(user.balance || 0).toFixed(2) + ", and " + season + " " + tier + " Subs are £" + fee.toFixed(2) + ".\n\nWould you like to top up your wallet first?")) {
      await window.handleWalletTopUp();
    }
    return;
  }

  if (!window.verifyWalletSpendAuthorization(fee, season + " Annual Branch Membership Subs (" + tier + ")")) {
    return;
  }

  user.balance = (parseFloat(user.balance) || 0) - fee;
  user.membershipStatus = "active";
  user.membershipSeason = season;
  user.validUntil = "2027-07-31";

  logForensicTransaction(
    user.name,
    "Member",
    "Branch",
    "SUBS_DUES",
    "Annual Membership Subs " + season + " (" + tier + ")",
    fee,
    0,
    fee
  );

  await window.pushMasterStateToCloud();
  window.refreshAllViews();
  alert("🎉 Thank you, " + user.name + "! Your " + season + " branch membership is now ACTIVE.");
};

function logForensicTransaction(actor, role, target, category, desc, debit, credit, branchImpact) {
  var user = appState.users.find(function(u) { return u.name === (debit > 0 ? actor : target); });
  var balanceAfter = user ? user.balance : 0;
  var txn = {
    txnId: "TXN-" + Math.floor(100000 + Math.random() * 900000),
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 19),
    actor: actor, role: role, target: target, category: category, desc: desc,
    debit: debit, credit: credit, branchImpact: branchImpact, balanceAfter: balanceAfter
  };

  appState.masterAuditTrail.unshift(txn);
  saveState();
  window.updateBalanceDisplay();
  if (typeof renderWalletStatement === "function") renderWalletStatement();

  if (user && typeof window.syncMemberRecordToSupabase === "function") {
    window.syncMemberRecordToSupabase(user);
  }

  if (sbClient) {
    sbClient.from("audit_ledger").insert([{
      txn_id: txn.txnId,
      timestamp: txn.timestamp,
      actor: txn.actor,
      role: txn.role,
      target: txn.target,
      category: txn.category,
      description: txn.desc,
      debit: txn.debit,
      credit: txn.credit,
      branch_impact: txn.branchImpact,
      balance_after: txn.balanceAfter
    }]).then(function() {});
  }
}

function checkChildCompliance(user) {
  if (user.category !== "Child") return { compliant: true };
  var hasParent = appState.friendsAndFamily.some(function(f) {
    return (f.owner === user.name && f.relation === "Parent" && f.status === "approved") ||
           (f.targetName === user.name && (f.relation === "Daughter" || f.relation === "Son" || f.relation === "Child") && f.status === "approved");
  });
  if (hasParent) return { compliant: true, linkedParent: true };
  var daysRemaining = 7 - (user.registeredDaysAgo || 0);
  if (daysRemaining <= 0) return { compliant: false, deactivated: true, daysPast: Math.abs(daysRemaining) };
  return { compliant: true, pendingWarning: true, daysRemaining: daysRemaining };
}

var NON_MEMBER_BUS_SURCHARGE = 5.00;

function isUserActivePaidMember(user) {
  if (!user) return false;
  return String(user.membershipStatus || "").toLowerCase() === "active";
}

function getSeatNonMemberSurcharge(passenger, leadUser, isFreeBus) {
  if (isFreeBus) return 0.00;
  if (!isUserActivePaidMember(leadUser)) return NON_MEMBER_BUS_SURCHARGE;
  if (passenger && !passenger.isGuest && passenger.name && Array.isArray(appState.users)) {
    var rec = appState.users.find(function(u) {
      return u && u.name && u.name.toLowerCase() === String(passenger.name).toLowerCase();
    });
    if (rec && !isUserActivePaidMember(rec)) return NON_MEMBER_BUS_SURCHARGE;
  }
  return 0.00;
}

window.isUserActivePaidMember = isUserActivePaidMember;
window.NON_MEMBER_BUS_SURCHARGE = NON_MEMBER_BUS_SURCHARGE;

function verifyMembershipAccess(actionName) {
  if (appState.duesConfig && appState.duesConfig.enforceDuesGate === false) return true;
  var user = getCurrentUserRecord();
  if (!isUserActivePaidMember(user)) {
    var season = (appState.duesConfig && appState.duesConfig.activeSeason) ? appState.duesConfig.activeSeason : "2026/27";
    alert("⛔ ACCESS RESTRICTED: Active Paid Membership Required\n\nYour " + season + " annual membership must be Paid / Active before you can " + actionName + ".\n\nPlease check or renew your membership in Profile.");
    return false;
  }
  return true;
}

// --- COMMS DUAL-BADGE & APP ICON BADGE ENGINE ---
function computeUserBadges(userName, role) {
  if (!appState.readTracker[userName]) {
    appState.readTracker[userName] = { busChatCount: 0, readMsgIds: [], readNoteIds: [], readDmIds: [] };
  }
  var tracker = appState.readTracker[userName];
  if (!tracker.readMsgIds) tracker.readMsgIds = [];
  if (!tracker.readNoteIds) tracker.readNoteIds = [];
  if (!tracker.readDmIds) tracker.readDmIds = [];

  var unreadChat = 0;
  if (appState.modules && appState.modules.commsBusChat) {
    var totalChat = (appState.matchdayChat || []).length;
    if (totalChat > tracker.busChatCount) {
      unreadChat = (totalChat - tracker.busChatCount);
    }
  }

  var unreadDms = 0;
  (appState.directMessages || []).forEach(function(dm) {
    if (dm.to === userName && dm.from !== userName && tracker.readDmIds.indexOf(dm.id) === -1) {
      unreadDms++;
    }
  });

  var unreadNews = 0;
  (appState.announcements || []).forEach(function(item) {
    if (!item || item.archived) return;
    var readList = Array.isArray(item.readBy) ? item.readBy : [];
    if (readList.indexOf(userName) === -1) {
      unreadNews++;
    }
  });

  var unreadDesk = 0;
  if (appState.modules && appState.modules.commsHelpdesk && appState.helpdeskTickets) {
    appState.helpdeskTickets.forEach(function(t) {
      (t.messages || []).forEach(function(m) {
        if (m.sender !== userName && m.sender.indexOf(userName) === -1) {
          var isForMe = (role === "admin") ? true : (t.member && t.member.indexOf(userName) !== -1);
          if (isForMe && tracker.readMsgIds.indexOf(m.id) === -1) {
            unreadDesk++;
          }
        }
      });
    });
  }

  var goldCount = 0;
  if (role === "admin" && appState.modules && appState.modules.commsHelpdesk && appState.helpdeskTickets) {
    appState.helpdeskTickets.forEach(function(t) {
      (t.internalNotes || []).forEach(function(note) {
        if (note.author !== userName && tracker.readNoteIds.indexOf(note.id) === -1) {
          goldCount++;
        }
      });
    });
  }

  var redCount = unreadChat + unreadDms + unreadDesk;
  return {
    red: redCount,
    gold: goldCount,
    unreadNews: unreadNews,
    unreadChat: unreadChat,
    unreadDms: unreadDms,
    unreadDesk: unreadDesk
  };
}

function updateCommsBadge() {
  var user = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  var role = appState.currentUser ? appState.currentUser.role : "member";
  var badges = computeUserBadges(user, role);

  // 1. Header Comms Unread Dot + Legacy Bottom Bar Bubbles
  var headerCommsDot = document.getElementById("header-comms-dot");
  var totalCommsAlerts = badges.red + badges.gold + badges.unreadNews;
  if (headerCommsDot) {
    headerCommsDot.style.display = totalCommsAlerts > 0 ? "block" : "none";
  }

  var badgeRed = document.getElementById("nav-comms-badge-red");
  var badgeGold = document.getElementById("nav-comms-badge-gold");

  if (badgeRed) {
    badgeRed.textContent = badges.red;
    badgeRed.style.display = badges.red > 0 ? "inline-block" : "none";
  }
  if (badgeGold) {
    badgeGold.textContent = badges.gold;
    badgeGold.style.display = badges.gold > 0 ? "inline-block" : "none";
  }

  // 2. Comms Hub Top Segmented Badges (Announcements / Messages / Helpdesk)
  var subNewsBadge = document.getElementById("sub-news-badge");
  if (subNewsBadge) {
    subNewsBadge.textContent = badges.unreadNews;
    subNewsBadge.style.display = badges.unreadNews > 0 ? "inline-flex" : "none";
  }

  var subMessagesBadge = document.getElementById("sub-messages-badge");
  var unreadMessages = badges.unreadChat + badges.unreadDms;
  if (subMessagesBadge) {
    subMessagesBadge.textContent = unreadMessages;
    subMessagesBadge.style.display = unreadMessages > 0 ? "inline-flex" : "none";
  }

  // 3. Nested Message Sub-Tabs: Bus Chat & Private DMs
  var subBusBadge = document.getElementById("sub-bus-badge");
  if (subBusBadge) {
    subBusBadge.textContent = badges.unreadChat;
    subBusBadge.style.display = (badges.unreadChat > 0 && appState.modules && appState.modules.commsBusChat) ? "inline-flex" : "none";
  }

  var subDmBadge = document.getElementById("sub-dm-badge");
  if (subDmBadge) {
    subDmBadge.textContent = badges.unreadDms;
    subDmBadge.style.display = badges.unreadDms > 0 ? "inline-flex" : "none";
  }

  // 4. Helpdesk Badge
  var subHelpdeskBadge = document.getElementById("sub-helpdesk-badge");
  if (subHelpdeskBadge) {
    if (badges.gold > 0 && badges.unreadDesk > 0) {
      subHelpdeskBadge.textContent = badges.unreadDesk + "·" + badges.gold;
      subHelpdeskBadge.style.display = "inline-flex";
    } else if (badges.gold > 0) {
      subHelpdeskBadge.textContent = String(badges.gold);
      subHelpdeskBadge.style.display = "inline-flex";
    } else if (badges.unreadDesk > 0) {
      subHelpdeskBadge.textContent = String(badges.unreadDesk);
      subHelpdeskBadge.style.display = "inline-flex";
    } else {
      subHelpdeskBadge.style.display = "none";
    }
  }

  // 5. Phone Home Screen PWA App Icon Badge (W3C Badging API)
  var totalAppUnread = badges.red + badges.gold + badges.unreadNews;
  if ("setAppBadge" in navigator && "clearAppBadge" in navigator) {
    try {
      if (totalAppUnread > 0) {
        navigator.setAppBadge(totalAppUnread).catch(function() {});
      } else {
        navigator.clearAppBadge().catch(function() {});
      }
    } catch (e) {}
  }

  updateAdminDrawerBadge();
}

function updateAdminDrawerBadge() {
  var adminReqs = (appState.pendingLinkRequests || []).filter(function(r) { return r.status === "pending" || r.status === "pending_admin"; });
  var curName = appState.currentUser ? appState.currentUser.name : "";
  var pendingVotes = (appState.moderation && appState.moderation.incidents || []).filter(function(inc) {
    return inc.status === "active_ban" && (!inc.votes || !inc.votes[curName]);
  });
  var totalAdminTasks = adminReqs.length + pendingVotes.length;
  var showBadge = (totalAdminTasks > 0 && appState.currentUser && appState.currentUser.role === "admin");
  var badge = document.getElementById("admin-panel-badge");
  if (badge) {
    badge.textContent = totalAdminTasks;
    badge.style.display = showBadge ? "inline-block" : "none";
  }
  var navAdminBadge = document.getElementById("nav-admin-badge");
  if (navAdminBadge) {
    navAdminBadge.textContent = totalAdminTasks;
    navAdminBadge.style.display = showBadge ? "inline-block" : "none";
  }
}

window.setLoginInputsDisabled = function(disabled) {
  var ids = [
    "login-username",
    "login-password-input",
    "quick-unlock-pin-input",
    "reg-first-name",
    "reg-last-name",
    "reg-email",
    "reg-password",
    "reg-password-confirm",
    "reg-verify-code-input"
  ];
  ids.forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.disabled = !!disabled;
  });
};

// --- AUTH, REGISTRATION & QUICK-UNLOCK ENGINE ---
function getSettingsForMemberNo(memberNo) {
  var saved = {};
  try {
    saved = JSON.parse(localStorage.getItem("safc_ext_settings_" + (memberNo || "DEFAULT")) || "{}");
  } catch (e) {}

  // Merge cloud-synced security & privacy fields from the member record
  var userRec = (appState && appState.users || []).find(function(u) {
    return u.memberNo && memberNo && u.memberNo.toLowerCase() === memberNo.toLowerCase();
  });
  if (userRec) {
    if (userRec.securityPin) saved.securityPin = userRec.securityPin;
    if (userRec.biometricCredId) saved.biometricCredId = userRec.biometricCredId;
    if (userRec.manifestDisplay) saved.manifestDisplay = userRec.manifestDisplay;
    if (userRec.dmPrivacy) saved.dmPrivacy = userRec.dmPrivacy;
  }
  return saved;
}

// WebAuthn Binary Helpers for Real Hardware Fingerprint / Face ID
function bufferToBase64Url(buffer) {
  var bytes = new Uint8Array(buffer);
  var binary = "";
  for (var i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToUint8Array(base64Url) {
  var padding = "=".repeat((4 - (base64Url.length % 4)) % 4);
  var base64 = (base64Url + padding).replace(/-/g, "+").replace(/_/g, "/");
  var raw = atob(base64);
  var output = new Uint8Array(raw.length);
  for (var i = 0; i < raw.length; i++) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

window.switchAuthMode = function(mode) {
  var signInPane = document.getElementById("auth-pane-signin");
  var regPane = document.getElementById("auth-pane-register");
  var btnSign = document.getElementById("tab-auth-signin");
  var btnReg = document.getElementById("tab-auth-register");

  if (mode === "register") {
    if (signInPane) signInPane.style.display = "none";
    if (regPane) regPane.style.display = "block";
    if (btnSign) { btnSign.className = "btn btn-outline btn-sm"; btnSign.style.border = "none"; }
    if (btnReg) { btnReg.className = "btn btn-red btn-sm"; }
  } else {
    if (signInPane) signInPane.style.display = "block";
    if (regPane) regPane.style.display = "none";
    if (btnSign) { btnSign.className = "btn btn-red btn-sm"; }
    if (btnReg) { btnReg.className = "btn btn-outline btn-sm"; btnReg.style.border = "none"; }
  }
};

function isUserVerifiedAdmin(user) {
  if (!user) return false;
  return user.role === "admin" || user.memberNo === "ADMIN-01";
}

window.renderLoginScreenState = function() {
  var quickCard = document.getElementById("login-quick-unlock-card");
  var demoCard = document.getElementById("login-demo-switcher-card");

  var savedSession = null;
  try {
    savedSession = JSON.parse(localStorage.getItem("safc_last_member_session") || "null");
  } catch (e) {}

  var isAdminDevice = false;
  try {
    isAdminDevice = (sessionStorage.getItem("safc_admin_authorized_device") === "1");
  } catch (e) {}

  var matched = null;
  if (savedSession && savedSession.name) {
    matched = (appState.users || []).find(function(u) {
      return (savedSession.memberNo && u.memberNo === savedSession.memberNo) ||
             (u.name && u.name.toLowerCase() === savedSession.name.toLowerCase());
    });
    if (matched && isUserVerifiedAdmin(matched)) {
      isAdminDevice = true;
    }
  }

  if (demoCard) {
    demoCard.style.display = isAdminDevice ? "block" : "none";
  }

  if (!quickCard) return;
  if (!matched) {
    quickCard.style.display = "none";
    return;
  }

  var extCfg = getSettingsForMemberNo(matched.memberNo);
  var activePin = matched.securityPin || extCfg.securityPin || "";
  var hasPin = activePin.length === 4;
  var hasBio = !!(extCfg.biometricUnlock && (matched.biometricCredId || extCfg.biometricCredId));

  quickCard.style.display = "block";

  var avatarEl = document.getElementById("quick-unlock-avatar");
  var nameEl = document.getElementById("quick-unlock-name");
  var metaEl = document.getElementById("quick-unlock-meta");
  var pinBox = document.getElementById("quick-unlock-pin-box");
  var bioBtn = document.getElementById("btn-biometric-quick-unlock");

  if (avatarEl) avatarEl.src = getSavedAvatar(matched) || DEFAULT_AVATAR_SVG;
  if (nameEl) nameEl.textContent = matched.name;
  if (metaEl) {
    var roleTag = isUserVerifiedAdmin(matched) ? "Committee Admin" : (isMemberUnder18(matched) ? "Junior (U18)" : (matched.category || "Adult"));
    metaEl.textContent = "Member #" + (matched.memberNo || "COX-084") + " • " + roleTag;
  }

  if (pinBox) {
    pinBox.innerHTML = hasPin
      ? "<label class='form-label'>Enter 4-Digit Security PIN</label>" +
        "<div style='display:flex; gap:8px;'>" +
          "<input type='password' id='quick-unlock-pin-input' class='form-input' maxlength='4' inputmode='numeric' pattern='[0-9]*' placeholder='••••' style='flex:1; text-align:center; letter-spacing:6px; font-size:16px; font-weight:800;' />" +
          "<button type='button' class='btn btn-red' style='width:auto; min-width:110px;' onclick='window.handlePinQuickUnlock()'>🔓 Unlock</button>" +
        "</div>"
      : "<button type='button' class='btn btn-red' onclick='window.handlePinQuickUnlock()'>⚡ Continue as " + matched.name.split(" ")[0] + " ➔</button>";
  }

  if (bioBtn) {
    bioBtn.style.display = hasBio ? "flex" : "none";
  }
};

window.handlePinQuickUnlock = async function() {
  await window.pullLatestCloudStateNow();
  var savedSession = null;
  try {
    savedSession = JSON.parse(localStorage.getItem("safc_last_member_session") || "null");
  } catch (e) {}
  if (!savedSession) return;

  var matched = (appState.users || []).find(function(u) {
    return (savedSession.memberNo && u.memberNo === savedSession.memberNo) ||
           (u.name && u.name.toLowerCase() === savedSession.name.toLowerCase());
  });
  if (!matched) return;

  var resolvedRole = isUserVerifiedAdmin(matched) ? "admin" : "member";
  var extCfg = getSettingsForMemberNo(matched.memberNo);
  var activePin = matched.securityPin || extCfg.securityPin || "";

  if (activePin && activePin.length === 4) {
    var pinInput = document.getElementById("quick-unlock-pin-input");
    var entered = pinInput ? pinInput.value.trim() : "";
    if (entered !== activePin) {
      alert("❌ Incorrect 4-digit PIN.");
      if (pinInput) pinInput.value = "";
      return;
    }
    if (pinInput) pinInput.value = "";
  }

  window.setUserSession(matched.name, resolvedRole, matched.memberNo);
};

window.handleBiometricQuickUnlock = async function() {
  var savedSession = null;
  try {
    savedSession = JSON.parse(localStorage.getItem("safc_last_member_session") || "null");
  } catch (e) {}
  if (!savedSession) return;

  var matched = (appState.users || []).find(function(u) {
    return (savedSession.memberNo && u.memberNo === savedSession.memberNo) ||
           (u.name && u.name.toLowerCase() === savedSession.name.toLowerCase());
  });
  if (!matched) return;

  var extCfg = getSettingsForMemberNo(matched.memberNo);
  var credId = matched.biometricCredId || extCfg.biometricCredId;

  if (!window.PublicKeyCredential || !navigator.credentials || !credId) {
    alert("⚠️ Biometric passkey not enrolled on this device yet. Please sign in with your PIN and enable Biometrics in ⚙️ App Settings.");
    return;
  }

  try {
    var challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);

    var assertion = await navigator.credentials.get({
      publicKey: {
        challenge: challenge,
        allowCredentials: [{
          type: "public-key",
          id: base64UrlToUint8Array(credId)
        }],
        userVerification: "required",
        timeout: 60000
      }
    });

    if (assertion) {
      var resolvedRole = isUserVerifiedAdmin(matched) ? "admin" : "member";
      window.setUserSession(matched.name, resolvedRole, matched.memberNo);
      if (typeof window.showInAppNotificationToast === "function") {
        window.showInAppNotificationToast("🧬 Biometric Verified", "Authenticated as " + matched.name, "view-hud");
      }
    }
  } catch (err) {
    console.warn("Biometric verification cancelled or failed:", err);
    alert("🧬 Biometric scan was cancelled or not recognised. Please use your 4-digit PIN.");
  }
};

window.clearSavedDeviceUser = function() {
  localStorage.removeItem("safc_last_member_session");
  sessionStorage.removeItem("safc_admin_authorized_device");
  window.renderLoginScreenState();
};

window.setUserSession = function(name, role, memberNo) {
  var matched = appState.users.find(function(u) {
    if (memberNo && u.memberNo && u.memberNo.toLowerCase() === memberNo.toLowerCase()) return true;
    return u.name && u.name.toLowerCase() === name.toLowerCase();
  });

  var resolvedName = matched ? matched.name : name;
  var resolvedNo = matched ? matched.memberNo : (memberNo || "COX-084");
  var category = matched ? matched.category : "Adult";
  var actualRole = isUserVerifiedAdmin(matched) ? "admin" : (role === "admin" ? "admin" : "member");

  if (actualRole === "admin") {
    try { sessionStorage.setItem("safc_admin_authorized_device", "1"); } catch (e) {}
  }

  appState.currentUser = {
    name: resolvedName,
    role: actualRole,
    memberNo: resolvedNo,
    category: category
  };

  try {
    localStorage.setItem("safc_last_member_session", JSON.stringify(appState.currentUser));
  } catch (e) {}

  var userRecord = getCurrentUserRecord();
  var compliance = checkChildCompliance(userRecord);
  var deactBanner = document.getElementById("child-deactivated-guard");
  if (deactBanner) {
    if (!compliance.compliant && compliance.deactivated) {
      deactBanner.style.display = "block";
      var deactMsg = document.getElementById("deact-msg");
      if (deactMsg) {
        deactMsg.textContent = "Account Locked: " + resolvedName + " requires a verified parent linkage. Link a parent via Friends & Family to activate.";
      }
    } else {
      deactBanner.style.display = "none";
    }
  }

  var views = document.querySelectorAll(".tab-view");
  views.forEach(function(v) { v.classList.remove("active"); });
  var hudView = document.getElementById("view-hud");
  if (hudView) hudView.classList.add("active");

  var navItems = document.querySelectorAll(".nav-item");
  navItems.forEach(function(item) { item.classList.remove("active"); });
  var navHome = document.getElementById("nav-home");
  if (navHome) navHome.classList.add("active");

  var headerActions = document.getElementById("header-actions");
  if (headerActions) headerActions.style.display = "flex";
  if (typeof window.syncHeaderProfileButton === "function") {
    window.syncHeaderProfileButton(userRecord);
  }

  document.getElementById("bottom-bar").style.display = "flex";
  if (typeof window.setLoginInputsDisabled === "function") {
    window.setLoginInputsDisabled(true);
  }

  var navAdmin = document.getElementById("nav-admin");
  if (navAdmin) {
    navAdmin.style.display = (actualRole === "admin") ? "flex" : "none";
  }

  var adminBar = document.getElementById("admin-bar");
  var isAdminTestingMember = false;
  try {
    isAdminTestingMember = (sessionStorage.getItem("safc_admin_authorized_device") === "1" && actualRole !== "admin");
  } catch (e) {}

  if (adminBar) {
    if (isAdminTestingMember) {
      adminBar.style.display = "flex";
      adminBar.style.background = "#1e1b4b";
      adminBar.innerHTML =
        "<span>🧪 Previewing: <strong>" + resolvedName + "</strong></span>" +
        "<button class='admin-btn-pill' onclick=\"window.quickLogin('Graham (Secretary)', 'admin', 'ADMIN-01')\">🛡️ Return to Admin</button>";
    } else {
      adminBar.style.display = "none";
      adminBar.innerHTML = "";
    }
  }

  if (typeof window.syncSettingsDrawerUI === "function") window.syncSettingsDrawerUI();
  window.applyAppModules();
  window.applyClubIdentity();
  window.refreshAllViews();
  window.registerDeviceForBackgroundPush();
};

window.handleLogin = async function() {
  var input = document.getElementById("login-username");
  var passInput = document.getElementById("login-password-input");
  var submitBtn = document.getElementById("btn-signin-submit");
  var val = (input && input.value.trim()) ? input.value.trim() : "";
  var enteredPass = passInput ? passInput.value : "";

  if (!val) {
    alert("Please enter your Email Address, Full Name, or Branch Membership Number (e.g. Gary Miller or COX-084).");
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Verifying Credentials...";
  }

  var supabaseAuthVerified = false;
if (sbClient && sbClient.auth && val.indexOf("@") !== -1 && enteredPass) {
  var authRes = await sbClient.auth.signInWithPassword({
    email: val.toLowerCase(),
    password: enteredPass
  });
  if (authRes.error) {
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Sign In to Portal ➔"; }
    alert("❌ Sign-in failed: " + authRes.error.message);
    return;
  }
  supabaseAuthVerified = true;
}

  await window.pullLatestCloudStateNow();

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = "Sign In to Portal ➔";
  }

  var q = val.toLowerCase();
  var matched = (appState.users || []).find(function(u) {
    return (u.name && u.name.toLowerCase() === q) ||
           (u.memberNo && u.memberNo.toLowerCase() === q) ||
           (u.email && u.email.toLowerCase() === q);
  });

  if (!matched) {
    if (confirm("No existing member record found for '" + val + "'.\n\nWould you like to switch to the Join Branch registration form?")) {
      window.switchAuthMode("register");
      var parts = val.split(" ");
      var fEl = document.getElementById("reg-first-name");
      var lEl = document.getElementById("reg-last-name");
      var eEl = document.getElementById("reg-email");
      if (val.indexOf("@") !== -1 && eEl) {
        eEl.value = val;
      } else {
        if (fEl) fEl.value = parts[0] || "";
        if (lEl) lEl.value = parts.slice(1).join(" ") || "";
      }
    }
    return;
  }

  var extCfg = getSettingsForMemberNo(matched.memberNo);
  var storedPass = matched.passwordHash || "";
  var storedPin = matched.securityPin || extCfg.securityPin || "";

  // 1. If account has a Password configured, require Password (or cloud PIN fallback)
  if (supabaseAuthVerified) {
    // Already verified securely by Supabase Auth
  } else if (storedPass) {
    if (!enteredPass) {
      enteredPass = prompt("🔐 Enter the account password for " + matched.name + ":") || "";
    }
    if (enteredPass !== storedPass && (!storedPin || enteredPass !== storedPin)) {
      alert("❌ Incorrect password.");
      return;
    }
  } else if (storedPin && storedPin.length === 4) {
    // 2. Legacy pre-seeded account with a 4-digit PIN set
    if (!enteredPass) {
      enteredPass = prompt("🔐 Enter the 4-digit PIN (or new password) for " + matched.name + ":") || "";
    }
    if (enteredPass.trim() !== storedPin) {
      alert("❌ Incorrect PIN/Password.");
      return;
    }
  } else if (enteredPass && enteredPass.length >= 4) {
    // 3. First time signing in with a password on a pre-seeded demo account -> save it to cloud
    await window.syncMemberRecordToSupabase(matched);
    await window.pushMasterStateToCloud();
  }

  if (passInput) passInput.value = "";
  var role = isUserVerifiedAdmin(matched) ? "admin" : "member";
  window.setUserSession(matched.name, role, matched.memberNo);
};

// --- REAL SUPABASE AUTH EMAIL VERIFICATION & REGISTRATION WORKFLOW ---
window._pendingEmailVerification = {
  email: "",
  verified: false
};

window.sendRegistrationVerificationCode = async function() {
  var emailEl = document.getElementById("reg-email");
  var passEl = document.getElementById("reg-password");
  var passConfEl = document.getElementById("reg-password-confirm");
  var firstEl = document.getElementById("reg-first-name");
  var lastEl = document.getElementById("reg-last-name");
  var verifyBox = document.getElementById("reg-email-verify-box");
  var hintEl = document.getElementById("reg-email-verify-hint");
  var statusPill = document.getElementById("reg-email-status-pill");
  var sendBtn = document.getElementById("btn-send-verify-code");

  var email = emailEl ? emailEl.value.trim().toLowerCase() : "";
  var password = passEl ? passEl.value : "";
  var passwordConfirm = passConfEl ? passConfEl.value : "";
  var fullName = ((firstEl ? firstEl.value.trim() : "") + " " + (lastEl ? lastEl.value.trim() : "")).trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("Please enter a valid email address (e.g. name@example.com) first.");
    return;
  }
  if (!password || password.length < 6) {
    alert("Please create a password of at least 6 characters before verifying your email.");
    return;
  }
  if (password !== passwordConfirm) {
    alert("Your password and confirm password fields do not match.");
    return;
  }

  if (!sbClient || !sbClient.auth) {
    alert("Cloud authentication client is unavailable. Please check your internet connection.");
    return;
  }

  if (sendBtn) {
    sendBtn.disabled = true;
    sendBtn.textContent = "Sending Email...";
  }

  try {
    var signUpRes = await sbClient.auth.signUp({
      email: email,
      password: password,
      options: {
        data: { full_name: fullName || email },
        emailRedirectTo: window.location.origin + window.location.pathname
      }
    });

    if (sendBtn) {
      sendBtn.disabled = false;
      sendBtn.textContent = "✉️ Resend Email";
    }

    if (signUpRes.error) {
      alert("⚠️ Could not send verification email: " + signUpRes.error.message);
      return;
    }

    // Save registration draft locally so tapping the email link on mobile restores the form
    try {
      localStorage.setItem("safc_pending_reg_draft", JSON.stringify({
        firstName: firstEl ? firstEl.value.trim() : "",
        lastName: lastEl ? lastEl.value.trim() : "",
        email: email,
        password: password,
        dob: (document.getElementById("reg-dob") || {}).value || "",
        nickname: (document.getElementById("reg-nickname") || {}).value || "",
        phone: (document.getElementById("reg-phone") || {}).value || "",
        emergencyName: (document.getElementById("reg-emergency-name") || {}).value || "",
        emergencyPhone: (document.getElementById("reg-emergency-phone") || {}).value || "",
        guardianCode: (document.getElementById("reg-guardian-code") || {}).value || ""
      }));
    } catch (e) {}

    window._pendingEmailVerification = {
      email: email,
      verified: false
    };

    // If Supabase project has 'Confirm email' turned off, session is active immediately
    if (signUpRes.data && signUpRes.data.session) {
      window._pendingEmailVerification.verified = true;
      if (sendBtn) {
        sendBtn.textContent = "✓ Email Verified";
        sendBtn.style.borderColor = "var(--green)";
        sendBtn.style.color = "var(--green)";
      }
      alert("✓ Email address verified with Supabase Auth!");
      return;
    }

    if (verifyBox) verifyBox.style.display = "block";
    if (statusPill) {
      statusPill.className = "badge-gold";
      statusPill.textContent = "Sent to Inbox";
    }
    if (hintEl) {
      hintEl.innerHTML =
        "A real verification email has been sent to <strong>" + email + "</strong>.<br>" +
        "• <strong>Option 1:</strong> Click the confirmation link inside the email, then tap the green button below.<br>" +
        "• <strong>Option 2:</strong> If your email includes a 6-digit OTP code, enter it below and tap Verify Code.";
    }
  } catch (err) {
    if (sendBtn) {
      sendBtn.disabled = false;
      sendBtn.textContent = "✉️ Send Verification Email";
    }
    alert("Error dispatching verification email: " + (err.message || err));
  }
};

window.confirmRegistrationVerificationCode = async function() {
  var codeInput = document.getElementById("reg-verify-code-input");
  var emailEl = document.getElementById("reg-email");
  var statusPill = document.getElementById("reg-email-status-pill");
  var sendBtn = document.getElementById("btn-send-verify-code");
  var entered = codeInput ? codeInput.value.trim() : "";
  var currentEmail = emailEl ? emailEl.value.trim().toLowerCase() : "";

  if (!entered || entered.length < 6) {
    alert("Please enter the 6-digit verification code from your email, or click the verification link in your email and tap the green button below.");
    return;
  }

  try {
    var verifyRes = await sbClient.auth.verifyOtp({
      email: currentEmail,
      token: entered,
      type: "signup"
    });

    if (verifyRes.error) {
      alert("❌ Verification code rejected: " + verifyRes.error.message);
      return;
    }

    window._pendingEmailVerification = { email: currentEmail, verified: true };
    if (statusPill) {
      statusPill.style.background = "var(--green)";
      statusPill.style.color = "#fff";
      statusPill.textContent = "✓ Verified";
    }
    if (sendBtn) {
      sendBtn.textContent = "✓ Email Verified";
      sendBtn.style.borderColor = "var(--green)";
      sendBtn.style.color = "var(--green)";
    }
    alert("✓ Email address verified via 6-digit code!");
  } catch (err) {
    alert("Verification error: " + (err.message || err));
  }
};

window.checkEmailLinkVerified = async function() {
  var emailEl = document.getElementById("reg-email");
  var passEl = document.getElementById("reg-password");
  var statusPill = document.getElementById("reg-email-status-pill");
  var sendBtn = document.getElementById("btn-send-verify-code");

  var currentEmail = emailEl ? emailEl.value.trim().toLowerCase() : "";
  var password = passEl ? passEl.value : "";

  if (!currentEmail || !password) {
    alert("Please ensure your Email Address and Password are entered above.");
    return;
  }

  try {
    var signInRes = await sbClient.auth.signInWithPassword({
      email: currentEmail,
      password: password
    });

    if (signInRes.error || !signInRes.data || !signInRes.data.user) {
      alert("⏳ Your email has not been confirmed yet (" + (signInRes.error ? signInRes.error.message : "awaiting click") + ").\n\nPlease open the email sent to " + currentEmail + ", click the confirmation link, and then tap this button again.");
      return;
    }

    window._pendingEmailVerification = { email: currentEmail, verified: true };
    if (statusPill) {
      statusPill.style.background = "var(--green)";
      statusPill.style.color = "#fff";
      statusPill.textContent = "✓ Verified";
    }
    if (sendBtn) {
      sendBtn.textContent = "✓ Email Verified";
      sendBtn.style.borderColor = "var(--green)";
      sendBtn.style.color = "var(--green)";
    }
    alert("✓ Email confirmation verified! You can now tap 'Complete Registration & Sign In'.");
  } catch (err) {
    alert("Could not verify email status: " + (err.message || err));
  }
};

window.checkRegistrationAge = function() {
  var dobInput = document.getElementById("reg-dob");
  var guardianBox = document.getElementById("reg-u18-guardian-box");
  if (!dobInput || !guardianBox || !dobInput.value) return false;

  var birthDate = new Date(dobInput.value);
  if (isNaN(birthDate.getTime())) return false;

  var today = new Date();
  var age = today.getFullYear() - birthDate.getFullYear();
  var m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  var isU18 = age < 18;
  guardianBox.style.display = isU18 ? "block" : "none";
  return isU18;
};

function generateNextBranchMemberNo() {
  var maxNum = 104;
  (appState.users || []).forEach(function(u) {
    if (u.memberNo && /^COX-(\d+)$/i.test(u.memberNo)) {
      var n = parseInt(u.memberNo.replace(/^COX-/i, ""), 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  });
  return "COX-" + (maxNum + 1);
}

window.handleMemberRegistration = async function() {
  var firstEl = document.getElementById("reg-first-name");
  var lastEl = document.getElementById("reg-last-name");
  var emailEl = document.getElementById("reg-email");
  var passEl = document.getElementById("reg-password");
  var passConfEl = document.getElementById("reg-password-confirm");
  var dobEl = document.getElementById("reg-dob");
  var nickEl = document.getElementById("reg-nickname");
  var phoneEl = document.getElementById("reg-phone");
  var emNameEl = document.getElementById("reg-emergency-name");
  var emPhoneEl = document.getElementById("reg-emergency-phone");
  var guardEl = document.getElementById("reg-guardian-code");
  var regBtn = document.getElementById("btn-complete-registration");

  var firstName = firstEl ? firstEl.value.trim() : "";
  var lastName = lastEl ? lastEl.value.trim() : "";
  var fullName = (firstName + " " + lastName).trim();
  var email = emailEl ? emailEl.value.trim().toLowerCase() : "";
  var password = passEl ? passEl.value : "";
  var passwordConfirm = passConfEl ? passConfEl.value : "";
  var dob = dobEl ? dobEl.value : "";
  var nickname = nickEl ? nickEl.value.trim() : "";
  var phone = phoneEl ? phoneEl.value.trim() : "";
  var emergencyName = emNameEl ? emNameEl.value.trim() : "";
  var emergencyPhone = emPhoneEl ? emPhoneEl.value.trim() : "";

  if (!firstName || !lastName) {
    alert("Please enter both your First Name and Surname.");
    return;
  }
  if (!password || password.length < 6) {
    alert("Please create a password of at least 6 characters.");
    return;
  }
  if (password !== passwordConfirm) {
    alert("Your passwords do not match.");
    return;
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("Please enter a valid Email Address.");
    return;
  }
  if (!window._pendingEmailVerification.verified || window._pendingEmailVerification.email !== email) {
    alert("🔐 Please verify your email address first!\n\nTap '✉️ Send Verification Email' and confirm the link or code sent to your inbox.");
    return;
  }
  if (!dob || !phone) {
    alert("Please complete your Date of Birth and Mobile Number.");
    return;
  }
  if (!emergencyName || !emergencyPhone) {
    alert("Please provide an Emergency Contact Name and Phone Number for coach travel manifest safety.");
    return;
  }

  var isU18 = window.checkRegistrationAge();
  var guardianCode = guardEl ? guardEl.value.trim().toUpperCase() : "";
  if (isU18 && !guardianCode) {
    alert("🛡️ Under-18 Safeguarding Rule:\nPlease enter the Parent / Guardian Invite Code (e.g. SAFC-7K9P) generated by your adult parent/guardian.");
    return;
  }

  if (regBtn) {
    regBtn.disabled = true;
    regBtn.textContent = "Saving Member Account to Cloud...";
  }

  await window.pullLatestCloudStateNow();

  var existing = (appState.users || []).find(function(u) {
    return (u.name && u.name.toLowerCase() === fullName.toLowerCase()) &&
           (u.dob && u.dob === dob);
  });

  if (existing) {
    if (regBtn) {
      regBtn.disabled = false;
      regBtn.textContent = "✓ Complete Registration & Sign In";
    }
    alert("A member account for '" + existing.name + "' (" + existing.memberNo + ") is already registered. Please use the Sign In tab.");
    window.switchAuthMode("signin");
    return;
  }

  // UK GDPR U18 Parent Invite Code Validation (after Supabase auth succeeds)
  var matchedCode = null;
  if (isU18) {
    matchedCode = (appState.childInviteCodes || []).find(function(c) {
      return c && c.code && c.code.toUpperCase() === guardianCode && !c.usedBy;
    });
    if (!matchedCode) {
      if (regBtn) {
        regBtn.disabled = false;
        regBtn.textContent = "✓ Complete Registration & Sign In";
      }
      alert("❌ Invalid or Already Used Invite Code\n\nThe Parent / Guardian Invite Code '" + guardianCode + "' is invalid or has already been used. Please ask your adult parent/guardian to generate a fresh code in their My Pass tab.");
      return;
    }
  }

  var newMemberNo = generateNextBranchMemberNo();
  var safeId = Math.floor(10000 + Math.random() * 90000000);

  var newMember = {
    id: safeId,
    firstName: firstName,
    lastName: lastName,
    name: fullName,
    email: email,
    emailVerified: true,
    passwordHash: "",
    nickname: nickname,
    dob: dob,
    phone: phone,
    emergencyName: emergencyName,
    emergencyPhone: emergencyPhone,
    memberNo: newMemberNo,
    role: "member",
    category: isU18 ? "Child" : "Adult",
    hasAppAccount: true,
    balance: 0.00,
    registeredDaysAgo: 0,
    messagingAllowed: !isU18,
    membershipStatus: "active",
    membershipTier: isU18 ? "Junior" : "Adult",
    membershipSeason: appState.duesConfig ? appState.duesConfig.activeSeason : "2026/27",
    validUntil: "2027-07-31",
    securityPin: "",
    manifestDisplay: "nickname",
    dmPrivacy: isU18 ? "committee" : "all"
  };

  if (isU18 && matchedCode) {
    matchedCode.usedBy = newMember.name;
    newMember.safeguardingStatus = "pending";
    newMember.linkedGuardian = matchedCode.parentName;
    appState.pendingLinkRequests.push({
      id: Date.now(),
      requester: matchedCode.parentName,
      targetName: newMember.name,
      type: "U18 Safeguarding",
      status: "pending"
    });
  }

  appState.users.push(newMember);

  var cfgKey = "safc_ext_settings_" + newMemberNo;
  var initCfg = {
    manifestDisplay: "nickname",
    dmPrivacy: isU18 ? "committee" : "all",
    notifTravelUrgent: true,
    notifAwayTickets: true,
    notifFundraiser: true,
    notifComms: true,
    confirmWalletSpend: true,
    biometricUnlock: false,
    securityPin: ""
  };
  try { localStorage.setItem(cfgKey, JSON.stringify(initCfg)); } catch (e) {}

  saveLocalCacheOnly();
  appState.currentUser = {
    name: newMember.name,
    role: "member",
    memberNo: newMember.memberNo,
    category: newMember.category
  };
  await window.syncMemberRecordToSupabase(newMember);
  await window.pushMasterStateToCloud();

  if (regBtn) {
    regBtn.disabled = false;
    regBtn.textContent = "✓ Complete Registration & Sign In";
  }
  try { localStorage.removeItem("safc_pending_reg_draft"); } catch (e) {}
  window.setUserSession(newMember.name, "member", newMember.memberNo);
  if (isU18) {
    alert("🛡️ Registration Submitted for Safeguarding Approval\n\nYour Member Number is: " + newMember.memberNo + "\nLinked Parent / Guardian: " + newMember.linkedGuardian + "\n\nYour U18 account is locked until approved by the Branch Committee.");
  } else {
    alert("🎉 Welcome to Coxhoe Branch SAFC, " + newMember.name + "!\n\nYour Official Member Number is: " + newMember.memberNo + "\n\nTip: You can enable a 4-Digit Quick-Unlock PIN or Biometrics anytime inside My Pass ➔ ⚙️ App Settings.");
  }
};

window.quickLogin = function(name, role, no) {
  window.setUserSession(name, role, no);
};

window.getMemberInitials = function(name) {
  var cleaned = String(name || "M").replace(/[^a-zA-Z0-9\s]/g, " ").trim();
  var parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "M";
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

window.syncHeaderProfileButton = function(user) {
  var u = user || (appState && appState.currentUser ? getCurrentUserRecord() : null);
  var img = document.getElementById("header-profile-avatar");
  var initEl = document.getElementById("header-profile-initials");
  if (!img && !initEl) return;

  var savedPhoto = u ? getSavedAvatar(u) : null;
  if (savedPhoto && img) {
    img.src = savedPhoto;
    img.style.display = "block";
    if (initEl) initEl.style.display = "none";
  } else {
    if (img) img.style.display = "none";
    if (initEl) {
      initEl.textContent = window.getMemberInitials(u ? u.name : (appState.currentUser ? appState.currentUser.name : "M"));
      initEl.style.display = "inline-block";
    }
  }
};

window.syncBodyScrollLock = function() {
  if (typeof document === "undefined" || !document.body) return;
  var overlayIds = [
    "admin-drawer",
    "settings-drawer",
    "sheet-home-bus-booking",
    "sheet-away-eoi",
    "modal-confirm",
    "modal-ticket-thread",
    "modal-transcript"
  ];
  var anyOpen = overlayIds.some(function(id) {
    var el = document.getElementById(id);
    if (!el) return false;
    if (el.classList && el.classList.contains("hidden")) return false;
    return el.style && el.style.display && el.style.display !== "none";
  });
  document.body.style.overflow = anyOpen ? "hidden" : "";
};

window.openBottomSheet = function(sheetId) {
  var el = document.getElementById(sheetId);
  if (!el) return;
  if (sheetId === "sheet-home-bus-booking") {
    var upcomingMatches = getUpcomingHomeMatches();
    var activeMatch = upcomingMatches.find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || upcomingMatches[0];
    var subEl = document.getElementById("sheet-bus-match-subtitle");
    if (subEl && activeMatch) {
      subEl.textContent = "Sunderland vs " + activeMatch.opponent + " • " + (activeMatch.date || "");
    }
    if (typeof window.updateBookingCoachUI === "function") window.updateBookingCoachUI();
  } else if (sheetId === "sheet-away-eoi") {
    if (typeof renderMemberAwayView === "function") renderMemberAwayView();
  }
  el.style.display = "flex";
  window.syncBodyScrollLock();
};

window.closeBottomSheet = function(sheetId) {
  var el = document.getElementById(sheetId);
  if (el) el.style.display = "none";
  window.syncBodyScrollLock();
};

window.closeAllBottomSheets = function() {
  ["sheet-home-bus-booking", "sheet-away-eoi"].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.style.display = "none";
  });
  window.syncBodyScrollLock();
};

if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
  document.addEventListener("keydown", function(e) {
    if (e && e.key === "Escape") {
      window.closeAllBottomSheets();
      if (typeof window.closeSettingsDrawer === "function") window.closeSettingsDrawer();
      if (typeof window.closeAdminDrawer === "function") window.closeAdminDrawer();
    }
  });
}

window._activeTravelSubTab = (function() {
  try {
    return sessionStorage.getItem("safc_travel_subtab") || "home";
  } catch (e) {
    return "home";
  }
})();

window.switchTravelSubTab = function(subTab) {
  var tab = (subTab === "away") ? "away" : "home";
  window._activeTravelSubTab = tab;
  try { sessionStorage.setItem("safc_travel_subtab", tab); } catch (e) {}

  var homePane = document.getElementById("travel-pane-home");
  var awayPane = document.getElementById("travel-pane-away");
  var btnHome = document.getElementById("btn-travel-home");
  var btnAway = document.getElementById("btn-travel-away");

  if (homePane) homePane.style.display = (tab === "home") ? "block" : "none";
  if (awayPane) awayPane.style.display = (tab === "away") ? "block" : "none";
  if (btnHome) {
    btnHome.classList.toggle("active", tab === "home");
    btnHome.setAttribute("aria-selected", tab === "home" ? "true" : "false");
  }
  if (btnAway) {
    btnAway.classList.toggle("active", tab === "away");
    btnAway.setAttribute("aria-selected", tab === "away" ? "true" : "false");
  }
};

window.openTravelView = function(subTab) {
  if (subTab === "home" || subTab === "away") {
    window.switchTravelSubTab(subTab);
  } else {
    window.switchTravelSubTab(window._activeTravelSubTab || "home");
  }
  window.switchTab("view-travel", document.getElementById("nav-travel"));
};

window.openCommsView = function(subTab) {
  window.switchTab("view-comms");
  if (subTab && typeof window.switchCommsSubTab === "function") {
    window.switchCommsSubTab(subTab);
  } else if (typeof window.switchCommsSubTab === "function") {
    window.switchCommsSubTab(window._activeCommsSubTab || "news");
  }
};

window.openProfileView = function() {
  window.switchTab("view-profile");
};

window.handleLogout = function() {
  appState.currentUser = null;
  if (typeof window.stopActiveDMRealtimeSync === "function") {
    window.stopActiveDMRealtimeSync();
  }
  window.closeAllBottomSheets();
  if (typeof window.closeSettingsDrawer === "function") window.closeSettingsDrawer();
  if (typeof window.closeAdminDrawer === "function") window.closeAdminDrawer();
  window.syncBodyScrollLock();
  var headerActions = document.getElementById("header-actions");
  if (headerActions) headerActions.style.display = "none";
  var adminBar = document.getElementById("admin-bar");
  if (adminBar) adminBar.style.display = "none";
  var navAdmin = document.getElementById("nav-admin");
  if (navAdmin) navAdmin.style.display = "none";
  var bottomBar = document.getElementById("bottom-bar");
  if (bottomBar) bottomBar.style.display = "none";
  var deactGuard = document.getElementById("child-deactivated-guard");
  if (deactGuard) deactGuard.style.display = "none";
  var holdingOverlay = document.getElementById("u18-holding-screen");
  if (holdingOverlay) holdingOverlay.style.display = "none";
  if (typeof window.setLoginInputsDisabled === "function") {
    window.setLoginInputsDisabled(false);
  }

  var views = document.querySelectorAll(".tab-view");
  views.forEach(function(v) { v.classList.remove("active"); });
  document.getElementById("view-login").classList.add("active");

  window.renderLoginScreenState();
};

window.switchTab = function(viewId, btn) {
  window.closeAllBottomSheets();
  if (typeof window.closeSettingsDrawer === "function") window.closeSettingsDrawer();
  if (typeof window.closeAdminDrawer === "function") window.closeAdminDrawer();
  window.syncBodyScrollLock();

  var views = document.querySelectorAll(".tab-view");
  views.forEach(function(v) { v.classList.remove("active"); });
  var target = document.getElementById(viewId);
  if (target) target.classList.add("active");

  var items = document.querySelectorAll(".nav-item");
  items.forEach(function(item) { item.classList.remove("active"); });

  var navBtn = btn;
  if (!navBtn) {
    var autoNavMap = {
      "view-hud": "nav-home",
      "view-travel": "nav-travel",
      "view-fundraising": "nav-fundraiser"
    };
    if (autoNavMap[viewId]) navBtn = document.getElementById(autoNavMap[viewId]);
  }
  if (navBtn) navBtn.classList.add("active");

  var hdrComms = document.getElementById("header-comms-btn");
  var hdrProfile = document.getElementById("header-profile-btn");
  if (hdrComms) hdrComms.classList.toggle("active", viewId === "view-comms");
  if (hdrProfile) hdrProfile.classList.toggle("active", viewId === "view-profile");

  if (viewId === "view-travel") {
    var savedSub = "home";
    try { savedSub = sessionStorage.getItem("safc_travel_subtab") || window._activeTravelSubTab || "home"; } catch (e) { savedSub = window._activeTravelSubTab || "home"; }
    window.switchTravelSubTab(savedSub);
  }

  if (viewId === "view-comms") {
    var user = appState.currentUser ? appState.currentUser.name : "Gary Miller";
    if (!appState.readTracker[user]) appState.readTracker[user] = { busChatCount: 0, readMsgIds: [], readNoteIds: [] };
    appState.readTracker[user].busChatCount = (appState.matchdayChat || []).length;
    saveState();
    updateCommsBadge();
  }
  window.refreshAllViews();
  if (typeof window.syncActiveDMRealtimeLifecycle === "function") {
    window.syncActiveDMRealtimeLifecycle();
  }
};

window.enforceU18HoldingScreen = function() {
  var overlay = document.getElementById("u18-holding-screen");
  if (!overlay) return false;

  var user = (appState && appState.currentUser) ? getCurrentUserRecord() : null;
  if (user && user.safeguardingStatus === "pending") {
    var guardianEl = document.getElementById("u18-holding-guardian-name");
    if (guardianEl) {
      guardianEl.textContent = user.linkedGuardian || "Assigned Parent / Guardian";
    }
    var bottomBar = document.getElementById("bottom-bar");
    if (bottomBar) bottomBar.style.display = "none";
    var headerActions = document.getElementById("header-actions");
    if (headerActions) headerActions.style.display = "none";
    var adminBar = document.getElementById("admin-bar");
    if (adminBar) adminBar.style.display = "none";
    var views = document.querySelectorAll(".tab-view");
    views.forEach(function(v) { v.classList.remove("active"); });
    overlay.style.display = "flex";
    return true;
  }

  var wasLocked = (overlay.style.display === "flex");
  overlay.style.display = "none";
  if (wasLocked && appState && appState.currentUser) {
    var bottomBarRestore = document.getElementById("bottom-bar");
    if (bottomBarRestore) bottomBarRestore.style.display = "flex";
    var headerActionsRestore = document.getElementById("header-actions");
    if (headerActionsRestore) headerActionsRestore.style.display = "flex";
    var anyActive = document.querySelector(".tab-view.active");
    if (!anyActive) {
      var hud = document.getElementById("view-hud");
      if (hud) hud.classList.add("active");
    }
  }
  return false;
};

window.refreshAllViews = function() {
  if (!appState.currentUser) return;
  if (window.enforceU18HoldingScreen()) return;
  var headerActions = document.getElementById("header-actions");
  if (headerActions) headerActions.style.display = "flex";
  if (typeof window.syncHeaderProfileButton === "function") window.syncHeaderProfileButton();
  window.updateBalanceDisplay();
  if (typeof renderHUDView === "function") renderHUDView();
  if (typeof renderBusBookingView === "function") renderBusBookingView();
  if (typeof renderMemberAwayView === "function") renderMemberAwayView();
  if (typeof renderFootballGrid === "function") renderFootballGrid();
  if (typeof renderFriendsFamilyChecklist === "function") renderFriendsFamilyChecklist();
  if (typeof renderProfilePassView === "function") renderProfilePassView();
  if (typeof renderWalletStatement === "function") renderWalletStatement();
  if (typeof renderCommsTabs === "function") renderCommsTabs();
  if (typeof applyClubIdentity === "function") applyClubIdentity();
  if (typeof applyAppModules === "function") applyAppModules();
  if (typeof window.populateAdminCreditMemberDropdown === "function") window.populateAdminCreditMemberDropdown();
  updateCommsBadge();
};

// --- WHITE-LABEL BRANDING & SECTIONAL MODULES ---
window._isUploadingClubCrest = false;

window.applyClubIdentity = function() {
  if (!appState || !appState.clubIdentity) return;
  var id = appState.clubIdentity;
  var initials = id.badgeInitials || "SAFC";

  var crestElem = document.getElementById("header-crest-badge");
  var titleElem = document.getElementById("header-brand-title");
  var subElem = document.getElementById("header-brand-sub");
  var passCrestElem = document.getElementById("profile-pass-crest-badge");
  var adminPreviewBox = document.getElementById("admin-crest-preview-box");

  if (crestElem) {
    if (id.crestLogoUrl) {
      crestElem.innerHTML = "<img src=\"" + id.crestLogoUrl + "\" style=\"width:100%; height:100%; object-fit:contain; border-radius:50%; display:block;\" alt=\"Club Crest\" />";
      crestElem.style.padding = "0";
      crestElem.style.overflow = "hidden";
      crestElem.style.background = "#0f172a";
      crestElem.style.border = "2px solid var(--safc-gold, #facc15)";
    } else {
      crestElem.textContent = initials;
      crestElem.style.padding = "";
      crestElem.style.overflow = "";
      crestElem.style.background = "";
      crestElem.style.border = "2px solid var(--safc-gold, #facc15)";
    }
  }

  if (passCrestElem) {
    if (id.crestLogoUrl) {
      passCrestElem.innerHTML = "<img src=\"" + id.crestLogoUrl + "\" style=\"width:100%; height:100%; object-fit:contain; border-radius:50%; display:block;\" alt=\"Club Crest\" />";
    } else {
      passCrestElem.textContent = initials;
    }
  }

  if (adminPreviewBox) {
    if (id.crestLogoUrl) {
      adminPreviewBox.innerHTML = "<img id=\"admin-crest-preview-img\" src=\"" + id.crestLogoUrl + "\" style=\"width:100%; height:100%; object-fit:contain; display:block;\" alt=\"Crest Preview\" />";
    } else {
      adminPreviewBox.innerHTML = "<span style=\"font-weight:900; font-size:12px; color:var(--safc-gold);\">" + initials + "</span>";
    }
  }

  if (titleElem && id.clubName) {
    titleElem.textContent = (id.clubName === "Coxhoe Branch") ? "Coxhoe SAFC" : id.clubName;
  }
  if (subElem && id.subTitle) subElem.textContent = id.subTitle;
  document.title = (id.clubName || "Coxhoe SAFC") + " - " + (id.badgeInitials || "SAFC");
};

window.applyAppModules = function() {
  if (!appState || !appState.modules) return;
  var mods = appState.modules;

  var navTravel = document.getElementById("nav-travel");
  var navFundraiser = document.getElementById("nav-fundraiser");
  var navComms = document.getElementById("nav-comms");
  var navProfile = document.getElementById("nav-profile");
  var navAdmin = document.getElementById("nav-admin");
  var hdrComms = document.getElementById("header-comms-btn");
  var hdrProfile = document.getElementById("header-profile-btn");

  if (navTravel) navTravel.style.display = (mods.travel || mods.awayTickets) ? "flex" : "none";
  if (navFundraiser) navFundraiser.style.display = mods.fundraiser ? "flex" : "none";
  if (navProfile) navProfile.style.display = mods.duesAndPass ? "flex" : "none";
  // Top-right Profile avatar button must always remain accessible when signed in
  if (hdrProfile) hdrProfile.style.display = "inline-flex";
  if (navAdmin) {
    navAdmin.style.display = (appState.currentUser && appState.currentUser.role === "admin") ? "flex" : "none";
  }

  var commsAny = mods.commsBusChat || mods.commsPrivateDms || mods.commsHelpdesk || true;
  if (navComms) navComms.style.display = commsAny ? "flex" : "none";
  if (hdrComms) hdrComms.style.display = commsAny ? "inline-flex" : "none";

  var navItems = document.querySelectorAll(".bottom-nav .nav-item");
  navItems.forEach(function(item) {
    item.style.flex = "1";
    item.style.width = "auto";
  });

  var hudFundraiserCard = document.getElementById("hud-card-fundraiser-pulse");
  if (hudFundraiserCard) hudFundraiserCard.style.display = mods.fundraiser ? "flex" : "none";

  var hudQuickAway = document.getElementById("hud-quick-away-card");
  if (hudQuickAway) hudQuickAway.style.display = mods.awayTickets ? "flex" : "none";

  var hudTravelCard = document.getElementById("hud-travel-card-status");
  if (hudTravelCard && !mods.travel) hudTravelCard.style.display = "none";

  var btnTravelAway = document.getElementById("btn-travel-away");
  if (btnTravelAway) btnTravelAway.style.display = mods.awayTickets ? "inline-flex" : "none";

  var btnBus = document.getElementById("btn-sub-bus");
  var btnDm = document.getElementById("btn-sub-dm");
  var btnDesk = document.getElementById("btn-sub-desk");

  if (btnBus) btnBus.style.display = mods.commsBusChat ? "inline-flex" : "none";
  if (btnDm) btnDm.style.display = mods.commsPrivateDms ? "inline-flex" : "none";
  if (btnDesk) btnDesk.style.display = mods.commsHelpdesk ? "inline-flex" : "none";

  if (typeof switchCommsSubTab === "function" && !window._activeCommsSubTab) {
    switchCommsSubTab("news");
  }
};

window.renderAdminModulesManager = function() {
  var container = document.getElementById("admin-modules-switches-container");
  if (!container || !appState) return;

  var mods = appState.modules || {};
  var id = appState.clubIdentity || { clubName: "Coxhoe Branch", subTitle: "Supporters Club", badgeInitials: "SAFC", crestLogoUrl: null };
  var currentLogo = id.crestLogoUrl;

  var html = 
    "<div class='admin-card' style='background:#0f172a; border:1px solid #334155; border-radius:8px; padding:12px; margin-bottom:12px;'>" +
      "<strong style='font-size:12px; color:var(--safc-gold); display:block; margin-bottom:4px;'>🏢 Club & Branch Identity (White-Label)</strong>" +
      "<p class='text-xs text-muted mb-2'>Re-skin header branding and upload official club crest logo.</p>" +

      "<div style='background:#1e293b; padding:10px; border-radius:6px; margin-bottom:10px; border:1px solid #334155;'>" +
        "<label class='form-label' style='font-size:10px; color:var(--safc-gold); margin-bottom:6px;'>Club Crest Photo</label>" +
        "<div style='display:flex; align-items:center; gap:12px;'>" +
          "<div id='admin-crest-preview-box' style='width:52px; height:52px; border-radius:50%; border:2px solid var(--safc-gold); background:#0f172a; display:flex; align-items:center; justify-content:center; overflow:hidden; flex-shrink:0;'>" +
            (currentLogo 
              ? "<img id='admin-crest-preview-img' src=\"" + currentLogo + "\" style='width:100%; height:100%; object-fit:contain; display:block;' alt='Crest Preview' />"
              : "<span style='font-weight:900; font-size:12px; color:var(--safc-gold);'>" + (id.badgeInitials || "SAFC") + "</span>") +
          "</div>" +
          "<div style='flex:1;'>" +
            "<div style='display:flex; gap:6px;'>" +
              "<button type='button' id='btn-upload-club-crest' class='btn btn-outline btn-sm' style='font-size:10px; padding:4px 8px;' onclick='window.triggerClubCrestPicker()'>📷 Upload Photo</button>" +
              (currentLogo ? "<button type='button' class='btn btn-outline btn-sm' style='font-size:10px; padding:4px 8px; color:#ef4444; border-color:#ef4444;' onclick='window.removeClubCrestPhoto()'>Remove</button>" : "") +
            "</div>" +
            "<span style='font-size:9px; color:#94a3b8; display:block; margin-top:4px;'>PNG, JPG, WebP or SVG — auto-resized to 300×300px.</span>" +
          "</div>" +
        "</div>" +
      "</div>" +

      "<div class='form-group' style='margin-bottom:6px;'>" +
        "<label class='form-label' style='font-size:9px;'>Club / Branch Name</label>" +
        "<input type='text' id='admin-branding-name' class='form-input' autocomplete='off' value='" + (id.clubName || "") + "' style='padding:6px; font-size:11px;' />" +
      "</div>" +

      "<div class='form-group' style='margin-bottom:8px;'>" +
        "<label class='form-label' style='font-size:9px;'>Sub-Heading / Tagline</label>" +
        "<input type='text' id='admin-branding-sub' class='form-input' autocomplete='off' value='" + (id.subTitle || "") + "' style='padding:6px; font-size:11px;' />" +
      "</div>" +

      "<button class='btn btn-gold btn-sm' style='width:100%; font-size:10px;' onclick='window.saveClubBranding()'>💾 Save Club Identity</button>" +
    "</div>" +

    "<strong style='font-size:12px; color:var(--safc-gold); display:block; margin-bottom:6px;'>🧩 Functional Feature Toggles</strong>";

  var moduleDefs = [
    { key: "travel", icon: "🚌", title: "Coach Travel & Bus Fleet", desc: "Manages matchday coach booking, parties, stops, and manifest door check-in." },
    { key: "awayTickets", icon: "🎟️", title: "Away Match Tickets", desc: "Allows members to submit expressions of interest for club away ticket ballots." },
    { key: "fundraiser", icon: "⚽", title: "Matchday Scratch Card (Fundraiser)", desc: "40-team multi-selection card with 50/50 prize splitting and winner reveals." },
    { key: "commsBusChat", icon: "💬", title: "Matchday Bus Chat", desc: "Passenger chatter tethered to active fixture with 24h auto-expiry." },
    { key: "commsPrivateDms", icon: "✉️", title: "Private Member DMs", desc: "1-to-1 adult member messaging with privacy controls." },
    { key: "commsHelpdesk", icon: "🛡️", title: "Committee Helpdesk & Mailbox", desc: "Member query routing with dual red/gold notification badges." },
    { key: "duesAndPass", icon: "🪪", title: "Membership Passes & Wallet Ledger", desc: "Digital cards, annual dues renewal gates, and audit trail statements." }
  ];

  moduleDefs.forEach(function(mod) {
    var isEnabled = !!mods[mod.key];
    html += 
      "<div class='admin-card' style='display:flex; justify-content:space-between; align-items:center; background:#1e293b; padding:10px 12px; margin-bottom:8px; border-left:3px solid " + (isEnabled ? "var(--green)" : "#475569") + ";'>" +
        "<div style='flex:1; padding-right:12px;'>" +
          "<div style='display:flex; align-items:center; gap:6px;'><span style='font-size:14px;'>" + mod.icon + "</span><strong style='font-size:12px; color:#fff;'>" + mod.title + "</strong></div>" +
          "<p style='font-size:10px; color:#94a3b8; margin:3px 0 0 0; line-height:1.4;'>" + mod.desc + "</p>" +
        "</div>" +
        "<div><button class='btn btn-sm " + (isEnabled ? "btn-gold" : "btn-outline") + "' style='min-width:70px; font-weight:800; font-size:10px; padding:6px 8px; border-color:" + (isEnabled ? "var(--safc-gold)" : "#64748b") + "; color:" + (isEnabled ? "#000" : "#94a3b8") + ";' onclick='window.toggleAppModule(\"" + mod.key + "\")'>" + (isEnabled ? "✓ ACTIVE" : "OFF") + "</button></div>" +
      "</div>";
  });

  container.innerHTML = html;
};

window.triggerClubCrestPicker = function() {
  var input = document.getElementById("admin-crest-file-input");
  if (!input) {
    alert("⚠️ Crest upload input is unavailable. Please reload the app and try again.");
    return;
  }
  input.value = "";
  input.click();
};

function resizeClubCrestImageFile(file) {
  return new Promise(function(resolve, reject) {
    var reader = new FileReader();
    reader.onerror = function() {
      reject(new Error("Could not read the selected image file."));
    };
    reader.onload = function(e) {
      var dataUrl = e && e.target ? e.target.result : null;
      if (!dataUrl) {
        reject(new Error("Empty image data returned."));
        return;
      }

      var img = new Image();
      img.onerror = function() {
        reject(new Error("Unsupported or corrupted image format. Please choose a PNG, JPG, WebP, or SVG image."));
      };
      img.onload = function() {
        try {
          var MAX_DIM = 300;
          var srcW = img.naturalWidth || img.width || MAX_DIM;
          var srcH = img.naturalHeight || img.height || MAX_DIM;
          var targetW = srcW;
          var targetH = srcH;

          if (targetW > MAX_DIM || targetH > MAX_DIM) {
            var scale = Math.min(MAX_DIM / targetW, MAX_DIM / targetH);
            targetW = Math.max(1, Math.round(targetW * scale));
            targetH = Math.max(1, Math.round(targetH * scale));
          }

          var canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          var ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas rendering context is unavailable."));
            return;
          }

          ctx.clearRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);

          var outputUrl = "";
          try {
            var webpUrl = canvas.toDataURL("image/webp", 0.85);
            if (webpUrl && webpUrl.indexOf("data:image/webp") === 0) {
              outputUrl = webpUrl;
            }
          } catch (webpErr) {}

          if (!outputUrl) {
            outputUrl = canvas.toDataURL("image/png");
          }
          if (outputUrl.length > 180000) {
            outputUrl = canvas.toDataURL("image/jpeg", 0.82);
          }
          if (!outputUrl || outputUrl === "data:,") {
            reject(new Error("Failed to encode the resized crest image."));
            return;
          }

          resolve(outputUrl);
        } catch (canvasErr) {
          reject(canvasErr);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

window.handleClubCrestUpload = async function(event) {
  var input = (event && event.target) ? event.target : document.getElementById("admin-crest-file-input");
  var file = input && input.files && input.files[0];
  if (!file) {
    if (input) input.value = "";
    return;
  }

  if (file.type && file.type.indexOf("image/") !== 0) {
    if (input) input.value = "";
    alert("⚠️ Please select a valid image file (PNG, JPG, WebP, or SVG).");
    return;
  }

  var uploadBtn = document.getElementById("btn-upload-club-crest");
  if (uploadBtn) {
    uploadBtn.disabled = true;
    uploadBtn.textContent = "Uploading...";
  }

  window._isUploadingClubCrest = true;
  try {
    var compressedDataUrl = await resizeClubCrestImageFile(file);

    if (!appState.clubIdentity) {
      appState.clubIdentity = {
        clubName: "Coxhoe Branch",
        subTitle: "Supporters Club",
        badgeInitials: "SAFC",
        crestLogoUrl: null
      };
    }

    appState.clubIdentity.crestLogoUrl = compressedDataUrl;

    try {
      saveLocalCacheOnly();
    } catch (storageErr) {
      console.warn("Club crest local cache warning:", storageErr);
    }

    window.applyClubIdentity();
    window.renderAdminModulesManager();

    var synced = await window.pushMasterStateToCloud();
    if (synced === false && sbClient && appState.currentUser) {
      alert("⚠️ Club crest updated locally, but cloud sync could not complete. Please check your connection and try again.");
    } else {
      alert("✓ Club crest uploaded and synced across the app!");
    }
  } catch (err) {
    console.error("Club crest upload failed:", err);
    alert("⚠️ Failed to process or save club crest: " + (err && err.message ? err.message : err));
  } finally {
    window._isUploadingClubCrest = false;
    if (input) input.value = "";
    var refreshedBtn = document.getElementById("btn-upload-club-crest");
    if (refreshedBtn) {
      refreshedBtn.disabled = false;
      refreshedBtn.textContent = "📷 Upload Photo";
    }
  }
};

window.removeClubCrestPhoto = async function() {
  if (!appState.clubIdentity) appState.clubIdentity = {};
  window._isUploadingClubCrest = true;
  try {
    appState.clubIdentity.crestLogoUrl = null;
    try { saveLocalCacheOnly(); } catch (e) {}
    window.applyClubIdentity();
    window.renderAdminModulesManager();
    await window.pushMasterStateToCloud();
    alert("✓ Club crest removed.");
  } finally {
    window._isUploadingClubCrest = false;
  }
};

window.saveClubBranding = function() {
  var nameInput = document.getElementById("admin-branding-name");
  var subInput = document.getElementById("admin-branding-sub");

  if (!appState.clubIdentity) appState.clubIdentity = {};
  appState.clubIdentity.clubName = nameInput ? nameInput.value.trim() : "Coxhoe Branch";
  appState.clubIdentity.subTitle = subInput ? subInput.value.trim() : "Supporters Club";

  saveState();
  window.applyClubIdentity();
  window.renderAdminModulesManager();
  alert("✓ Club branding saved! Header and badge updated.");
};

window.toggleAppModule = function(moduleKey) {
  if (!appState || !appState.modules) return;
  appState.modules[moduleKey] = !appState.modules[moduleKey];
  saveState();
  window.applyAppModules();
  window.renderAdminModulesManager();
  updateCommsBadge();
};

// --- MASTER ADMIN ROUTER ---
var activeAdminTool = "modules";

window.openAdminDrawer = function() {
  var drawer = document.getElementById("admin-drawer");
  if (drawer) {
    drawer.style.display = "flex";
    drawer.classList.remove("hidden");
    var scroller = drawer.querySelector ? drawer.querySelector(".drawer-content") : null;
    if (scroller) scroller.scrollTop = 0;
  }
  if (typeof window.syncBodyScrollLock === "function") window.syncBodyScrollLock();
  var sel = document.getElementById("admin-tool-select");
  var currentTool = (sel && sel.value) ? sel.value : "modules";
  window.switchAdminTool(currentTool);
};

window.closeAdminDrawer = function() {
  var drawer = document.getElementById("admin-drawer");
  if (drawer) {
    drawer.style.display = "none";
    drawer.classList.add("hidden");
  }
  if (typeof window.syncBodyScrollLock === "function") window.syncBodyScrollLock();
};

window.switchAdminTool = function(toolId) {
  if (!toolId) toolId = "modules";
  activeAdminTool = toolId;

  var panes = document.querySelectorAll(".admin-pane");
  panes.forEach(function(pane) {
    pane.style.display = "none";
    pane.classList.add("hidden");
  });

  var selected = document.getElementById("admin-pane-" + toolId);
  if (selected) {
    selected.style.display = "block";
    selected.classList.remove("hidden");
  }

  var selectElem = document.getElementById("admin-tool-select");
  if (selectElem && selectElem.value !== toolId) {
    selectElem.value = toolId;
  }

  renderAdminActivePane(toolId);
};

function renderAdminActivePane(toolId) {
  switch (toolId) {
    case "modules":
      window.renderAdminModulesManager();
      break;
    case "buses":
      window.renderAdminBusesTool();
      break;
    case "subs":
      window.renderAdminSubs();
      break;
    case "approvals":
      window.renderAdminApprovals();
      break;
    case "treasury":
      window.renderAdminTreasury();
      break;
    case "awaytickets":
      window.renderAdminAwayFixture();
      break;
    case "news":
      window.renderAdminNews();
      break;
    case "footballcard":
      window.renderAdminFootballCardManager();
      break;
    case "disciplinary":
      window.renderAdminDisciplinary();
      break;
  }
}

// --- PANE 1: SMART HOME BUS ALLOCATOR, RESERVED SEATS, FREE BUS & DOOR MANIFEST ---
function isCoxhoePickup(stopName) {
  return String(stopName || "").toLowerCase().indexOf("coxhoe") !== -1;
}

function getBusPublicCapacity(bus) {
  var cap = parseInt(bus && bus.capacity, 10);
  if (isNaN(cap) || cap <= 0) cap = 53;
  var reserved = Math.max(0, parseInt(bus && bus.adminReservedSeats, 10) || 0);
  return Math.max(0, cap - reserved);
}

function getBusReservedCapacity(bus) {
  return Math.max(0, parseInt(bus && bus.adminReservedSeats, 10) || 0);
}

function isMatchFreeBus(match, preferredBusId) {
  var buses = (match && Array.isArray(match.buses)) ? match.buses : [];
  if (buses.length === 0) return false;
  if (preferredBusId && preferredBusId !== "none") {
    var prefBus = buses.find(function(b, idx) {
      return String(b.busId || (idx + 1)) === String(preferredBusId);
    });
    if (prefBus && prefBus.isFreeBus) return true;
  }
  return buses.some(function(b) { return !!b.isFreeBus; }) && buses.every(function(b) { return !!b.isFreeBus; }) || (buses.length === 1 && !!buses[0].isFreeBus) || (buses[0] && !!buses[0].isFreeBus && (!preferredBusId || preferredBusId === "none" || String(preferredBusId) === "1"));
}

function getMatchPoolCapacityStats(match) {
  var buses = (match && Array.isArray(match.buses) && match.buses.length > 0)
    ? match.buses
    : createDefaultHomeMatchBuses(match ? match.competition : "Premier League");
  var bus1 = buses[0];
  var bus1PublicCap = getBusPublicCapacity(bus1);
  var totalPublicCap = 0;
  var totalReservedCap = 0;
  var totalCap = 0;

  buses.forEach(function(b) {
    var cap = parseInt(b.capacity, 10) || 53;
    totalCap += cap;
    totalPublicCap += getBusPublicCapacity(b);
    totalReservedCap += getBusReservedCapacity(b);
  });

  var matchBookings = (appState.bookings || []).filter(function(b) {
    return b && match && String(b.matchId) === String(match.id);
  });

  var villageBooked = 0;
  var coxhoeBooked = 0;
  var coxhoeLockedOnBus1 = 0;
  var reservedBooked = 0;

  matchBookings.forEach(function(b) {
    var seats = (b.adults || 0) + (b.juniors || 0);
    if (seats <= 0) seats = 1;
    if (b.isAdminReserved) {
      reservedBooked += seats;
    } else if (isCoxhoePickup(b.stop)) {
      coxhoeBooked += seats;
      if (b.manualBusOverride && String(b.busId || 1) === String(bus1.busId || 1)) {
        coxhoeLockedOnBus1 += seats;
      }
    } else {
      villageBooked += seats;
    }
  });

  var totalPublicBooked = villageBooked + coxhoeBooked;
  var remainingCoxhoeSeats = Math.max(0, totalPublicCap - totalPublicBooked);
  var bus1NonFlexible = villageBooked + coxhoeLockedOnBus1;
  var remainingVillageSeats = Math.max(0, Math.min(bus1PublicCap - bus1NonFlexible, remainingCoxhoeSeats));
  var remainingReservedSeats = Math.max(0, totalReservedCap - reservedBooked);

  return {
    buses: buses,
    bus1: bus1,
    totalCap: totalCap,
    bus1PublicCap: bus1PublicCap,
    totalPublicCap: totalPublicCap,
    totalReservedCap: totalReservedCap,
    villageBooked: villageBooked,
    coxhoeBooked: coxhoeBooked,
    totalPublicBooked: totalPublicBooked,
    reservedBooked: reservedBooked,
    remainingVillageSeats: remainingVillageSeats,
    remainingCoxhoeSeats: remainingCoxhoeSeats,
    remainingReservedSeats: remainingReservedSeats
  };
}

function getAllStopsForMatch(match) {
  var buses = (match && Array.isArray(match.buses) && match.buses.length > 0) ? match.buses : createDefaultHomeMatchBuses("Premier League");
  var seen = {};
  var out = [];
  buses.forEach(function(b) {
    (b.stops && b.stops.length > 0 ? b.stops : DEFAULT_STOPS).forEach(function(s) {
      if (!s || !s.name) return;
      var k = s.name.trim().toLowerCase();
      if (!seen[k]) {
        seen[k] = true;
        out.push(s);
      }
    });
  });
  return out.length > 0 ? out : DEFAULT_STOPS;
}

function healOrphanedPassengerBookings() {
  if (!appState || !appState.homeMatches || !appState.bookings) return;
  var fixedCount = 0;

  appState.homeMatches.forEach(function(match) {
    if (!match.buses || match.buses.length === 0) return;
    var allValidStops = getAllStopsForMatch(match).map(function(s) { return s.name.trim().toLowerCase(); });
    if (allValidStops.length === 0) return;

    var matchBookings = appState.bookings.filter(function(b) {
      return String(b.matchId) === String(match.id);
    });

    matchBookings.forEach(function(b) {
      var cleanBookingStop = b.stop ? b.stop.split("(")[0].trim().toLowerCase() : "";
      if (allValidStops.indexOf(cleanBookingStop) === -1) {
        b.stop = getAllStopsForMatch(match)[0].name;
        fixedCount++;
      }
    });
  });

  if (fixedCount > 0) saveState();
}

window.renderAdminBusesTool = function() {
  healOrphanedPassengerBookings();

  var matchSelect = document.getElementById("admin-bus-match-select");
  var busesContainer = document.getElementById("admin-match-buses-container");
  if (!matchSelect || !busesContainer) return;

  var currentVal = matchSelect.value || appState.selectedHomeMatchId;
  matchSelect.innerHTML = "";

  var upcomingMatches = getUpcomingHomeMatches();
  var archivedMatches = (appState.homeMatches || []).filter(function(m) { return !isHomeMatchUpcoming(m); });

  var appendMatchOption = function(parentEl, m, isArchived) {
    var opt = document.createElement("option");
    opt.value = m.id;
    var statusTag = isArchived ? "📦 Archived" : ((m.bookingStatus === "open") ? "🟢 Open" : "⚪ Draft");
    var compTag = m.competition ? (" • " + m.competition) : "";
    opt.textContent = m.opponent + " (H)" + compTag + " • " + m.date + " [" + statusTag + "]";
    if (String(m.id) === String(currentVal)) opt.selected = true;
    parentEl.appendChild(opt);
  };

  if (upcomingMatches.length > 0) {
    var upGroup = document.createElement("optgroup");
    upGroup.label = "Upcoming Home Fixtures";
    upcomingMatches.forEach(function(m) { appendMatchOption(upGroup, m, false); });
    matchSelect.appendChild(upGroup);
  }

  if (archivedMatches.length > 0) {
    var archGroup = document.createElement("optgroup");
    archGroup.label = "Archived Past Fixtures (Records)";
    archivedMatches.slice().reverse().forEach(function(m) { appendMatchOption(archGroup, m, true); });
    matchSelect.appendChild(archGroup);
  }

  if (!matchSelect.value && upcomingMatches.length > 0) matchSelect.value = upcomingMatches[0].id;
  else if (!matchSelect.value && (appState.homeMatches || []).length > 0) matchSelect.value = appState.homeMatches[0].id;

  var selectedMatch = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(matchSelect.value); }) || upcomingMatches[0] || (appState.homeMatches || [])[0];
  if (!selectedMatch) {
    busesContainer.innerHTML = "<p class='text-xs text-muted'>No home fixtures available.</p>";
    return;
  }

  busesContainer.innerHTML = "";
  if (!selectedMatch.buses || selectedMatch.buses.length === 0) {
    selectedMatch.buses = createDefaultHomeMatchBuses(selectedMatch.competition);
  }

  var isOpen = (selectedMatch.bookingStatus === "open");
  var statusCard = 
    "<div id='admin-staging-status-box' style='background:#0f172a; border:1px solid #334155; border-left:3px solid " + (isOpen ? "var(--green)" : "var(--safc-gold)") + "; padding:10px; border-radius:6px; margin-bottom:10px;'>" +
      "<div style='display:flex; justify-content:space-between; align-items:center;'>" +
        "<div><strong style='font-size:11px;'>Booking Status:</strong> <span style='display:inline-block; padding:2px 8px; border-radius:999px; font-size:10px; font-weight:700; background:" + (isOpen ? "#065f46; color:#34d399;" : "#334155; color:#94a3b8;") + "'>" + (isOpen ? "🟢 OPEN FOR BOOKING" : "⚪ DRAFT (Closed)") + "</span></div>" +
        "<button class='btn btn-outline btn-sm' style='font-size:10px; padding:3px 8px;' onclick='window.adminToggleBookingStatus(\"" + selectedMatch.id + "\")'>" + (isOpen ? "Switch to Draft ⚪" : "Open for Booking 🟢") + "</button>" +
      "</div>" +
      "<div style='font-size:10px; color:#94a3b8; margin-top:4px;'>" + (isOpen ? "✓ Members can view and book coach seats for this fixture." : "Members cannot book travel while set to Draft.") + "</div>" +
    "</div>";
  busesContainer.insertAdjacentHTML("beforeend", statusCard);

  selectedMatch.buses.forEach(function(bus, idx) {
    if (!bus.busId) bus.busId = idx + 1;
    var reservedSeats = getBusReservedCapacity(bus);
    var publicCap = getBusPublicCapacity(bus);
    var card = document.createElement("div");
    card.className = "admin-card mt-2";
    
    var stopsHtml = "";
    (bus.stops || DEFAULT_STOPS).forEach(function(s, sIdx) {
      stopsHtml += 
        "<div style='display:flex; gap:6px; margin-bottom:6px;'>" +
          "<input type='text' class='form-input' autocomplete='off' style='flex:2; padding:4px 6px; font-size:11px;' value='" + s.name + "' onchange='window.updateBusStopField(\"" + selectedMatch.id + "\", " + idx + ", " + sIdx + ", \"name\", this.value)'>" +
          "<input type='text' class='form-input' autocomplete='off' style='flex:1; padding:4px 6px; font-size:11px;' value='" + s.time + "' onchange='window.updateBusStopField(\"" + selectedMatch.id + "\", " + idx + ", " + sIdx + ", \"time\", this.value)'>" +
          "<button class='btn btn-outline btn-sm' style='padding:2px 8px; color:#ef4444; border-color:#ef4444;' onclick='window.deleteStopFromBus(\"" + selectedMatch.id + "\", " + idx + ", " + sIdx + ")'>✕</button>" +
        "</div>";
    });

    var routeBadge = (idx === 0)
      ? "<span style='font-size:9px; color:var(--green); font-weight:700;'>All Villages + Coxhoe</span>"
      : "<span style='font-size:9px; color:var(--safc-gold); font-weight:700;'>Coxhoe Pick-up Only</span>";

    card.innerHTML = 
      "<div class='flex-between'>" +
        "<div><strong style='color:var(--safc-gold); font-size:12px;'>🚌 Coach #" + (idx + 1) + ": " + bus.title + "</strong> " + (bus.isFreeBus ? "<span class='badge-gold' style='background:var(--green); color:#000; margin-left:4px;'>FREE</span>" : "") + "<div>" + routeBadge + " • Public Capacity: <strong>" + publicCap + "</strong></div></div>" +
        (selectedMatch.buses.length > 1 ? "<button class='btn btn-outline btn-sm' style='padding:2px 6px; font-size:9px; color:#ef4444; border-color:#ef4444;' onclick='window.adminRemoveBus(\"" + selectedMatch.id + "\", " + idx + ")'>Remove Bus</button>" : "") +
      "</div>" +
      "<div class='form-group mt-2'><label class='form-label'>Bus Name (Title)</label><input type='text' class='form-input' autocomplete='off' value='" + bus.title + "' onchange='window.updateBusField(\"" + selectedMatch.id + "\", " + idx + ", \"title\", this.value)' /></div>" +
      "<div class='form-group'><label class='form-label'>Subtitle / Route Note</label><input type='text' class='form-input' autocomplete='off' value='" + bus.subtitle + "' onchange='window.updateBusField(\"" + selectedMatch.id + "\", " + idx + ", \"subtitle\", this.value)' /></div>" +
      "<div style='display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin-bottom:8px;'>" +
        "<div><label class='form-label'>Capacity</label><input type='number' class='form-input' min='10' max='85' value='" + bus.capacity + "' onchange='window.updateBusField(\"" + selectedMatch.id + "\", " + idx + ", \"capacity\", parseInt(this.value, 10)||53)' /></div>" +
        "<div><label class='form-label'>Adult Fare (£)</label><input type='number' class='form-input' step='0.50' value='" + bus.adultFare + "' onchange='window.updateBusField(\"" + selectedMatch.id + "\", " + idx + ", \"adultFare\", parseFloat(this.value)||12)' /></div>" +
        "<div><label class='form-label'>Junior Fare (£)</label><input type='number' class='form-input' step='0.50' value='" + bus.juniorFare + "' onchange='window.updateBusField(\"" + selectedMatch.id + "\", " + idx + ", \"juniorFare\", parseFloat(this.value)||8)' /></div>" +
      "</div>" +
      "<div style='background:#0f172a; padding:8px; border-radius:6px; border:1px solid #334155; margin-bottom:8px;'>" +
        "<div style='display:grid; grid-template-columns:1fr 1fr; gap:8px; align-items:center; margin-bottom:6px;'>" +
          "<div><label class='form-label' style='font-size:9px;'>Admin Reserved Seats</label><input type='number' class='form-input' min='0' max='" + (bus.capacity || 53) + "' value='" + reservedSeats + "' style='padding:4px 6px; font-size:11px;' onchange='window.updateBusField(\"" + selectedMatch.id + "\", " + idx + ", \"adminReservedSeats\", Math.max(0, parseInt(this.value, 10)||0))' /></div>" +
          "<label style='display:flex; align-items:center; gap:6px; font-size:10px; color:#e2e8f0; cursor:pointer; margin-top:12px;'>" +
            "<input type='checkbox' " + (bus.reservedSeatsFree ? "checked" : "") + " onchange='window.updateBusField(\"" + selectedMatch.id + "\", " + idx + ", \"reservedSeatsFree\", !!this.checked)' />" +
            "<span>Reserved seats are Free</span>" +
          "</label>" +
        "</div>" +
        "<label style='display:flex; align-items:center; gap:8px; font-size:11px; color:var(--green); font-weight:700; cursor:pointer; border-top:1px solid #1e293b; padding-top:6px;'>" +
          "<input type='checkbox' " + (bus.isFreeBus ? "checked" : "") + " onchange='window.updateBusField(\"" + selectedMatch.id + "\", " + idx + ", \"isFreeBus\", !!this.checked)' />" +
          "<span>🎉 Free Bus (Member Reward — £0 Bypass)</span>" +
        "</label>" +
      "</div>" +
      "<div style='border-top:1px solid #334155; padding-top:8px;'>" +
        "<div class='flex-between mb-2'><label class='form-label' style='margin-bottom:0;'>Timetable Stops for " + bus.title + "</label><button class='btn btn-outline btn-sm' style='padding:2px 8px; font-size:9px;' onclick='window.addStopToBus(\"" + selectedMatch.id + "\", " + idx + ")'>+ Add Stop</button></div>" +
        "<div>" + stopsHtml + "</div>" +
      "</div>";

    busesContainer.appendChild(card);
  });

  renderAdminAllocationPreviewForMatch(selectedMatch);
  renderAdminManifestForMatch(selectedMatch);
};

window.adminToggleBookingStatus = function(matchId) {
  var match = appState.homeMatches.find(function(m) { return String(m.id) === String(matchId); });
  if (!match) return;
  match.bookingStatus = (match.bookingStatus === "open") ? "draft" : "open";
  saveState();
  window.pushMasterStateToCloud();

  var isOpen = (match.bookingStatus === "open");
  window.sendBackgroundPushNotification({
    channel: "homeBusOpenClose",
    title: isOpen ? "🚌 Home Bus Now Open: " + match.opponent + " (H)" : "🚌 Home Bus Closed: " + match.opponent + " (H)",
    body: isOpen
      ? "Branch coach seats are now open for Sunderland vs " + match.opponent + " on " + match.date + "."
      : "Coach bookings for Sunderland vs " + match.opponent + " are now closed.",
    targetTab: "view-travel",
    targetMemberName: null,
    excludeMemberName: null
  });

  window.renderAdminBusesTool();
  window.renderBusBookingView();
};

window.updateBusField = function(matchId, busIdx, field, val) {
  var match = appState.homeMatches.find(function(m) { return String(m.id) === String(matchId); });
  if (match && match.buses && match.buses[busIdx]) {
    match.buses[busIdx][field] = val;
    saveState();
    window.renderAdminBusesTool();
    renderBusBookingView();
    renderHUDView();
  }
};

window.updateBusStopField = function(matchId, busIdx, stopIdx, field, val) {
  var match = appState.homeMatches.find(function(m) { return String(m.id) === String(matchId); });
  if (match && match.buses && match.buses[busIdx] && match.buses[busIdx].stops && match.buses[busIdx].stops[stopIdx]) {
    var oldVal = match.buses[busIdx].stops[stopIdx][field];
    match.buses[busIdx].stops[stopIdx][field] = val;

    if (field === "name" && oldVal && oldVal.trim() !== val.trim()) {
      var oldClean = oldVal.split("(")[0].trim().toLowerCase();
      var targetBusId = match.buses[busIdx].busId || (busIdx + 1);

      appState.bookings.forEach(function(b) {
        if (String(b.matchId) === String(matchId) && (b.busId || 1) === targetBusId && b.stop) {
          var bookingClean = b.stop.split("(")[0].trim().toLowerCase();
          if (bookingClean === oldClean) b.stop = val.trim();
        }
      });
    }

    saveState();
    renderBusBookingView();
    renderAdminManifestForMatch(match);
  }
};

window.addStopToBus = function(matchId, busIdx) {
  var match = appState.homeMatches.find(function(m) { return String(m.id) === String(matchId); });
  if (match && match.buses && match.buses[busIdx]) {
    if (!match.buses[busIdx].stops) match.buses[busIdx].stops = JSON.parse(JSON.stringify(DEFAULT_STOPS));
    match.buses[busIdx].stops.push({ id: Date.now(), name: "New Village Stop", time: "12:30" });
    saveState();
    window.renderAdminBusesTool();
    renderBusBookingView();
  }
};

window.deleteStopFromBus = function(matchId, busIdx, stopIdx) {
  var match = appState.homeMatches.find(function(m) { return String(m.id) === String(matchId); });
  if (!match || !match.buses || !match.buses[busIdx] || !match.buses[busIdx].stops) return;

  var stops = match.buses[busIdx].stops;
  if (stops.length <= 1) {
    alert("⚠️ A bus must have at least one pickup stop.");
    return;
  }

  var deletedStop = stops[stopIdx];
  var deletedStopName = deletedStop.name.split("(")[0].trim().toLowerCase();
  stops.splice(stopIdx, 1);

  var replacementStop = stops[0].name;
  var targetBusId = match.buses[busIdx].busId || (busIdx + 1);
  var count = 0;

  appState.bookings.forEach(function(b) {
    if (String(b.matchId) === String(matchId) && (b.busId || 1) === targetBusId && b.stop) {
      if (b.stop.split("(")[0].trim().toLowerCase() === deletedStopName) {
        b.stop = replacementStop;
        count++;
      }
    }
  });

  saveState();
  window.renderAdminBusesTool();
  renderBusBookingView();
  if (count > 0) alert("✓ Stop removed. " + count + " passenger(s) reassigned to '" + replacementStop + "'.");
};

window.adminAddBusToSelectedMatch = function() {
  var matchSelect = document.getElementById("admin-bus-match-select");
  var matchId = matchSelect ? matchSelect.value : appState.selectedHomeMatchId;
  var match = appState.homeMatches.find(function(m) { return String(m.id) === String(matchId); });
  if (!match) return;

  var newIndex = (match.buses || []).length + 1;
  var coxhoeOnlyStops = [{ id: 1, name: "Coxhoe Londis Shop", time: "12:30" }];
  match.buses.push({
    busId: newIndex,
    title: "Bus " + newIndex + " (Coxhoe Express)",
    subtitle: "Coxhoe Pick-up Only • Stadium of Light",
    capacity: 53,
    adminReservedSeats: 0,
    reservedSeatsFree: false,
    adultFare: 12.00,
    juniorFare: 8.00,
    isFreeBus: false,
    stops: coxhoeOnlyStops
  });

  saveState();
  window.renderAdminBusesTool();
  renderBusBookingView();
  alert("✓ Bus " + newIndex + " (Coxhoe Pick-up Only) added to fleet.");
};

window.adminRemoveBus = function(matchId, busIdx) {
  var match = appState.homeMatches.find(function(m) { return String(m.id) === String(matchId); });
  if (!match || !match.buses || match.buses.length <= 1) return;

  if (confirm("Remove this bus from Sunderland vs " + match.opponent + "?")) {
    var removedBusId = match.buses[busIdx].busId || (busIdx + 1);
    match.buses.splice(busIdx, 1);
    // Reassign any passengers on the removed bus back to Bus 1
    (appState.bookings || []).forEach(function(b) {
      if (String(b.matchId) === String(matchId) && String(b.busId) === String(removedBusId)) {
        b.busId = match.buses[0].busId || 1;
        b.manualBusOverride = false;
      }
    });
    saveState();
    window.renderAdminBusesTool();
    renderBusBookingView();
  }
};

function renderAdminAllocationPreviewForMatch(match) {
  var summaryBox = document.getElementById("admin-allocation-status-summary");
  if (!summaryBox) return;

  var stats = getMatchPoolCapacityStats(match);
  var perBusLines = stats.buses.map(function(b, idx) {
    var bId = b.busId || (idx + 1);
    var assigned = (appState.bookings || []).filter(function(bk) {
      return String(bk.matchId) === String(match.id) && String(bk.busId || 1) === String(bId);
    }).reduce(function(sum, bk) { return sum + ((bk.adults || 0) + (bk.juniors || 0) || 1); }, 0);
    var pubCap = getBusPublicCapacity(b);
    var resCap = getBusReservedCapacity(b);
    return "• <strong>Bus #" + bId + "</strong> (" + (idx === 0 ? "Villages + Coxhoe" : "Coxhoe Only") + "): <strong>" + assigned + " / " + pubCap + " Public</strong>" + (resCap > 0 ? " + " + resCap + " Admin Reserved (" + (b.reservedSeatsFree ? "Free" : "Paid") + ")" : "") + (b.isFreeBus ? " • <span style='color:var(--green); font-weight:800;'>FREE BUS</span>" : "");
  }).join("<br>");

  summaryBox.innerHTML = 
    "<div class='flex-between'><strong>Match: Sunderland vs " + match.opponent + "</strong><span style='color:var(--green); font-weight:800; font-size:10px;'>" + (match.autoAllocatedAt24h ? "✓ Allocated" : "🟢 Auto-Scheduled T-24h") + "</span></div>" +
    "<div style='background:#1e293b; padding:8px; border-radius:6px; margin-top:6px; font-size:10px; line-height:1.6;'>" +
      "• Pool Bookings: <strong>" + stats.totalPublicBooked + " / " + stats.totalPublicCap + " Public Seats</strong> (" + stats.villageBooked + " Village, " + stats.coxhoeBooked + " Coxhoe)<br>" +
      "• Admin Reserved Seats: <strong>" + stats.reservedBooked + " / " + stats.totalReservedCap + " Used</strong><br>" +
      perBusLines +
    "</div>";
}

// Smart Home Bus Allocator:
// 0. Preserve manualBusOverride bookings first
// 1. Assign non-Coxhoe village pick-ups (Cassop, Q'Hill, Kelloe, etc.) to Bus 1 first
// 2. Keep linked family members (bookedBy / friendsAndFamily parent-child) on the same bus wherever possible
// 3. Assign Coxhoe pick-ups by busPreference while seats remain, overflowing remaining Coxhoe members to available buses
window.runSmartBusAllocator = async function(matchId, opts) {
  opts = opts || {};
  var match = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(matchId); });
  if (!match) return { allocatedCount: 0, notifiedCount: 0 };

  var buses = (match.buses && match.buses.length > 0) ? match.buses : createDefaultHomeMatchBuses(match.competition);
  buses.forEach(function(b, idx) { if (!b.busId) b.busId = idx + 1; });

  var bus1Id = buses[0].busId || 1;
  var remainingPublic = {};
  var remainingTotal = {};
  buses.forEach(function(b) {
    remainingPublic[String(b.busId)] = getBusPublicCapacity(b);
    remainingTotal[String(b.busId)] = parseInt(b.capacity, 10) || 53;
  });

  var matchBookings = (appState.bookings || []).filter(function(b) {
    return b && String(b.matchId) === String(match.id);
  });
  if (matchBookings.length === 0) {
    return { allocatedCount: 0, notifiedCount: 0 };
  }

  var seatsFor = function(b) {
    var s = (b.adults || 0) + (b.juniors || 0);
    return s > 0 ? s : 1;
  };

  var consumeSeat = function(busId, count, isReserved) {
    var key = String(busId);
    if (remainingTotal[key] !== undefined) remainingTotal[key] = Math.max(0, remainingTotal[key] - count);
    if (!isReserved && remainingPublic[key] !== undefined) {
      remainingPublic[key] = Math.max(0, remainingPublic[key] - count);
    }
  };

  var hasBusSpace = function(busId, count, isReserved) {
    var key = String(busId);
    if (isReserved) return (remainingTotal[key] || 0) >= count;
    return (remainingPublic[key] || 0) >= count;
  };

  // Step 0: Lock manually reassigned bookings so allocator never overwrites manualBusOverride
  var dynamicBookings = [];
  matchBookings.forEach(function(b) {
    if (b.manualBusOverride) {
      var assigned = b.busId || bus1Id;
      if (!buses.some(function(bus) { return String(bus.busId) === String(assigned); })) {
        assigned = bus1Id;
        b.busId = bus1Id;
      }
      consumeSeat(assigned, seatsFor(b), !!b.isAdminReserved);
    } else {
      dynamicBookings.push(b);
    }
  });

  // Build family/party groups so linked family members (parent + U18 child, or same bookedBy) stay together
  var findFamilyGroupKey = function(booking) {
    var pName = String(booking.name || "").toLowerCase();
    var booker = String(booking.bookedBy || booking.name || "").toLowerCase();
    // Check if this passenger is linked as Parent/Child in friendsAndFamily with another booked passenger
    var fnfLink = (appState.friendsAndFamily || []).find(function(f) {
      var isFam = f && f.status === "approved" && (f.relation === "Child" || f.relation === "Parent" || f.relation === "Son" || f.relation === "Daughter" || f.type === "Child");
      if (!isFam) return false;
      var o = String(f.owner || "").toLowerCase();
      var t = String(f.targetName || "").toLowerCase();
      return o === pName || t === pName;
    });
    if (fnfLink) {
      var pair = [String(fnfLink.owner || "").toLowerCase(), String(fnfLink.targetName || "").toLowerCase()].sort();
      return "fam:" + pair.join("|");
    }
    return "booker:" + booker;
  };

  var groupMap = {};
  var groups = [];
  dynamicBookings.forEach(function(b) {
    var key = findFamilyGroupKey(b);
    if (!groupMap[key]) {
      groupMap[key] = { key: key, bookings: [], totalSeats: 0, hasVillage: false, prefBusId: null, isReserved: !!b.isAdminReserved };
      groups.push(groupMap[key]);
    }
    var grp = groupMap[key];
    grp.bookings.push(b);
    grp.totalSeats += seatsFor(b);
    if (!isCoxhoePickup(b.stop)) grp.hasVillage = true;
    if (b.isAdminReserved) grp.isReserved = true;
    if (!grp.prefBusId && b.busPreference && b.busPreference !== "none") {
      grp.prefBusId = String(b.busPreference);
    }
  });

  var assignGroupToBus = function(grp, busId) {
    grp.bookings.forEach(function(b) {
      b.busId = Number(busId) || busId;
      consumeSeat(busId, seatsFor(b), !!b.isAdminReserved);
    });
  };

  var assignGroupWithFallback = function(grp, candidateBusIds) {
    // Try keeping the entire family group together on the first candidate bus with enough space
    for (var i = 0; i < candidateBusIds.length; i++) {
      var cId = candidateBusIds[i];
      if (hasBusSpace(cId, grp.totalSeats, grp.isReserved)) {
        assignGroupToBus(grp, cId);
        return;
      }
    }
    // Fallback: place individual bookings into the first candidate bus with room
    grp.bookings.forEach(function(b) {
      var s = seatsFor(b);
      var placed = false;
      for (var j = 0; j < candidateBusIds.length; j++) {
        var cId = candidateBusIds[j];
        if (hasBusSpace(cId, s, !!b.isAdminReserved)) {
          b.busId = Number(cId) || cId;
          consumeSeat(cId, s, !!b.isAdminReserved);
          placed = true;
          break;
        }
      }
      if (!placed) {
        var fallbackId = candidateBusIds[0] || bus1Id;
        b.busId = Number(fallbackId) || fallbackId;
        consumeSeat(fallbackId, s, !!b.isAdminReserved);
      }
    });
  };

  var allBusIds = buses.map(function(b) { return String(b.busId); });

  // Step 1: Village groups (non-Coxhoe pick-ups) ALWAYS go to Bus 1 first
  var villageGroups = groups.filter(function(g) { return g.hasVillage; });
  villageGroups.forEach(function(grp) {
    assignGroupToBus(grp, bus1Id);
  });

  // Step 2: Coxhoe groups WITH an explicit bus preference (Bus 1 or Bus 2)
  var coxhoePrefGroups = groups.filter(function(g) { return !g.hasVillage && g.prefBusId; });
  coxhoePrefGroups.forEach(function(grp) {
    var order = [];
    if (allBusIds.indexOf(grp.prefBusId) !== -1) order.push(grp.prefBusId);
    allBusIds.forEach(function(id) { if (order.indexOf(id) === -1) order.push(id); });
    assignGroupWithFallback(grp, order);
  });

  // Step 3: Coxhoe groups with No Preference -> fill available buses (preferring Bus 2 for overflow/balance when Bus 1 is full or multi-bus)
  var coxhoeNoPrefGroups = groups.filter(function(g) { return !g.hasVillage && !g.prefBusId; });
  coxhoeNoPrefGroups.forEach(function(grp) {
    // Prefer Bus 1 while it has space, overflow automatically to Bus 2+ when Bus 1 is full
    assignGroupWithFallback(grp, allBusIds);
  });

  match.lastAllocatedAt = new Date().toISOString();
  if (opts.isAuto) {
    match.autoAllocatedAt24h = match.lastAllocatedAt;
  }

  saveLocalCacheOnly();
  if (!opts.skipCloudPush) {
    await window.pushMasterStateToCloud();
  }

  var notifiedMembers = {};
  var notifiedCount = 0;
  if (!opts.silent) {
    matchBookings.forEach(function(b) {
      var recipient = b.bookedBy || b.name;
      if (!recipient || notifiedMembers[recipient]) return;
      notifiedMembers[recipient] = true;

      var stopText = getDynamicStopDisplay(match.id, b.busId, b.stop);
      window.sendBackgroundPushNotification({
        channel: "busConfirmed",
        title: "✅ Bus Confirmed: " + match.opponent + " (H)",
        body: "You are confirmed on Bus #" + (b.busId || 1) + ". Pickup: " + stopText + ".",
        targetTab: "view-travel",
        targetMemberName: recipient
      });
      notifiedCount++;
    });
  }

  return { allocatedCount: matchBookings.length, notifiedCount: notifiedCount };
};

window.checkAuto24HourBusAllocations = async function(nowMs) {
  var now = (typeof nowMs === "number") ? nowMs : Date.now();
  var twentyFourHoursMs = 24 * 60 * 60 * 1000;
  var upcoming = getUpcomingHomeMatches();
  var ranAny = false;

  for (var i = 0; i < upcoming.length; i++) {
    var m = upcoming[i];
    if (m.autoAllocatedAt24h) continue;
    var kickoff = getHomeMatchTimestamp(m);
    if (isNaN(kickoff)) continue;
    var msUntilKickoff = kickoff - now;
    if (msUntilKickoff <= twentyFourHoursMs && msUntilKickoff > -(3 * 60 * 60 * 1000)) {
      var hasBookings = (appState.bookings || []).some(function(b) { return b && String(b.matchId) === String(m.id); });
      if (hasBookings) {
        await window.runSmartBusAllocator(m.id, { isAuto: true });
        ranAny = true;
      }
    }
  }
  return ranAny;
};

window.adminRunAllocationBackup = async function() {
  var matchSelect = document.getElementById("admin-bus-match-select");
  var mId = matchSelect ? matchSelect.value : appState.selectedHomeMatchId;
  var match = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(mId); }) || getUpcomingHomeMatches()[0] || appState.homeMatches[0];
  if (!match) return;

  var matchBookings = (appState.bookings || []).filter(function(b) { return String(b.matchId) === String(match.id); });
  if (matchBookings.length === 0) {
    alert("⚡ Allocator executed, but no passengers are booked on " + match.opponent + " (H) yet.");
    return;
  }

  var res = await window.runSmartBusAllocator(match.id, { isManual: true });
  window.renderAdminBusesTool();
  renderBusBookingView();
  alert("⚡ Bus allocator completed for " + match.opponent + " (H)! " + res.allocatedCount + " booking(s) assigned and confirmation sent to " + res.notifiedCount + " member(s).");
};

window.adminReassignBookingBus = async function(bookingId, newBusId) {
  var booking = (appState.bookings || []).find(function(b) { return String(b.id) === String(bookingId); });
  if (!booking) return false;

  var match = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(booking.matchId); });
  var targetBusNum = parseInt(newBusId, 10) || 1;
  var prevBusNum = parseInt(booking.busId, 10) || 1;

  if (prevBusNum === targetBusNum) return true;

  var targetBusObj = (match && Array.isArray(match.buses))
    ? match.buses.find(function(b, idx) { return String(b.busId || (idx + 1)) === String(targetBusNum); })
    : null;
  var busLabel = (targetBusObj && targetBusObj.title) ? targetBusObj.title : ("Bus " + targetBusNum);

  // 1. Capacity Enforcement: block move if target bus is already at full capacity
  if (targetBusObj) {
    var totalCap = parseInt(targetBusObj.capacity, 10);
    if (isNaN(totalCap) || totalCap <= 0) totalCap = 53;

    var currentOccupied = 0;
    (appState.bookings || []).forEach(function(b) {
      if (!b || String(b.matchId) !== String(booking.matchId)) return;
      if (String(b.id) === String(booking.id)) return;
      if ((parseInt(b.busId, 10) || 1) === targetBusNum) {
        var seats = (b.adults || 0) + (b.juniors || 0);
        currentOccupied += (seats > 0 ? seats : 1);
      }
    });

    var movingSeats = ((booking.adults || 0) + (booking.juniors || 0)) || 1;
    if (currentOccupied + movingSeats > totalCap) {
      alert("Cannot move passenger: " + busLabel + " is at full capacity (" + currentOccupied + "/" + totalCap + ").");
      if (match) window.filterAdminManifest(match);
      return false;
    }
  }

  // 2. U18 Family Separation Safeguarding Warning
  var sameMatchBookings = (appState.bookings || []).filter(function(b) {
    return b && String(b.matchId) === String(booking.matchId) && String(b.id) !== String(booking.id);
  });

  var isBookingU18 = function(bk) {
    if (!bk) return false;
    var uRec = (appState.users || []).find(function(u) {
      return u && u.name && bk.name && u.name.trim().toLowerCase() === bk.name.trim().toLowerCase();
    });
    if (uRec && isMemberUnder18(uRec)) return true;
    return (bk.juniors || 0) > 0 && (bk.adults || 0) === 0;
  };

  var separation = null;
  var movingLower = String(booking.name || "").trim().toLowerCase();

  if (isBookingU18(booking)) {
    // Moving a U18 child: check if their linked adult/guardian is booked on this match on a different bus
    var guardianName = (typeof getLinkedGuardianForMemberName === "function" ? getLinkedGuardianForMemberName(booking.name) : null) || booking.bookedBy;
    if (guardianName && guardianName.trim().toLowerCase() !== movingLower) {
      var adultBooking = sameMatchBookings.find(function(other) {
        return other.name && other.name.trim().toLowerCase() === guardianName.trim().toLowerCase();
      });
      if (adultBooking && (parseInt(adultBooking.busId, 10) || 1) !== targetBusNum) {
        separation = { childName: booking.name, adultName: adultBooking.name };
      }
    }
  } else {
    // Moving an adult: check if any linked U18 child is booked on this match on a different bus
    var separatedChild = sameMatchBookings.find(function(other) {
      if (!isBookingU18(other)) return false;
      var otherGuardian = (typeof getLinkedGuardianForMemberName === "function" ? getLinkedGuardianForMemberName(other.name) : null) || other.bookedBy;
      var isLinkedToAdult = otherGuardian && otherGuardian.trim().toLowerCase() === movingLower;
      return isLinkedToAdult && (parseInt(other.busId, 10) || 1) !== targetBusNum;
    });
    if (separatedChild) {
      separation = { childName: separatedChild.name, adultName: booking.name };
    }
  }

  if (separation) {
    var proceed = confirm("⚠️ Safeguarding Warning: Moving " + booking.name + " will separate U18 member " + separation.childName + " from their linked adult " + separation.adultName + ". Are you sure you want to continue?");
    if (!proceed) {
      if (match) window.filterAdminManifest(match);
      return false;
    }
  }

  booking.busId = targetBusNum;
  booking.manualBusOverride = true;

  saveLocalCacheOnly();
  await window.pushMasterStateToCloud();

  if (sbClient) {
    sbClient.from("bus_bookings").update({ bus_id: booking.busId }).eq("id", booking.id).then(function() {});
  }

  window.sendBackgroundPushNotification({
    channel: "busConfirmed",
    title: "🚌 Bus Assignment Updated: " + (match ? match.opponent + " (H)" : "Matchday Coach"),
    body: booking.name + " has been moved to Bus #" + targetBusNum + " (" + busLabel + ").",
    targetTab: "view-travel",
    targetMemberName: booking.bookedBy || booking.name
  });

  if (match) {
    renderAdminAllocationPreviewForMatch(match);
    window.filterAdminManifest(match);
  }
  renderBusBookingView();
  return true;
};

// --- OFFLINE DOOR CHECK-IN QUEUE ---
window._offlineBoardingQueue = JSON.parse(localStorage.getItem("safc_boarding_queue") || "[]");

function updateManifestSyncIndicator() {
  var ind = document.getElementById("manifest-sync-indicator");
  if (!ind) return;
  var qLen = (window._offlineBoardingQueue || []).length;
  if (!navigator.onLine) {
    ind.style.color = "#f87171";
    ind.innerHTML = "⚠️ Offline Door Mode (" + qLen + " action" + (qLen === 1 ? "" : "s") + " queued)";
  } else if (qLen > 0) {
    ind.style.color = "var(--safc-gold)";
    ind.innerHTML = "⏳ Syncing " + qLen + " queued check-in" + (qLen === 1 ? "" : "s") + "...";
  } else {
    ind.style.color = "var(--green)";
    ind.innerHTML = "● Cloud Connected (Realtime Sync)";
  }
}

window.flushOfflineBoardingQueue = async function() {
  if (!navigator.onLine || !sbClient || !window._offlineBoardingQueue || window._offlineBoardingQueue.length === 0) {
    updateManifestSyncIndicator();
    return;
  }

  var queue = window._offlineBoardingQueue.slice();
  while (queue.length > 0) {
    var item = queue[0];
    try {
      var res = await sbClient.from("bus_bookings").update({ boarded: item.boarded }).eq("id", item.id);
      if (res.error) throw res.error;
      queue.shift();
      window._offlineBoardingQueue = queue;
      localStorage.setItem("safc_boarding_queue", JSON.stringify(queue));
      updateManifestSyncIndicator();
    } catch (err) {
      break;
    }
  }
  updateManifestSyncIndicator();
};

window.addEventListener("online", function() { updateManifestSyncIndicator(); window.flushOfflineBoardingQueue(); });
window.addEventListener("offline", function() { updateManifestSyncIndicator(); });

function populateManifestStopFilter(match) {
  var stopSelect = document.getElementById("manifest-stop-filter");
  if (!stopSelect) return;
  var currentVal = stopSelect.value || "ALL";

  var stops = getAllStopsForMatch(match).map(function(s) { return s.name.trim(); });

  stopSelect.innerHTML = "<option value='ALL'>All Pickup Stops</option>";
  stops.forEach(function(stName) {
    var opt = document.createElement("option");
    opt.value = stName;
    opt.textContent = stName;
    if (stName === currentVal) opt.selected = true;
    stopSelect.appendChild(opt);
  });
}

function renderAdminManifestForMatch(match) {
  if (!match) {
    var matchSelect = document.getElementById("admin-bus-match-select");
    var mId = matchSelect ? matchSelect.value : appState.selectedHomeMatchId;
    match = appState.homeMatches.find(function(m) { return String(m.id) === String(mId); }) || appState.homeMatches[0];
  }
  if (!match) return;

  populateManifestStopFilter(match);
  window.filterAdminManifest(match);
}

window.filterAdminManifest = function(match) {
  if (!match) {
    var matchSelect = document.getElementById("admin-bus-match-select");
    var mId = matchSelect ? matchSelect.value : appState.selectedHomeMatchId;
    match = appState.homeMatches.find(function(m) { return String(m.id) === String(mId); }) || appState.homeMatches[0];
  }
  if (!match) return;

  var container = document.getElementById("admin-manifest-summary");
  if (!container) return;

  updateManifestSyncIndicator();

  var searchInput = document.getElementById("manifest-search-input");
  var stopFilter = document.getElementById("manifest-stop-filter");
  var statusFilter = document.getElementById("manifest-status-filter");

  var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  var selectedStop = stopFilter ? stopFilter.value : "ALL";
  var selectedStatus = statusFilter ? statusFilter.value : "UNBOARDED";

  var matchBookings = appState.bookings.filter(function(b) { return String(b.matchId) === String(match.id); });
  var totalPassengers = 0;
  var boardedCount = 0;

  matchBookings.forEach(function(b) {
    var count = (b.adults || 0) + (b.juniors || 0);
    totalPassengers += count;
    if (b.boarded) boardedCount += count;
  });

  var totalCap = 0;
  var buses = (match.buses && match.buses.length > 0) ? match.buses : createDefaultHomeMatchBuses(match.competition);
  buses.forEach(function(b) { totalCap += (b.capacity || 53); });
  var unboardedCount = totalPassengers - boardedCount;

  var headerHtml = 
    "<div style='display:flex; justify-content:space-between; align-items:center; background:#1e293b; padding:6px 10px; border-radius:6px; font-size:11px; margin-bottom:8px; border:1px solid #334155;'>" +
      "<span>Total: <strong>" + totalPassengers + " / " + totalCap + "</strong></span>" +
      "<span style='color:var(--safc-gold); font-weight:800;'>✓ " + boardedCount + " Boarded</span>" +
      "<span style='color:" + (unboardedCount > 0 ? "#f87171" : "var(--green)") + "; font-weight:700;'>⏳ " + unboardedCount + " Awaiting</span>" +
    "</div>";

  var filtered = matchBookings.filter(function(b) {
    if (query && b.name.toLowerCase().indexOf(query) === -1) return false;
    if (selectedStop !== "ALL") {
      var cleanStop = b.stop ? b.stop.split("(")[0].trim().toLowerCase() : "";
      if (cleanStop !== selectedStop.toLowerCase()) return false;
    }
    if (selectedStatus === "UNBOARDED" && b.boarded) return false;
    if (selectedStatus === "BOARDED" && !b.boarded) return false;
    return true;
  });

  var listHtml = "";
  if (filtered.length === 0) {
    listHtml = "<div class='text-xs text-muted' style='text-align:center; padding:12px; background:#0f172a; border-radius:6px;'>No passengers match active filter.</div>";
  } else {
    filtered.forEach(function(b) {
      var seats = (b.adults || 0) + (b.juniors || 0);
      var currentBusId = b.busId || 1;
      var resolvedStop = getDynamicStopDisplay(match.id, currentBusId, b.stop);
      var prefLabel = (b.busPreference && b.busPreference !== "none") ? (" • Pref: Bus " + b.busPreference) : "";
      var manualBadge = b.manualBusOverride ? " <span style='font-size:9px; color:var(--safc-gold); font-weight:800;'>🔒 Manual</span>" : "";
      var reservedBadge = b.isAdminReserved ? " <span style='font-size:9px; color:#38bdf8; font-weight:800;'>🛡️ Reserved</span>" : "";

      var reassignHtml = "";
      if (buses.length > 1) {
        var busOpts = buses.map(function(busItem, idx) {
          var idVal = busItem.busId || (idx + 1);
          return "<option value='" + idVal + "' " + (String(idVal) === String(currentBusId) ? "selected" : "") + ">Bus " + idVal + "</option>";
        }).join("");
        reassignHtml =
          "<select class='form-select manifest-bus-reassign-select' aria-label='Assign bus for " + b.name + "' style='width:auto; padding:3px 6px; font-size:10px; background:#0f172a;' onchange='window.adminReassignBookingBus(" + b.id + ", this.value)'>" +
            busOpts +
          "</select>";
      }

      listHtml += 
        "<div style='display:flex; justify-content:space-between; align-items:center; gap:6px; background:" + (b.boarded ? "#064e3b22" : "#1e293b") + "; border:1px solid " + (b.boarded ? "#10b98155" : "#334155") + "; padding:7px 10px; border-radius:6px; margin-bottom:5px; font-size:11px;'>" +
          "<div style='flex:1; min-width:0;'>" +
            "<strong style='color:#fff; font-size:12px;'>" + b.name + "</strong> <span style='color:var(--safc-gold); font-size:10px;'>(" + seats + " seat" + (seats > 1 ? "s" : "") + ")</span>" + manualBadge + reservedBadge + "<br>" +
            "<span style='color:#94a3b8; font-size:10px;'>🚏 " + resolvedStop + " • Bus #" + currentBusId + prefLabel + "</span>" +
          "</div>" +
          "<div style='display:flex; align-items:center; gap:4px; flex-shrink:0;'>" +
            reassignHtml +
            "<button class='btn btn-sm " + (b.boarded ? "btn-outline" : "btn-gold") + "' style='padding:5px 8px; font-size:10px; min-width:74px; font-weight:800; border-color:" + (b.boarded ? "var(--green)" : "var(--safc-gold)") + "; color:" + (b.boarded ? "var(--green)" : "#000") + ";' onclick='window.toggleBoardedById(" + b.id + ")'>" +
              (b.boarded ? "✓ Boarded" : "Check In ➔") +
            "</button>" +
          "</div>" +
        "</div>";
    });
  }

  container.innerHTML = headerHtml + listHtml;
};

window.toggleBoardedById = function(bookingId) {
  var booking = appState.bookings.find(function(b) { return b.id === bookingId; });
  if (!booking) return;

  booking.boarded = !booking.boarded;
  saveState();

  var matchSelect = document.getElementById("admin-bus-match-select");
  var mId = matchSelect ? matchSelect.value : appState.selectedHomeMatchId;
  var match = appState.homeMatches.find(function(m) { return String(m.id) === String(mId); }) || appState.homeMatches[0];
  window.filterAdminManifest(match);
  if (typeof renderHUDView === "function") renderHUDView();

  if (!navigator.onLine || !sbClient) {
    window._offlineBoardingQueue.push({ id: booking.id, boarded: booking.boarded, timestamp: Date.now() });
    localStorage.setItem("safc_boarding_queue", JSON.stringify(window._offlineBoardingQueue));
    updateManifestSyncIndicator();
  } else {
    sbClient.from("bus_bookings").update({ boarded: booking.boarded }).eq("id", booking.id).then(function() {
      updateManifestSyncIndicator();
    });
  }
};

window.exportManifestCSV = function() {
  var matchSelect = document.getElementById("admin-bus-match-select");
  var mId = matchSelect ? matchSelect.value : appState.selectedHomeMatchId;
  var match = appState.homeMatches.find(function(m) { return String(m.id) === String(mId); }) || appState.homeMatches[0];
  var matchBookings = appState.bookings.filter(function(b) { return String(b.matchId) === String(match.id); });

  var csv = "Match,Passenger Name,Bus Assigned,Pickup Stop,Adults,Juniors,Total Paid,Boarded\n";
  matchBookings.forEach(function(b) {
    csv += '"Sunderland vs ' + match.opponent + '","' + b.name + '","Bus ' + (b.busId || 1) + '","' + b.stop + '",' + b.adults + ',' + b.juniors + ',£' + b.total.toFixed(2) + ',"' + (b.boarded ? "YES" : "NO") + '"\n';
  });
  var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  var a = document.createElement("a");
  a.href = window.URL.createObjectURL(blob);
  a.download = "Coxhoe_Coach_Manifest_" + match.opponent + ".csv";
  a.click();
};

// --- PANE 2: MEMBERSHIP SUBS & COMMITTEE ROLES ROSTER ---
window.renderAdminSubs = function() {
  var container = document.getElementById("admin-subs-roster");
  if (!container || !appState || !appState.users) return;

  var total = appState.users.length;
  var active = appState.users.filter(function(u) { return u.membershipStatus === "active"; }).length;
  var overdue = total - active;
  var adminCount = appState.users.filter(function(u) { return isUserVerifiedAdmin(u); }).length;

  var html = 
    "<div class='treasury-grid mb-2'>" +
      "<div style='background:#1e293b; padding:8px; border-radius:6px; font-size:11px;'>Active Subs: <strong style='color:var(--green);'>" + active + "</strong> / Overdue: <strong style='color:#ef4444;'>" + overdue + "</strong></div>" +
      "<div style='background:#1e293b; padding:8px; border-radius:6px; font-size:11px;'>Committee Admins: <strong style='color:var(--safc-gold);'>🛡️ " + adminCount + "</strong></div>" +
    "</div>" +
    "<button class='btn btn-outline btn-sm' style='width:100%; margin-bottom:10px;' onclick='window.exportDuesCSV()'>📥 Export Membership Subs & Roles CSV</button>" +
    "<div style='max-height:300px; overflow-y:auto;'>";

  appState.users.forEach(function(u, idx) {
    var isPaid = u.membershipStatus === "active";
    var isAdminUser = isUserVerifiedAdmin(u);
    var isRootAdmin = (u.memberNo === "ADMIN-01");
    var isU18 = isMemberUnder18(u);

    html += 
      "<div style='display:flex; justify-content:space-between; align-items:center; background:#1e293b; padding:8px 10px; border-radius:6px; margin-bottom:6px; font-size:11px; border-left:3px solid " + (isAdminUser ? "var(--safc-gold)" : (isPaid ? "var(--green)" : "#ef4444")) + ";'>" +
        "<div>" +
          "<strong>" + u.name + "</strong> <span style='font-size:10px; color:#94a3b8;'>(" + u.memberNo + " • " + (u.membershipTier || u.category) + ")</span>" +
          (isAdminUser ? " <span class='badge-gold' style='margin-left:4px;'>🛡️ ADMIN</span>" : "") +
          "<br><span style='color:" + (isPaid ? "var(--green)" : "#ef4444") + "; font-weight:700;'>" + (isPaid ? "✓ Subs Active (" + (u.membershipSeason || "2026/27") + ")" : "🔴 Lapsed / Overdue") + "</span>" +
        "</div>" +
        "<div style='display:flex; gap:4px; align-items:center;'>" +
          (!isU18 && !isRootAdmin
            ? "<button class='btn btn-outline btn-sm' style='padding:2px 7px; font-size:9px; border-color:" + (isAdminUser ? "#f87171" : "var(--safc-gold)") + "; color:" + (isAdminUser ? "#f87171" : "var(--safc-gold)") + ";' onclick='window.adminToggleCommitteeRole(" + idx + ")'>" + (isAdminUser ? "Revoke Admin" : "🛡️ Make Admin") + "</button>"
            : (isRootAdmin ? "<span style='font-size:9px; color:var(--safc-gold); font-weight:700; padding:0 4px;'>Founder</span>" : "")) +
          "<button class='btn btn-sm " + (isPaid ? "btn-outline" : "btn-gold") + "' style='padding:2px 8px; font-size:10px;' onclick='window.adminToggleMemberDues(" + idx + ", " + (!isPaid) + ")'>" + (isPaid ? "Revoke Subs" : "Activate ✓") + "</button>" +
        "</div>" +
      "</div>";
  });

  html += "</div>";
  container.innerHTML = html;
};

window.adminToggleCommitteeRole = function(idx) {
  var targetUser = appState.users[idx];
  if (!targetUser) return;
  if (targetUser.memberNo === "ADMIN-01") {
    alert("The Founding Secretary account (ADMIN-01) cannot have admin privileges revoked.");
    return;
  }
  if (isMemberUnder18(targetUser)) {
    alert("Under-18 junior accounts cannot be assigned Committee Admin privileges.");
    return;
  }

  var currentlyAdmin = isUserVerifiedAdmin(targetUser);
  var actionLabel = currentlyAdmin ? "REVOKE Committee Admin privileges from " : "GRANT Committee Admin privileges to ";
  if (!confirm("🛡️ Committee Role Change\n\nAre you sure you want to " + actionLabel + targetUser.name + " (" + targetUser.memberNo + ")?")) {
    return;
  }

  targetUser.role = currentlyAdmin ? "member" : "admin";
  var actorName = (appState.currentUser && appState.currentUser.name) ? appState.currentUser.name : "Graham (Secretary)";

  logForensicTransaction(
    actorName,
    "Admin",
    targetUser.name,
    "ROLE_CHANGE",
    (currentlyAdmin ? "Revoked Committee Admin Role: " : "Granted Committee Admin Role: ") + targetUser.name + " (" + targetUser.memberNo + ")",
    0,
    0,
    0
  );

  saveState();
  if (sbClient && targetUser.memberNo) {
    sbClient.from("members").update({ role: targetUser.role }).eq("member_no", targetUser.memberNo).then(function() {});
  }
  window.renderAdminSubs();
  alert("✓ " + targetUser.name + " is now a " + (targetUser.role === "admin" ? "Committee Admin 🛡️" : "Standard Member") + ".");
};

window.renderAdminSubsRoster = window.renderAdminSubs;

window.adminToggleMemberDues = function(idx, setPaid) {
  var user = appState.users[idx];
  if (!user) return;
  user.membershipStatus = setPaid ? "active" : "lapsed";
  if (setPaid) {
    user.membershipSeason = appState.duesConfig.activeSeason;
    user.validUntil = "2027-07-31";
    window.sendBackgroundPushNotification({
      channel: "duesAndWallet",
      title: "✓ Membership Approved & Active",
      body: "Your " + (appState.duesConfig.activeSeason || "2026/27") + " Coxhoe Branch SAFC membership is now active!",
      targetTab: "view-profile",
      targetMemberName: user.name
    });
  }
  saveState();
  window.pushMasterStateToCloud();
  window.renderAdminSubs();
  renderHUDView();
};

window.adminSubmitAGMDues = function() {
  var sInput = document.getElementById("agm-season-input");
  var dInput = document.getElementById("agm-due-date-input");
  var aInput = document.getElementById("agm-adult-fee");
  var jInput = document.getElementById("agm-junior-fee");
  var srInput = document.getElementById("agm-senior-fee");

  appState.duesConfig.activeSeason = sInput ? sInput.value.trim() : "2026/27";
  appState.duesConfig.dueDate = dInput ? dInput.value : "2026-08-31";
  appState.duesConfig.adultFee = aInput ? parseFloat(aInput.value) || 10.00 : 10.00;
  appState.duesConfig.juniorFee = jInput ? parseFloat(jInput.value) || 5.00 : 5.00;
  appState.duesConfig.seniorFee = srInput ? parseFloat(srInput.value) || 5.00 : 5.00;

  saveState();
  window.renderAdminSubs();
  window.sendBackgroundPushNotification({
    channel: "duesAndWallet",
    title: "💳 " + appState.duesConfig.activeSeason + " Annual Subs Published",
    body: "Adult: £" + appState.duesConfig.adultFee.toFixed(2) + " • Junior/Senior: £" + appState.duesConfig.juniorFee.toFixed(2) + ". Due by " + appState.duesConfig.dueDate + ".",
    targetTab: "view-profile",
    excludeMemberName: appState.currentUser ? appState.currentUser.name : null
  });
  alert("🏛️ AGM Dues Ratified and Published for " + appState.duesConfig.activeSeason + "!");
};

window.exportDuesCSV = function() {
  var csv = "Member Name,Member Number,Category,Tier,Status,Season,Valid Until\n";
  appState.users.forEach(function(u) {
    csv += '"' + u.name + '","' + u.memberNo + '","' + u.category + '","' + (u.membershipTier || "Adult") + '","' + u.membershipStatus.toUpperCase() + '","' + (u.membershipSeason || "2026/27") + '","' + (u.validUntil || "2027-07-31") + '"\n';
  });
  var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  var a = document.createElement("a");
  a.href = window.URL.createObjectURL(blob);
  a.download = "Membership_Subs_Roster.csv";
  a.click();
};

// --- PANE 3: FRIENDS & FAMILY APPROVALS ---
window.renderAdminApprovals = function() {
  var container = document.getElementById("admin-approvals-queue");
  if (!container || !appState) return;

  var pending = (appState.pendingLinkRequests || []).filter(function(r) {
    return r.status === "pending" || r.status === "pending_admin";
  });

  var html = "<div class='admin-card'><strong style='font-size:12px; color:var(--safc-gold); display:block; margin-bottom:8px;'>Pending Junior Requests</strong>";
  if (pending.length === 0) {
    html += "<p class='text-xs text-muted'>✓ No pending link requests.</p>";
  } else {
    pending.forEach(function(req) {
      var label = req.relation || req.type || "U18 Safeguarding";
      html += 
        "<div style='display:flex; justify-content:space-between; align-items:center; background:#1e293b; padding:8px; border-radius:6px; margin-bottom:6px; font-size:11px;'>" +
          "<div><strong>" + req.requester + "</strong> ➔ <strong>" + req.targetName + "</strong> (" + label + ")</div>" +
          "<div style='display:flex; gap:4px;'>" +
            "<button class='btn btn-gold btn-sm' style='padding:2px 8px; font-size:10px;' onclick='window.adminApproveLink(" + req.id + ")'>Approve</button>" +
            "<button class='btn btn-outline btn-sm' style='padding:2px 8px; font-size:10px; color:#ef4444;' onclick='window.adminRejectLink(" + req.id + ")'>Decline</button>" +
          "</div>" +
        "</div>";
    });
  }
  html += "</div>";

  html += 
    "<div class='admin-card'><strong style='font-size:12px; color:var(--safc-gold); display:block; margin-bottom:8px;'>Active Network Links</strong><div style='max-height:200px; overflow-y:auto;'>";
  appState.friendsAndFamily.forEach(function(link) {
    html += 
      "<div style='display:flex; justify-content:space-between; align-items:center; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:4px; font-size:10px;'>" +
        "<div><strong>" + link.owner + "</strong> ➔ <strong>" + link.targetName + "</strong> (" + link.relation + ")</div>" +
        "<button class='btn btn-outline btn-sm' style='padding:1px 6px; font-size:9px; color:#ef4444;' onclick='window.adminRevokeLink(" + link.id + ")'>Revoke</button>" +
      "</div>";
  });
  html += "</div></div>";
  container.innerHTML = html;
};

window.adminApproveLink = async function(reqId) {
  var req = appState.pendingLinkRequests.find(function(r) { return r.id === reqId; });
  if (!req) return;

  var resolvedRelation = req.relation || (req.type === "U18 Safeguarding" ? "Child" : "Child");
  var isChildLink = (resolvedRelation === "Child" || req.type === "U18 Safeguarding" || req.type === "Child");

  appState.friendsAndFamily.push({
    id: Date.now(),
    owner: req.requester,
    targetName: req.targetName,
    relation: resolvedRelation,
    type: isChildLink ? "Child" : (req.type || "Adult"),
    status: "approved"
  });
  appState.friendsAndFamily.push({
    id: Date.now() + 1,
    owner: req.targetName,
    targetName: req.requester,
    relation: isChildLink ? "Parent" : "Friend",
    type: "Adult",
    status: "approved"
  });

  // Unlock matching child user in appState.users
  var childUser = (appState.users || []).find(function(u) {
    return u && u.name && req.targetName && u.name.toLowerCase() === req.targetName.toLowerCase();
  });
  if (childUser) {
    childUser.safeguardingStatus = "approved";
    childUser.linkedGuardian = req.requester;
  }

  appState.pendingLinkRequests = appState.pendingLinkRequests.filter(function(r) { return r.id !== reqId; });

  saveLocalCacheOnly();
  await window.pushMasterStateToCloud();
  window.renderAdminApprovals();
  if (typeof window.renderAdminDisciplinary === "function") window.renderAdminDisciplinary();
  updateAdminDrawerBadge();
  window.sendBackgroundPushNotification({
    channel: "fnfSafeguarding",
    title: "👨‍👧 Family Link Approved",
    body: "Your safeguarding link with " + req.targetName + " has been approved by the committee.",
    targetTab: "view-profile",
    targetMemberName: req.requester
  });
  if (req.targetName && req.targetName !== req.requester) {
    window.sendBackgroundPushNotification({
      channel: "fnfSafeguarding",
      title: "🛡️ U18 Safeguarding Account Approved",
      body: "Your account has been approved by the committee and linked to " + req.requester + ". You can now access the app!",
      targetTab: "view-hud",
      targetMemberName: req.targetName
    });
  }
  alert("✓ Link approved for " + req.targetName + ".");
};

window.adminRejectLink = function(reqId) {
  appState.pendingLinkRequests = appState.pendingLinkRequests.filter(function(r) { return r.id !== reqId; });
  saveState();
  window.renderAdminApprovals();
  updateAdminDrawerBadge();
};

window.adminRevokeLink = function(linkId) {
  var link = appState.friendsAndFamily.find(function(l) { return l.id === linkId; });
  if (!link) return;

  if (confirm("Revoke relationship between " + link.owner + " and " + link.targetName + "?")) {
    appState.friendsAndFamily = appState.friendsAndFamily.filter(function(f) {
      return !(f.owner === link.owner && f.targetName === link.targetName) && !(f.owner === link.targetName && f.targetName === link.owner);
    });
    saveState();
    window.renderAdminApprovals();
  }
};

// --- PANE 4: TREASURY & FINANCIAL LEDGER ---
window.renderAdminTreasury = function() {
  var statsContainer = document.getElementById("admin-treasury-stats");
  var ledgerContainer = document.getElementById("admin-financial-ledger");
  var catFilter = document.getElementById("treasury-filter-category") ? document.getElementById("treasury-filter-category").value : "all";
  var timeFilter = document.getElementById("treasury-filter-time") ? document.getElementById("treasury-filter-time").value : "all";

  var totalInflow = 0;
  var totalOutflow = 0;
  var branchRetained = 0;

  (appState.masterAuditTrail || []).forEach(function(t) {
    if (t.debit > 0) totalInflow += t.debit;
    if (t.credit > 0) totalOutflow += t.credit;
    branchRetained += (t.branchImpact || 0);
  });

  if (statsContainer) {
    statsContainer.innerHTML = 
      "<div style='background:#1e293b; padding:8px; border-radius:6px; font-size:11px;'>Gross Inflow: <strong style='color:var(--green);'>+£" + totalInflow.toFixed(2) + "</strong></div>" +
      "<div style='background:#1e293b; padding:8px; border-radius:6px; font-size:11px;'>Payouts/Credits: <strong style='color:#ef4444;'>-£" + totalOutflow.toFixed(2) + "</strong></div>" +
      "<div style='background:#1e293b; padding:8px; border-radius:6px; font-size:11px; grid-column:span 2; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;'>" +
        "<span>Branch Net Retained Funds: <strong style='color:var(--safc-gold);'>£" + branchRetained.toFixed(2) + "</strong></span>" +
        "<button type='button' class='btn btn-gold btn-sm' style='font-size:10px; padding:3px 8px;' onclick='window.focusAdminWalletCreditForm()'>+ Cash / Bank Credit</button>" +
      "</div>";
  }

  window.populateAdminCreditMemberDropdown();

  if (ledgerContainer) {
    var nowMs = Date.now();
    var filtered = (appState.masterAuditTrail || []).filter(function(t) {
      var cat = (t.category || "").toUpperCase();
      var desc = (t.desc || "").toUpperCase();

      if (catFilter !== "all") {
        if (catFilter === "subs" && cat.indexOf("SUBS") === -1) return false;
        if (catFilter === "bus" && cat.indexOf("BUS") === -1) return false;
        if (catFilter === "away" && cat.indexOf("AWAY") === -1 && desc.indexOf("AWAY") === -1) return false;
        if (catFilter === "card" && cat.indexOf("CARD") === -1) return false;
        if (catFilter === "topup" && cat.indexOf("TOPUP") === -1) return false;
        if (catFilter === "payout" && cat.indexOf("PAYOUT") === -1 && cat.indexOf("REFUND") === -1 && !(t.credit > 0 && cat.indexOf("TOPUP") === -1)) return false;
      }

      if (timeFilter !== "all" && t.timestamp) {
        var txDate = new Date(t.timestamp.replace(" ", "T")).getTime();
        if (!isNaN(txDate)) {
          var daysDiff = (nowMs - txDate) / (1000 * 60 * 60 * 24);
          if (timeFilter === "7d" && daysDiff > 7) return false;
          if (timeFilter === "30d" && daysDiff > 30) return false;
          if (timeFilter === "season" && t.timestamp < "2026-07-01") return false;
        }
      }
      return true;
    });

    var html = "<div style='max-height:260px; overflow-y:auto;'>";
    if (filtered.length === 0) {
      html += "<div class='text-xs text-muted' style='text-align:center; padding:12px;'>No ledger transactions match the selected filter.</div>";
    } else {
      filtered.slice(0, 50).forEach(function(t) {
        var amtBadge = t.debit > 0
          ? "<span style='color:var(--green); font-weight:700;'>+£" + Number(t.debit).toFixed(2) + "</span>"
          : (t.credit > 0 ? "<span style='color:#f87171; font-weight:700;'>-£" + Number(t.credit).toFixed(2) + "</span>" : "<span style='color:#94a3b8;'>£0.00</span>");
        html += 
          "<div style='background:#1e293b; border-bottom:1px solid #334155; padding:7px 9px; border-radius:4px; margin-bottom:4px; font-size:10px;'>" +
            "<div style='display:flex; justify-content:space-between;'><strong>" + t.txnId + " • " + t.category + "</strong><span>" + amtBadge + " • <span style='color:var(--safc-gold);'>" + t.timestamp.substring(0, 16) + "</span></span></div>" +
            "<div style='color:#cbd5e1; margin-top:2px;'>" + t.desc + " (Actor: " + t.actor + " ➔ " + t.target + ")</div>" +
          "</div>";
      });
    }
    html += "</div>";
    ledgerContainer.innerHTML = html;
  }
};

function getMemberUniqueId(u) {
  if (!u) return "";
  if (u.id !== undefined && u.id !== null && String(u.id).trim() !== "") return String(u.id).trim();
  if (u.memberNo && String(u.memberNo).trim() !== "") return String(u.memberNo).trim();
  if (u.email && String(u.email).trim() !== "") return "email:" + String(u.email).trim().toLowerCase();
  return "";
}
window.getMemberUniqueId = getMemberUniqueId;

function findMemberByUniqueId(memberId) {
  var targetId = String(memberId || "").trim();
  if (!targetId) return null;
  return (appState.users || []).find(function(u) {
    return getMemberUniqueId(u) === targetId;
  }) || null;
}

function formatAdminCreditMemberLabel(u) {
  var fullName = String((u && u.name) || "Unnamed Member").trim();
  var nick = (u && u.nickname && String(u.nickname).trim() && String(u.nickname).trim().toLowerCase() !== fullName.toLowerCase())
    ? (" (" + String(u.nickname).trim() + ")")
    : "";
  var identifier = "";
  if (u && u.memberNo && String(u.memberNo).trim()) {
    identifier = "#" + String(u.memberNo).trim();
  } else if (u && u.id !== undefined && u.id !== null && String(u.id).trim()) {
    identifier = "ID " + String(u.id).trim();
  } else if (u && u.email && String(u.email).trim()) {
    identifier = String(u.email).trim();
  }
  var suffix = isMemberUnder18(u) ? " [U18]" : "";
  return fullName + nick + (identifier ? " — " + identifier : "") + suffix;
}

window.populateAdminCreditMemberDropdown = function() {
  var sel = document.getElementById("admin-credit-member-select");
  if (!sel) return;

  var prevVal = String(sel.value || "");
  var members = (appState.users || [])
    .filter(function(u) { return u && getMemberUniqueId(u) !== ""; })
    .slice()
    .sort(function(a, b) {
      var nameA = String(a.name || "").toLowerCase();
      var nameB = String(b.name || "").toLowerCase();
      if (nameA < nameB) return -1;
      if (nameA > nameB) return 1;
      return getMemberUniqueId(a).localeCompare(getMemberUniqueId(b));
    });

  sel.innerHTML = "";
  var placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select a member...";
  placeholder.disabled = true;
  placeholder.selected = true;
  sel.appendChild(placeholder);

  var stillHasPrev = false;
  members.forEach(function(u) {
    var uid = getMemberUniqueId(u);
    var opt = document.createElement("option");
    opt.value = uid;
    opt.textContent = formatAdminCreditMemberLabel(u);
    if (uid === prevVal) {
      opt.selected = true;
      stillHasPrev = true;
    }
    sel.appendChild(opt);
  });

  sel.value = stillHasPrev ? prevVal : "";
};

window.focusAdminWalletCreditForm = function() {
  window.populateAdminCreditMemberDropdown();
  var card = document.getElementById("admin-manual-credit-card");
  var sel = document.getElementById("admin-credit-member-select");
  if (card && typeof card.scrollIntoView === "function") {
    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  if (sel && typeof sel.focus === "function") sel.focus();
};

window.adminManualWalletCredit = async function() {
  var sel = document.getElementById("admin-credit-member-select");
  var amtInput = document.getElementById("admin-credit-amount");
  var noteInput = document.getElementById("admin-credit-note");

  var selectedId = sel ? String(sel.value || "").trim() : "";
  if (!selectedId) {
    alert("Please select an existing member from the dropdown before crediting.");
    if (sel && typeof sel.focus === "function") sel.focus();
    return false;
  }

  // Strictly resolve by exact unique member ID (never by free-text name matching)
  var targetUser = findMemberByUniqueId(selectedId);
  if (!targetUser) {
    alert("Selected member could not be found. Please choose a valid member from the dropdown.");
    window.populateAdminCreditMemberDropdown();
    return false;
  }

  if (isMemberUnder18(targetUser)) {
    alert("Under-18 junior accounts cannot hold a wallet balance. Credit their adult guardian instead.");
    return false;
  }

  var amtStr = amtInput ? String(amtInput.value || "").trim() : "";
  var amt = parseFloat(amtStr);
  if (!amtStr || isNaN(amt) || amt <= 0) {
    alert("Please enter a valid positive credit amount (£).");
    if (amtInput && typeof amtInput.focus === "function") amtInput.focus();
    return false;
  }

  var customNote = noteInput ? String(noteInput.value || "").trim() : "";
  var txDesc = customNote
    ? ("Treasurer Cash/Bank Deposit Credit (" + customNote + ")")
    : "Treasurer Cash/Bank Deposit Credit";

  targetUser.balance = Number(((parseFloat(targetUser.balance) || 0) + amt).toFixed(2));
  var adminName = (appState.currentUser && appState.currentUser.name) ? appState.currentUser.name : "Treasurer";
  logForensicTransaction(adminName, "Admin", targetUser.name, "TOPUP", txDesc, 0, amt, 0);

  if (typeof window.syncMemberRecordToSupabase === "function") {
    try { await window.syncMemberRecordToSupabase(targetUser); } catch (e) {}
  }
  await window.pushMasterStateToCloud();

  if (sel) sel.value = "";
  if (amtInput) amtInput.value = "";
  if (noteInput) noteInput.value = "";

  window.renderAdminTreasury();
  window.updateBalanceDisplay();
  window.sendBackgroundPushNotification({
    channel: "duesAndWallet",
    title: "💳 Wallet Credited: +£" + amt.toFixed(2),
    body: "The committee credited £" + amt.toFixed(2) + " to your branch wallet. New balance: £" + targetUser.balance.toFixed(2) + ".",
    targetTab: "view-profile",
    targetMemberName: targetUser.name
  });
  alert("✓ Credited £" + amt.toFixed(2) + " to " + targetUser.name + " (" + (targetUser.memberNo || getMemberUniqueId(targetUser)) + "). New Balance: £" + targetUser.balance.toFixed(2) + ".");
  return true;
};

window.exportMasterAuditCSV = function() {
  var csv = "Txn ID,Timestamp,Actor,Role,Target,Category,Description,Debit,Credit,Branch Impact,Balance After\n";
  appState.masterAuditTrail.forEach(function(t) {
    csv += '"' + t.txnId + '","' + t.timestamp + '","' + t.actor + '","' + t.role + '","' + t.target + '","' + t.category + '","' + t.desc.replace(/"/g, '""') + '",£' + t.debit.toFixed(2) + ',£' + t.credit.toFixed(2) + ',£' + t.branchImpact.toFixed(2) + ',£' + t.balanceAfter.toFixed(2) + "\n";
  });
  var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  var a = document.createElement("a");
  a.href = window.URL.createObjectURL(blob);
  a.download = "Master_Treasury_Ledger.csv";
  a.click();
};

// --- PANE 5: AWAY MATCH TICKET ALLOCATIONS ---
function normalizeAwayRegistrationsForFixture(fixtureId) {
  if (!Array.isArray(appState.awayRegistrations)) appState.awayRegistrations = [];
  var changed = false;
  var nextRegs = [];

  appState.awayRegistrations.forEach(function(r, idx) {
    if (!r || String(r.fixtureId) !== String(fixtureId)) {
      nextRegs.push(r);
      return;
    }
    // Expand any legacy multi-person party record into individual per-member rows
    if (Array.isArray(r.party) && r.party.length > 1 && !r.individualized) {
      changed = true;
      var grpId = r.groupId || (r.treatAsGroup ? ("GRP-LEG-" + (r.id || idx)) : null);
      r.party.forEach(function(entry, pIdx) {
        var cleanName = String(entry || "").replace(/\s*\([^)]*\)\s*$/, "").trim() || r.memberName;
        var typeMatch = String(entry || "").match(/\(([^)]+)\)/);
        var cleanType = typeMatch ? typeMatch[1] : "Adult";
        nextRegs.push({
          id: (r.id ? (String(r.id) + "-" + pIdx) : ("eoi-leg-" + idx + "-" + pIdx)),
          fixtureId: r.fixtureId,
          memberName: cleanName,
          memberType: cleanType,
          submittedBy: r.submittedBy || r.memberName,
          groupId: grpId,
          treatAsGroup: !!r.treatAsGroup,
          party: [cleanName + " (" + cleanType + ")"],
          allocated: !!r.allocated,
          outcome: r.outcome || (r.allocated ? "successful" : "pending"),
          paid: !!r.paid,
          paidBy: r.paidBy || null,
          individualized: true
        });
      });
    } else {
      if (!r.id) {
        r.id = "eoi-" + fixtureId + "-" + idx + "-" + String(r.memberName || "member").replace(/[^a-z0-9]/gi, "").toLowerCase();
        changed = true;
      }
      if (!r.submittedBy) r.submittedBy = r.memberName;
      if (!r.outcome) r.outcome = r.allocated ? "successful" : "pending";
      r.individualized = true;
      nextRegs.push(r);
    }
  });

  if (changed) {
    appState.awayRegistrations = nextRegs;
    saveState();
  }
  return appState.awayRegistrations.filter(function(r) { return r && String(r.fixtureId) === String(fixtureId); });
}

window.renderAdminAwayFixture = function() {
  var sel = document.getElementById("admin-away-game-select");
  var container = document.getElementById("admin-away-fixture-manager");
  if (!sel || !container) return;

  var currentVal = sel.value;
  sel.innerHTML = "";
  var upcomingAway = getUpcomingAwayFixtures();
  var archivedAway = (appState.awayFixtures || []).filter(function(f) { return !isAwayFixtureUpcoming(f); });

  var appendAwayOpt = function(parentEl, f, isArch) {
    var opt = document.createElement("option");
    opt.value = f.id;
    var statusTag = isArch ? "📦 Archived" : ((f.status === "Closed") ? "🔒 Closed" : "🟢 Open");
    var compTag = (f.competition && f.competition !== "Premier League") ? (" • " + f.competition) : "";
    opt.textContent = f.opponent + " (A)" + compTag + " • " + f.date + " [" + statusTag + "]";
    if (currentVal && String(currentVal) === String(f.id)) opt.selected = true;
    parentEl.appendChild(opt);
  };

  if (upcomingAway.length > 0) {
    var upGroup = document.createElement("optgroup");
    upGroup.label = "Upcoming Away Fixtures";
    upcomingAway.forEach(function(f) { appendAwayOpt(upGroup, f, false); });
    sel.appendChild(upGroup);
  }
  if (archivedAway.length > 0) {
    var archGroup = document.createElement("optgroup");
    archGroup.label = "Archived Past Away Fixtures (Records)";
    archivedAway.forEach(function(f) { appendAwayOpt(archGroup, f, true); });
    sel.appendChild(archGroup);
  }

  if (!sel.value) {
    if (upcomingAway.length > 0) sel.value = upcomingAway[0].id;
    else if (archivedAway.length > 0) sel.value = archivedAway[0].id;
  }

  var fixture = (appState.awayFixtures || []).find(function(f) { return String(f.id) === String(sel.value); }) || upcomingAway[0] || (appState.awayFixtures || [])[0];
  if (!fixture) {
    container.innerHTML = "<div class='admin-card'><p class='text-xs text-muted'>No away fixtures available.</p></div>";
    return;
  }

  var isClosed = (fixture.status === "Closed");
  var isTba = !!fixture.isTba;
  var pkgPrice = Number(fixture.packagePrice || 45.00);
  var regs = normalizeAwayRegistrationsForFixture(fixture.id);
  var allocatedCount = 0;
  var unallocatedCount = 0;
  regs.forEach(function(r) {
    if (r.allocated || r.outcome === "successful") allocatedCount += 1;
    else unallocatedCount += 1;
  });

  var html = 
    "<div class='admin-card'>" +
      "<div class='flex-between'>" +
        "<strong>" + fixture.opponent + " (Away)</strong>" +
        "<span class='badge-gold'>" + fixture.date + "</span>" +
      "</div>" +
      "<div style='display:flex; justify-content:space-between; align-items:center; background:#0f172a; padding:8px; border-radius:6px; margin-top:8px; border-left:3px solid " + (isClosed ? "#ef4444" : "var(--green)") + ";'>" +
        "<span style='font-size:11px; font-weight:700; color:" + (isClosed ? "#f87171" : "var(--green)") + ";'>" + (isClosed ? "🔒 Interest Closed" : "🟢 Interest Open") + "</span>" +
        "<button class='btn btn-outline btn-sm' style='padding:3px 10px; font-size:10px;' onclick='window.toggleAwayFixtureStatus(\"" + fixture.id + "\")'>" + (isClosed ? "Reopen Interest 🟢" : "Close Interest 🔒") + "</button>" +
      "</div>" +
      "<label style='display:flex; align-items:center; gap:8px; background:#0f172a; padding:8px; border-radius:6px; margin-top:8px; font-size:11px; cursor:pointer; border:1px solid #334155;'>" +
        "<input type='checkbox' id='admin-away-tba-cb' " + (isTba ? "checked" : "") + " />" +
        "<span><strong>⏳ Price &amp; Allocation Unknown (TBA)</strong> — hides quota &amp; price from members until confirmed</span>" +
      "</label>" +
      "<div style='display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:8px;'>" +
        "<div><label class='form-label'>Branch Quota</label><input type='number' id='admin-away-quota-input' class='form-input' style='padding:4px;' value='" + fixture.allocation + "' /></div>" +
        "<div><label class='form-label'>Ticket + Bus Price (£)</label><input type='number' id='admin-away-price-input' class='form-input' step='0.50' style='padding:4px;' value='" + pkgPrice.toFixed(2) + "' /></div>" +
      "</div>" +
      "<button class='btn btn-outline btn-sm mt-2' style='width:100%; font-size:10px;' onclick='window.confirmAwayQuota(\"" + fixture.id + "\")'>💾 Save Quota, Price &amp; TBA</button>" +
      "<div class='text-xs mt-2' style='color:var(--safc-gold);'>Allocated so far: <strong>" + allocatedCount + " / " + (isTba ? "TBA" : fixture.allocation + " Tickets") + "</strong></div>" +
    "</div>" +
    "<div class='admin-card'>" +
      "<div class='flex-between' style='margin-bottom:8px;'>" +
        "<strong style='font-size:11px;'>Individual Member EOI List (" + regs.length + "):</strong>" +
        (unallocatedCount > 0 ? "<button class='btn btn-outline btn-sm' style='padding:2px 8px; font-size:9px; color:#f87171; border-color:#ef4444;' onclick='window.notifyAwayUnsuccessful(\"" + fixture.id + "\")'>📢 Notify All Unsuccessful (" + unallocatedCount + ")</button>" : "") +
      "</div>";

  var renderIndividualRow = function(r, insideGroup) {
    var safeId = String(r.id).replace(/'/g, "\\'").replace(/"/g, "&quot;");
    var isSucc = !!r.allocated || r.outcome === "successful";
    var isUnsucc = !isSucc && r.outcome === "unsuccessful";
    var borderCol = r.paid ? "var(--green)" : (isSucc ? "var(--safc-gold)" : (isUnsucc ? "#ef4444" : "#64748b"));
    var statusPill = r.paid
      ? "<span style='color:var(--green); font-weight:800;'>✓ PAID</span>"
      : (isSucc
        ? "<span style='color:var(--safc-gold); font-weight:800;'>✓ SUCCESSFUL</span>"
        : (isUnsucc ? "<span style='color:#f87171; font-weight:800;'>✕ UNSUCCESSFUL</span>" : "<span style='color:#94a3b8;'>⏳ Pending</span>"));
    var subNote = (r.submittedBy && r.submittedBy !== r.memberName) ? (" • Submitted by " + r.submittedBy) : "";
    var groupPill = (r.treatAsGroup && r.groupId)
      ? " <span class='away-group-badge' style='background:#312e81; color:#c7d2fe; font-size:8px; padding:1px 5px; border-radius:4px; font-weight:800;'>Group</span>"
      : "";

    return "<div class='away-eoi-member-row' data-member='" + String(r.memberName || "").replace(/"/g, "&quot;") + "' data-reg-id='" + safeId + "' style='display:flex; justify-content:space-between; align-items:center; gap:6px; background:" + (insideGroup ? "#0f172a" : "#1e293b") + "; padding:7px 8px; border-radius:6px; margin-bottom:5px; font-size:10px; border-left:3px solid " + borderCol + ";'>" +
      "<div style='min-width:0;'>" +
        "<strong>" + r.memberName + "</strong>" + groupPill + " " + statusPill + "<br>" +
        "<span style='color:#cbd5e1; font-size:9px;'>" + (r.memberType || "Adult") + subNote + "</span>" +
      "</div>" +
      "<div style='display:flex; gap:4px; flex-shrink:0;'>" +
        "<button class='btn btn-sm " + (isSucc ? "btn-gold" : "btn-outline") + "' data-action='notify-successful' style='padding:3px 7px; font-size:9px;" + (isSucc ? "" : " color:var(--green); border-color:var(--green);") + "' onclick='window.adminSetAwayMemberOutcome(\"" + fixture.id + "\", \"" + safeId + "\", \"successful\")'>✓ Notify Successful</button>" +
        "<button class='btn btn-sm btn-outline' data-action='notify-unsuccessful' style='padding:3px 7px; font-size:9px; color:#f87171; border-color:#ef4444;" + (isUnsucc ? " background:#7f1d1d; color:#fff;" : "") + "' onclick='window.adminSetAwayMemberOutcome(\"" + fixture.id + "\", \"" + safeId + "\", \"unsuccessful\")'>✕ Notify Unsuccessful</button>" +
      "</div>" +
    "</div>";
  };

  if (regs.length === 0) {
    html += "<p class='text-xs text-muted'>No expressions of interest registered yet.</p>";
  } else {
    // Visually group linked "Treat us as a group" requests while keeping every member on their own individual row
    var renderedIds = {};
    regs.forEach(function(r) {
      if (renderedIds[r.id]) return;
      if (r.treatAsGroup && r.groupId) {
        var groupMembers = regs.filter(function(item) { return item.treatAsGroup && item.groupId === r.groupId; });
        groupMembers.forEach(function(gm) { renderedIds[gm.id] = true; });
        html +=
          "<div class='away-eoi-group-box' data-group-id='" + String(r.groupId).replace(/"/g, "&quot;") + "' style='border:2px solid #818cf8; background:#1e1b4b; border-radius:8px; padding:7px; margin-bottom:8px;'>" +
            "<div style='display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; font-size:9px; color:#c7d2fe;'>" +
              "<span><strong class='away-group-badge' style='background:#4f46e5; color:#fff; padding:2px 6px; border-radius:4px;'>👥 Group Request</strong> (" + groupMembers.length + " members • Lead: " + (r.submittedBy || r.memberName) + ")</span>" +
              "<span style='color:#a5b4fc;'>Individual loyalty controls</span>" +
            "</div>";
        groupMembers.forEach(function(gm) {
          html += renderIndividualRow(gm, true);
        });
        html += "</div>";
      } else {
        renderedIds[r.id] = true;
        html += renderIndividualRow(r, false);
      }
    });
  }

  html += "</div>";
  container.innerHTML = html;
};

window.toggleAwayFixtureStatus = function(fixtureId) {
  var fix = appState.awayFixtures.find(function(f) { return f.id === fixtureId; });
  if (!fix) return;
  fix.status = (fix.status === "Closed") ? "Open" : "Closed";
  saveState();
  window.pushMasterStateToCloud();
  var isNowClosed = (fix.status === "Closed");
  window.sendBackgroundPushNotification({
    channel: "awayOpenClose",
    title: isNowClosed ? "🔒 Away Interest Closed: " + fix.opponent : "🎟️ Away Interest Open: " + fix.opponent,
    body: isNowClosed
      ? "Expressions of interest for " + fix.opponent + " (A) have now closed."
      : "Expressions of interest are now open for " + fix.opponent + " (A) on " + fix.date + "!",
    targetTab: "view-travel",
    targetMemberName: null,
    excludeMemberName: null
  });
  window.renderAdminAwayFixture();
  renderMemberAwayView();
};

window.confirmAwayQuota = function(fixtureId) {
  var qInput = document.getElementById("admin-away-quota-input");
  var pInput = document.getElementById("admin-away-price-input");
  var tbaCb = document.getElementById("admin-away-tba-cb");
  var fix = appState.awayFixtures.find(function(f) { return f.id === fixtureId; });
  if (fix) {
    fix.allocation = qInput ? (parseInt(qInput.value, 10) || 20) : 20;
    fix.packagePrice = pInput ? (parseFloat(pInput.value) || 45.00) : 45.00;
    fix.isTba = tbaCb ? !!tbaCb.checked : false;
    saveState();
    window.pushMasterStateToCloud();
    window.renderAdminAwayFixture();
    renderMemberAwayView();
    renderHUDView();
    alert("✓ Quota, Price & TBA status saved.");
  }
};

function getLinkedGuardianForMemberName(memberName) {
  if (!memberName) return null;
  var lower = String(memberName).trim().toLowerCase();
  var userRec = (appState.users || []).find(function(u) {
    return u && u.name && u.name.trim().toLowerCase() === lower;
  });
  if (userRec && userRec.linkedGuardian) {
    return userRec.linkedGuardian;
  }
  // Fallback to approved Parent/Guardian relationship in friendsAndFamily
  var parentLink = (appState.friendsAndFamily || []).find(function(f) {
    if (!f || f.status !== "approved") return false;
    var ownerMatch = f.owner && f.owner.trim().toLowerCase() === lower && (f.relation === "Parent" || f.relation === "Guardian");
    var targetMatch = f.targetName && f.targetName.trim().toLowerCase() === lower && (f.type === "Child" || f.relation === "Child" || f.relation === "Son" || f.relation === "Daughter");
    return ownerMatch || targetMatch;
  });
  if (parentLink) {
    return parentLink.owner.trim().toLowerCase() === lower ? parentLink.targetName : parentLink.owner;
  }
  return null;
}

function getAwayNotificationRecipients(reg) {
  var recipients = [];
  var seen = {};
  var addUnique = function(name, role) {
    if (!name || !String(name).trim()) return;
    var trimmed = String(name).trim();
    var key = trimmed.toLowerCase();
    if (seen[key]) return;
    seen[key] = true;
    recipients.push({ name: trimmed, role: role });
  };

  // 1. Always notify the individual member
  addUnique(reg.memberName, "member");

  // 2. If U18 child / has a linked guardian, also notify the linked guardian
  var guardian = getLinkedGuardianForMemberName(reg.memberName);
  if (guardian) {
    addUnique(guardian, "guardian");
  }

  // 3. If registered as part of a group or submitted by another member, also notify the submitter
  if (reg.submittedBy) {
    addUnique(reg.submittedBy, "submitter");
  }

  return recipients;
}

window.adminSetAwayMemberOutcome = function(fixtureId, regIdOrMemberName, outcome) {
  var fixObj = (appState.awayFixtures || []).find(function(f) { return String(f.id) === String(fixtureId); });
  var reg = (appState.awayRegistrations || []).find(function(r) {
    return r && String(r.fixtureId) === String(fixtureId) && (String(r.id) === String(regIdOrMemberName) || r.memberName === regIdOrMemberName);
  });
  if (!reg) return;

  var isSuccess = (outcome === "successful");
  reg.allocated = isSuccess;
  reg.outcome = isSuccess ? "successful" : "unsuccessful";
  reg.notifiedAt = new Date().toISOString();
  saveState();
  window.pushMasterStateToCloud();

  var opp = fixObj ? fixObj.opponent : "Away Match";
  var matchDate = fixObj ? fixObj.date : "";
  var unitPrice = Number(fixObj && fixObj.packagePrice ? fixObj.packagePrice : 45.00);
  var priceText = (fixObj && fixObj.isTba)
    ? "Price TBA — open the app for details."
    : ("Total due: £" + unitPrice.toFixed(2) + ". Open the app to pay.");

  var recipients = getAwayNotificationRecipients(reg);
  recipients.forEach(function(rec) {
    if (isSuccess) {
      var succBody = rec.role === "member"
        ? (reg.memberName + " has been allocated an away ticket for " + opp + " (A). " + priceText)
        : (reg.memberName + " (" + (rec.role === "guardian" ? "your linked U18 member" : "from your group submission") + ") has been allocated an away ticket for " + opp + " (A). " + priceText);
      window.sendBackgroundPushNotification({
        channel: "awayAllocated",
        title: "🎉 Away Ticket Successful: " + opp + " (A)",
        body: succBody,
        targetTab: "view-travel",
        targetMemberName: rec.name
      });
    } else {
      var unsuccBody = rec.role === "member"
        ? ("Unfortunately " + reg.memberName + "'s ticket application for " + opp + " (A)" + (matchDate ? (" on " + matchDate) : "") + " was unsuccessful this time.")
        : ("Unfortunately " + reg.memberName + "'s ticket application (" + (rec.role === "guardian" ? "linked U18 member" : "from your group submission") + ") for " + opp + " (A)" + (matchDate ? (" on " + matchDate) : "") + " was unsuccessful this time.");
      window.sendBackgroundPushNotification({
        channel: "awayUnsuccessful",
        title: "ℹ️ Away Ticket Unsuccessful: " + opp + " (A)",
        body: unsuccBody,
        targetTab: "view-travel",
        targetMemberName: rec.name
      });
    }
  });

  window.renderAdminAwayFixture();
  renderMemberAwayView();
  renderHUDView();
};

window.toggleAwayAllocation = function(fixtureId, memberName) {
  var reg = (appState.awayRegistrations || []).find(function(r) {
    return r && String(r.fixtureId) === String(fixtureId) && (r.memberName === memberName || String(r.id) === String(memberName));
  });
  if (!reg) return;
  window.adminSetAwayMemberOutcome(fixtureId, reg.id || reg.memberName, reg.allocated ? "unsuccessful" : "successful");
};

window.notifyAwayUnsuccessful = function(fixtureId) {
  var fix = (appState.awayFixtures || []).find(function(f) { return String(f.id) === String(fixtureId); });
  if (!fix) return;
  var unsuccessful = (appState.awayRegistrations || []).filter(function(r) {
    return r && String(r.fixtureId) === String(fixtureId) && !r.allocated;
  });
  if (unsuccessful.length === 0) {
    alert("There are no unallocated applicants to notify.");
    return;
  }
  if (!confirm("Send an 'Unsuccessful' push notification to " + unsuccessful.length + " unallocated applicant(s) for " + fix.opponent + " (A)?")) {
    return;
  }
  unsuccessful.forEach(function(r) {
    r.outcome = "unsuccessful";
    r.notifiedAt = new Date().toISOString();
    var recipients = getAwayNotificationRecipients(r);
    recipients.forEach(function(rec) {
      window.sendBackgroundPushNotification({
        channel: "awayUnsuccessful",
        title: "ℹ️ Away Ticket Unsuccessful: " + fix.opponent + " (A)",
        body: "Unfortunately " + r.memberName + "'s ticket application for " + fix.opponent + " (A) on " + fix.date + " was unsuccessful this time.",
        targetTab: "view-travel",
        targetMemberName: rec.name
      });
    });
  });
  saveState();
  window.pushMasterStateToCloud();
  window.renderAdminAwayFixture();
  renderMemberAwayView();
  alert("✓ Unsuccessful update sent to " + unsuccessful.length + " member(s).");
};

window.payForAwayTicketAndBus = async function(fixtureId) {
  var user = getCurrentUserRecord();
  if (isMemberUnder18(user)) {
    alert("🛡️ Under-18 Safeguarding Rule:\nJunior members cannot make wallet payments directly. Please ask your linked adult guardian to pay.");
    return;
  }

  var fix = (appState.awayFixtures || []).find(function(f) { return String(f.id) === String(fixtureId); });
  var myUnpaidAllocated = (appState.awayRegistrations || []).filter(function(r) {
    if (!r || String(r.fixtureId) !== String(fixtureId) || !r.allocated || r.paid) return false;
    return r.memberName === user.name || r.submittedBy === user.name || (r.party && r.party.some(function(p) { return p.indexOf(user.name) !== -1; }));
  });
  if (!fix) return;
  if (myUnpaidAllocated.length === 0) {
    var alreadyPaid = (appState.awayRegistrations || []).some(function(r) {
      return r && String(r.fixtureId) === String(fixtureId) && r.paid && (r.memberName === user.name || r.submittedBy === user.name);
    });
    if (alreadyPaid) alert("✓ Your away ticket & travel for " + fix.opponent + " is already confirmed and paid!");
    return;
  }

  var ticketCount = 0;
  myUnpaidAllocated.forEach(function(r) {
    ticketCount += (r.individualized ? 1 : ((r.party && r.party.length) ? r.party.length : 1));
  });
  var unitPrice = Number(fix.packagePrice || 45.00);
  var totalCost = unitPrice * ticketCount;

  if ((user.balance || 0) < totalCost) {
    alert("Insufficient funds! You have £" + Number(user.balance || 0).toFixed(2) + " but need £" + totalCost.toFixed(2) + " (" + ticketCount + " × £" + unitPrice.toFixed(2) + ").");
    return;
  }

  if (typeof window.verifyWalletSpendAuthorization === "function") {
    if (!window.verifyWalletSpendAuthorization(totalCost, fix.opponent + " (A) Ticket & Bus (" + ticketCount + " person(s))")) {
      return;
    }
  }

  user.balance -= totalCost;
  myUnpaidAllocated.forEach(function(r) {
    r.paid = true;
    r.paidBy = user.name;
    r.paidAmount = unitPrice;
  });

  logForensicTransaction(user.name, "Member", "Branch", "AWAY_TICKET", "Away Ticket & Bus: " + fix.opponent + " (A) ×" + ticketCount, totalCost, 0, totalCost);
  await window.pushMasterStateToCloud();
  window.refreshAllViews();
  alert("🎉 Confirmed & Paid! Your away ticket and coach travel for " + fix.opponent + " is locked in.");
};

// --- PANE 6: BRANCH NEWS & BROADCASTS ---
window.renderAdminNews = function() {
  // Dynamically ensure the 'Mark as Urgent Matchday Banner' checkbox exists inside Pane 6
  var linkTextEl = document.getElementById("admin-news-link-text");
  if (linkTextEl && !document.getElementById("admin-news-urgent")) {
    var gridParent = linkTextEl.closest("div[style*='grid']");
    if (gridParent) {
      var urgentWrap = document.createElement("label");
      urgentWrap.style.cssText = "display:flex; align-items:center; gap:8px; background:#1e1b4b; border:1px solid #ef4444; padding:7px 10px; border-radius:6px; margin-bottom:8px; font-size:11px; color:#fca5a5; cursor:pointer;";
      urgentWrap.innerHTML = "<input type='checkbox' id='admin-news-urgent' style='width:16px; height:16px; accent-color:#ef4444;' /> <span><strong>🚨 Pin as Urgent Matchday Alert Banner</strong> (Top of Home HUD)</span>";
      gridParent.parentNode.insertBefore(urgentWrap, gridParent.nextSibling);
    }
  }

  var manageList = document.getElementById("admin-news-manage-list");
  if (!manageList) return;

  var html = "";
  (appState.announcements || []).forEach(function(post) {
    html += 
      "<div style='background:#1e293b; padding:8px 10px; border-radius:6px; margin-bottom:6px; font-size:11px; border-left:3px solid " + (post.isUrgent ? "#ef4444" : "var(--safc-gold)") + ";'>" +
        "<div class='flex-between'>" +
          "<strong>" + (post.isUrgent ? "🚨 " : "") + post.title + "</strong>" +
          "<span style='font-size:9px; color:" + (post.archived ? "#94a3b8" : "var(--green)") + ";'>" + (post.archived ? "ARCHIVED" : "ACTIVE") + "</span>" +
        "</div>" +
        "<div style='color:#cbd5e1; font-size:10px; margin:4px 0;'>" + post.content + "</div>" +
        (post.imageUrl ? "<div style='font-size:9px; color:var(--safc-gold);'>🖼️ Photo attached</div>" : "") +
        (post.linkUrl ? "<div style='font-size:9px; color:#60a5fa;'>🔗 Link: " + (post.linkText || post.linkUrl) + "</div>" : "") +
        "<div style='display:flex; justify-content:space-between; align-items:center; margin-top:6px; font-size:9px; color:var(--text-muted);'>" +
          "<span>" + post.date + " • 👍 " + (post.reactions || 0) + "</span>" +
          "<div style='display:flex; gap:4px;'>" +
            "<button class='btn btn-outline btn-sm' style='padding:1px 6px; font-size:9px;' onclick='window.toggleUrgentAnnouncement(" + post.id + ")'>" + (post.isUrgent ? "Unpin Urgent" : "🚨 Make Urgent") + "</button>" +
            "<button class='btn btn-outline btn-sm' style='padding:1px 6px; font-size:9px;' onclick='window.toggleArchiveAnnouncement(" + post.id + ")'>" + (post.archived ? "Unarchive" : "Archive") + "</button>" +
            "<button class='btn btn-outline btn-sm' style='padding:1px 6px; font-size:9px; color:#ef4444;' onclick='window.deleteAnnouncement(" + post.id + ")'>Delete</button>" +
          "</div>" +
        "</div>" +
      "</div>";
  });
  manageList.innerHTML = html || "<div class='text-xs text-muted'>No announcements posted yet.</div>";
};

window.adminPostAnnouncement = async function() {
  var titleInput = document.getElementById("admin-news-title");
  var bodyInput = document.getElementById("admin-news-body");
  var imgInput = document.getElementById("admin-news-image-url");
  var linkUrlInput = document.getElementById("admin-news-link-url");
  var linkTextInput = document.getElementById("admin-news-link-text");
  var urgentInput = document.getElementById("admin-news-urgent");

  if (!titleInput || !bodyInput || !titleInput.value.trim() || !bodyInput.value.trim()) {
    alert("Please enter both a headline and announcement details.");
    return;
  }

  var tVal = titleInput.value.trim();
  var bVal = bodyInput.value.trim();
  var isUrg = urgentInput ? !!urgentInput.checked : false;

  var newPost = {
    id: Math.floor(100000 + Math.random() * 90000000),
    title: tVal,
    content: bVal,
    imageUrl: imgInput && imgInput.value.trim() ? imgInput.value.trim() : null,
    linkUrl: linkUrlInput && linkUrlInput.value.trim() ? linkUrlInput.value.trim() : null,
    linkText: linkTextInput && linkTextInput.value.trim() ? linkTextInput.value.trim() : "Open Link ➔",
    date: new Date().toISOString().substring(0, 10),
    isUrgent: isUrg,
    reactions: 0,
    archived: false,
    readBy: []
  };

  appState.announcements.unshift(newPost);

  titleInput.value = "";
  bodyInput.value = "";
  if (imgInput) imgInput.value = "";
  if (linkUrlInput) linkUrlInput.value = "";
  if (linkTextInput) linkTextInput.value = "";
  if (urgentInput) urgentInput.checked = false;

  if (sbClient) {
    sbClient.from("announcements").upsert([{
      id: newPost.id,
      club_id: window.ACTIVE_CLUB_ID,
      title: newPost.title,
      date: newPost.date,
      is_urgent: newPost.isUrgent,
      content: newPost.content,
      image_url: newPost.imageUrl,
      link_url: newPost.linkUrl,
      link_text: newPost.linkText,
      reactions: 0,
      archived: false,
      read_by: []
    }]).then(function() {});
  }

  await window.pushMasterStateToCloud();
  renderHUDView();
  window.renderAdminNews();

  if (typeof window.dispatchClubNotification === "function") {
    window.dispatchClubNotification("travel", (isUrg ? "🚨 URGENT: " : "📢 ") + tVal, bVal, "view-hud");
  }
  window.sendBackgroundPushNotification({
    channel: isUrg ? "urgentMessages" : "branchBroadcasts",
    title: (isUrg ? "🚨 URGENT: " : "📢 ") + tVal,
    body: bVal,
    targetTab: "view-hud",
    excludeMemberName: appState.currentUser ? appState.currentUser.name : null
  });
  alert("✓ Announcement broadcasted to all branch members!");
};

window.toggleUrgentAnnouncement = async function(postId) {
  var post = (appState.announcements || []).find(function(a) { return String(a.id) === String(postId); });
  if (post) {
    post.isUrgent = !post.isUrgent;
    await window.pushMasterStateToCloud();
    renderHUDView();
    window.renderAdminNews();
  }
};

window.toggleArchiveAnnouncement = async function(postId) {
  var post = (appState.announcements || []).find(function(a) { return String(a.id) === String(postId); });
  if (post) {
    post.archived = !post.archived;
    if (sbClient) {
      sbClient.from("announcements").update({ archived: post.archived }).eq("id", post.id).then(function() {});
    }
    await window.pushMasterStateToCloud();
    renderHUDView();
    window.renderAdminNews();
  }
};

window.deleteAnnouncement = async function(postId) {
  if (confirm("Delete this announcement for all members?")) {
    appState.announcements = (appState.announcements || []).filter(function(a) { return String(a.id) !== String(postId); });
    if (sbClient) {
      sbClient.from("announcements").delete().eq("id", postId).then(function() {});
    }
    await window.pushMasterStateToCloud();
    renderHUDView();
    window.renderAdminNews();
  }
};

// --- PANE 7: MATCHDAY FOOTBALL SCRATCH CARD (20 TO 100 TEAMS) ---
window._selectedFootballTeamIds = [];

function getCardMetaDefaults() {
  if (!appState.activeCardMeta) {
    appState.activeCardMeta = {
      cardId: 1,
      title: "Matchday Scratch Card #1",
      status: "active",
      teamCount: (appState.footballCard && appState.footballCard.length) ? appState.footballCard.length : 40,
      pricePerTeam: 2.00,
      prizeMode: "50/50", // "50/50" or "custom"
      winnerPrize: 40.00,
      branchPrize: 40.00,
      winnerTeam: null,
      winnerMember: null
    };
  }
  if (!appState.activeCardMeta.teamCount) {
    appState.activeCardMeta.teamCount = (appState.footballCard && appState.footballCard.length) ? appState.footballCard.length : 40;
  }
  if (!appState.activeCardMeta.prizeMode) {
    appState.activeCardMeta.prizeMode = "50/50";
  }
  return appState.activeCardMeta;
}

window.toggleFootballTeamSelection = function(teamId) {
  var meta = getCardMetaDefaults();
  if (meta.status === "completed") return;

  var idx = window._selectedFootballTeamIds.indexOf(teamId);
  if (idx !== -1) window._selectedFootballTeamIds.splice(idx, 1);
  else window._selectedFootballTeamIds.push(teamId);
  window.renderFootballGrid();
};

window.renderFootballGrid = function() {
  var grid = document.getElementById("football-grid");
  var summary = document.getElementById("card-sold-summary");
  var actionTeamName = document.getElementById("football-selected-team-name");
  var claimBtn = document.getElementById("btn-claim-football-team");
  if (!grid || !appState || !appState.footballCard) return;

  var user = getCurrentUserRecord();
  var userName = user ? user.name : "Gary Miller";
  var meta = getCardMetaDefaults();
  var isCompleted = (meta.status === "completed");
  var totalSquares = appState.footballCard.length || meta.teamCount || 40;
  var pricePerSquare = Number(meta.pricePerTeam || 2.00);
  var maxPot = totalSquares * pricePerSquare;

  // Calculate dynamic Winner Prize & Branch Share (50/50 vs Custom £)
  var displayWinnerPrize = (meta.prizeMode === "custom")
    ? Number(meta.winnerPrize || 0)
    : (maxPot * 0.50);
  var displayBranchShare = (meta.prizeMode === "custom")
    ? Number(meta.branchPrize || 0)
    : (maxPot * 0.50);

  var fmtGbp = function(val) {
    return (val % 1 === 0) ? ("£" + val.toFixed(0)) : ("£" + val.toFixed(2));
  };

  // Dynamically update the 3 header elements in index.html
  var headingEl = document.getElementById("football-card-heading");
  var subtextEl = document.getElementById("football-card-subtext");
  var prizeAmtEl = document.getElementById("football-card-prize-amount");

  if (headingEl) {
    headingEl.textContent = totalSquares + "-Team Scratch Card";
  }
  if (subtextEl) {
    subtextEl.textContent =
      "£" + pricePerSquare.toFixed(2) + " per team • " +
      fmtGbp(displayWinnerPrize) + " to winner • " +
      fmtGbp(displayBranchShare) + " to branch funds";
  }
  if (prizeAmtEl) {
    prizeAmtEl.textContent = "£" + displayWinnerPrize.toFixed(2);
  }

  var soldCount = appState.footballCard.filter(function(sq) { return !!sq.claimedBy; }).length;
  if (summary) {
    summary.className = isCompleted ? "badge-red" : "badge-gold";
    summary.textContent = isCompleted ? "🏆 DRAWN & COMPLETED" : (soldCount + " / " + totalSquares + " Claimed");
  }

  var existingWinnerBanner = document.getElementById("football-member-winner-banner");
  if (existingWinnerBanner) existingWinnerBanner.remove();

  if (isCompleted && meta.winnerTeam && meta.winnerMember) {
    var winnerBanner = document.createElement("div");
    winnerBanner.id = "football-member-winner-banner";
    winnerBanner.style.cssText = "background: linear-gradient(135deg, #78350f, #f59e0b); border: 2px solid var(--safc-gold); border-radius: 8px; padding: 10px; margin-bottom: 10px; color: #fff; text-align: center;";
    winnerBanner.innerHTML = 
      "<div style='font-size:10px; font-weight:800; color:#fde68a;'>🏆 OFFICIAL CARD RESULT</div>" +
      "<div style='font-size:15px; font-weight:900;'>Winning Team: " + meta.winnerTeam + "</div>" +
      "<div style='font-size:11px;'>" + meta.winnerMember + " won £" + Number(meta.winnerPrize || 0).toFixed(2) + "!</div>";
    grid.parentNode.insertBefore(winnerBanner, grid);
  }

  grid.innerHTML = "";
  appState.footballCard.forEach(function(sq) {
    var sqBtn = document.createElement("button");
    sqBtn.type = "button";
    var isClaimed = !!sq.claimedBy;
    var isMine = isClaimed && (sq.claimedBy === userName);
    var isSelected = (window._selectedFootballTeamIds.indexOf(sq.id) !== -1);
    var isWinnerSquare = isCompleted && (sq.team === meta.winnerTeam);

    sqBtn.style.cssText = "display:flex; flex-direction:column; align-items:center; justify-content:center; padding:6px 2px; min-height:48px; border-radius:6px; font-size:10px; border:1px solid #334155; text-align:center;";

    if (isWinnerSquare) {
      sqBtn.style.background = "linear-gradient(135deg, #facc15, #eab308)";
      sqBtn.style.color = "#000";
      sqBtn.innerHTML = "<strong>👑 " + sq.team + "</strong><span style='font-size:8px; font-weight:900;'>WINNER</span>";
    } else if (isMine) {
      sqBtn.style.background = "#065f46";
      sqBtn.style.borderColor = "#10b981";
      sqBtn.style.color = "#34d399";
      sqBtn.innerHTML = "<strong>" + sq.team + "</strong><span style='font-size:8px;'>✓ YOU</span>";
    } else if (isClaimed) {
      sqBtn.style.background = "#1e293b";
      sqBtn.style.color = "#64748b";
      sqBtn.disabled = true;
      var shortClaimant = (typeof window.formatPublicManifestName === "function")
        ? window.formatPublicManifestName(sq.claimedBy)
        : sq.claimedBy.split(" ")[0];
      sqBtn.innerHTML = "<span>" + sq.team + "</span><span style='font-size:7px;'>" + shortClaimant + "</span>";
    } else if (isSelected) {
      sqBtn.style.background = "var(--safc-gold)";
      sqBtn.style.color = "#000";
      sqBtn.innerHTML = "<strong>" + sq.team + "</strong><span style='font-size:8px;'>✓ SELECTED</span>";
      sqBtn.onclick = function() { window.toggleFootballTeamSelection(sq.id); };
    } else {
      sqBtn.style.background = "#0f172a";
      sqBtn.style.color = "#fff";
      sqBtn.innerHTML = "<strong>" + sq.team + "</strong><span style='font-size:8px; color:#94a3b8;'>£" + pricePerSquare.toFixed(2) + "</span>";
      if (!isCompleted) sqBtn.onclick = function() { window.toggleFootballTeamSelection(sq.id); };
      else sqBtn.disabled = true;
    }
    grid.appendChild(sqBtn);
  });

  if (isCompleted) {
    if (actionTeamName) actionTeamName.innerHTML = "<span style='color:var(--safc-gold);'>Card Drawn! Winner: " + meta.winnerMember + " (£" + Number(meta.winnerPrize || 0).toFixed(2) + ")</span>";
    if (claimBtn) { claimBtn.textContent = "Card Completed 🏆"; claimBtn.disabled = true; }
  } else {
    var selCount = window._selectedFootballTeamIds.length;
    if (selCount > 0) {
      var totalCost = selCount * pricePerSquare;
      if (actionTeamName) actionTeamName.innerHTML = "Selected (" + selCount + ") Teams • Total: <strong style='color:var(--safc-gold);'>£" + totalCost.toFixed(2) + "</strong>";
      if (claimBtn) { claimBtn.textContent = "Claim " + selCount + " Team" + (selCount > 1 ? "s" : "") + " (£" + totalCost.toFixed(2) + ")"; claimBtn.disabled = false; }
    } else {
      if (actionTeamName) actionTeamName.innerHTML = "Select available team(s)<div style='font-size:10px; color:#94a3b8;'>£" + pricePerSquare.toFixed(2) + " per square • Winner Prize: £" + displayWinnerPrize.toFixed(2) + "</div>";
      if (claimBtn) { claimBtn.textContent = "Claim Teams"; claimBtn.disabled = true; }
    }
  }
};

window.confirmFootballTeamPurchase = async function() {
  if (!verifyMembershipAccess("play the Scratch Card")) return;

  var selIds = (window._selectedFootballTeamIds || []).slice();
  if (selIds.length === 0) return;

  var user = getCurrentUserRecord();
  if (isMemberUnder18(user)) {
    alert("🛡️ Under-18 Safeguarding Rule:\nJunior members cannot purchase fundraiser scratch card squares.");
    return;
  }

  var claimBtn = document.getElementById("btn-claim-football-team");
  if (claimBtn) {
    claimBtn.disabled = true;
    claimBtn.textContent = "Verifying Live Card...";
  }

  // 1. Pull latest live state from Supabase so we never double-sell a square
  await window.pullLatestCloudStateNow();
  user = getCurrentUserRecord();

  var meta = getCardMetaDefaults();
  if (meta.status === "completed") {
    window._selectedFootballTeamIds = [];
    window.renderFootballGrid();
    alert("⚠️ This Scratch Card has just been drawn and completed.");
    return;
  }

  // 2. Check if any of the user's selected squares were just claimed by another member
  var conflictTeams = [];
  var availableSquares = [];
  selIds.forEach(function(teamId) {
    var sq = (appState.footballCard || []).find(function(x) { return x.id === teamId; });
    if (sq) {
      if (sq.claimedBy) conflictTeams.push(sq.team + " (claimed by " + sq.claimedBy + ")");
      else availableSquares.push(sq);
    }
  });

  if (conflictTeams.length > 0) {
    window._selectedFootballTeamIds = availableSquares.map(function(s) { return s.id; });
    window.renderFootballGrid();
    alert("⚠️ Another member just claimed:\n• " + conflictTeams.join("\n• ") + "\n\nYour selection has been refreshed—please review before claiming.");
    return;
  }

  if (availableSquares.length === 0) {
    window.renderFootballGrid();
    return;
  }

  var pricePerSquare = Number(meta.pricePerTeam || 2.00);
  var totalCost = availableSquares.length * pricePerSquare;

  if (user.balance < totalCost) {
    window.renderFootballGrid();
    alert("Insufficient funds! You have £" + user.balance.toFixed(2) + " but need £" + totalCost.toFixed(2) + ".");
    return;
  }

  var previewTeams = availableSquares.map(function(s) { return s.team; });

  if (typeof window.verifyWalletSpendAuthorization === "function") {
    if (!window.verifyWalletSpendAuthorization(totalCost, previewTeams.length + " Scratch Card Team(s): " + previewTeams.join(", "))) {
      window.renderFootballGrid();
      return;
    }
  }

  // 3. Re-verify availability one final time after PIN/Confirm prompt, then lock & push immediately
  await window.pullLatestCloudStateNow();
  user = getCurrentUserRecord();

  var postPromptConflicts = [];
  availableSquares.forEach(function(s) {
    var liveSq = (appState.footballCard || []).find(function(x) { return x.id === s.id; });
    if (!liveSq || liveSq.claimedBy) postPromptConflicts.push(s.team);
  });

  if (postPromptConflicts.length > 0) {
    window._selectedFootballTeamIds = [];
    window.renderFootballGrid();
    alert("⚠️ Square claimed while confirming: " + postPromptConflicts.join(", ") + ". Your wallet was NOT charged.");
    return;
  }

  user.balance -= totalCost;
  var claimedNames = [];

  availableSquares.forEach(function(s) {
    var liveSq = (appState.footballCard || []).find(function(x) { return x.id === s.id; });
    if (liveSq && !liveSq.claimedBy) {
      liveSq.claimedBy = user.name;
      liveSq.price = pricePerSquare;
      claimedNames.push(liveSq.team);
    }
  });

  window._selectedFootballTeamIds = [];
  logForensicTransaction(user.name, "Member", "Branch Lottery", "CARD", "Football Card: " + claimedNames.join(", "), totalCost, 0, totalCost);
  await window.pushMasterStateToCloud();

  window.updateBalanceDisplay();
  window.renderFootballGrid();
  renderHUDView();
  alert("⚽ Teams Claimed:\n" + claimedNames.join(", "));
};

window.renderAdminFootballCardManager = function() {
  var pane = document.getElementById("admin-pane-footballcard");
  if (!pane) return;

  var meta = getCardMetaDefaults();
  var totalSquares = (appState.footballCard && appState.footballCard.length) ? appState.footballCard.length : (meta.teamCount || 40);
  var soldCount = (appState.footballCard || []).filter(function(sq) { return !!sq.claimedBy; }).length;
  var isActive = (meta.status === "active");
  var price = Number(meta.pricePerTeam || 2.00);
  var prizeMode = meta.prizeMode || "50/50";

  var actualPot = soldCount * price;
  var maxPot = totalSquares * price;

  var currentWinnerPrize = (prizeMode === "custom") ? Number(meta.winnerPrize || 0) : (actualPot * 0.50);
  var currentBranchProfit = (prizeMode === "custom") ? Number(meta.branchPrize || 0) : (actualPot * 0.50);
  var pct = Math.round((soldCount / totalSquares) * 100);

  var teamCountOptions = [20, 30, 40, 50, 60, 70, 80, 90, 100].map(function(num) {
    var sourceNote = (num <= 90) ? "English Leagues Only" : "92 English + 8 European";
    return "<option value='" + num + "' " + (Number(totalSquares) === num ? "selected" : "") + ">" + num + " Teams (" + sourceNote + ")</option>";
  }).join("");

  pane.innerHTML = 
    "<h4>⚽ Football Card Fundraiser Suite</h4>" +
    "<p class='text-xs text-muted mb-2'>Configure card size (20–100 teams), price per square, and 50/50 or fixed £ prizes.</p>" +

    "<div class='admin-card' style='background:#0f172a; border:1px solid #334155; border-radius:8px; padding:12px; margin-bottom:12px;'>" +
      "<div style='display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;'>" +
        "<strong style='color:#fff; font-size:13px;'>" + (meta.title || "Matchday Scratch Card") + " (" + totalSquares + " Teams)</strong>" +
        "<span style='padding:2px 8px; border-radius:999px; font-size:10px; font-weight:700; background:" + (isActive ? "#065f46; color:#34d399;" : "#334155; color:#94a3b8;") + "'>" + (isActive ? "🟢 ACTIVE" : "⚪ COMPLETED") + "</span>" +
      "</div>" +

      "<div style='background:#1e293b; padding:10px; border-radius:6px; margin-bottom:10px;'>" +
        "<div style='display:flex; justify-content:space-between; font-size:11px; margin-bottom:4px;'>" +
          "<span>Claimed: <strong style='color:var(--safc-gold);'>" + soldCount + " / " + totalSquares + "</strong> (£" + price.toFixed(2) + "/sq)</span>" +
          "<span style='color:var(--green); font-weight:700;'>Pot: £" + actualPot.toFixed(2) + " / £" + maxPot.toFixed(2) + "</span>" +
        "</div>" +
        "<div style='height:6px; background:#0f172a; border-radius:3px; overflow:hidden; margin-bottom:6px;'><div style='width:" + pct + "%; height:100%; background:var(--safc-red);'></div></div>" +
        "<div style='display:flex; justify-content:space-between; font-size:10px; color:#cbd5e1;'>" +
          "<span>Winner (" + (prizeMode === "custom" ? "Fixed £" : "50%") + "): <strong style='color:var(--safc-gold);'>£" + (isActive ? currentWinnerPrize.toFixed(2) : Number(meta.winnerPrize || 0).toFixed(2)) + "</strong></span>" +
          "<span>Branch (" + (prizeMode === "custom" ? "Fixed £" : "50%") + "): <strong style='color:var(--green);'>£" + (isActive ? currentBranchProfit.toFixed(2) : Number(meta.branchProfit || meta.branchPrize || 0).toFixed(2)) + "</strong></span>" +
        "</div>" +
      "</div>" +

      "<div style='display:flex; gap:6px; margin-bottom:12px;'>" +
        (isActive
          ? "<button class='btn btn-gold btn-sm' style='flex:1; font-size:11px;' onclick='window.adminDrawFootballCardWinner()'>🏆 Scratch & Reveal Winner (£" + currentWinnerPrize.toFixed(2) + ")</button>"
          : "<button class='btn btn-outline btn-sm' style='flex:1; font-size:11px;' disabled>✓ Winner Paid: " + meta.winnerMember + " (£" + Number(meta.winnerPrize || 0).toFixed(2) + ")</button>") +
      "</div>" +

      "<div style='border-top:1px solid #334155; padding-top:10px;'>" +
        "<strong style='font-size:12px; color:var(--safc-gold); display:block; margin-bottom:8px;'>⚙️ Card Setup & Prize Rules</strong>" +

        "<div style='display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;'>" +
          "<div>" +
            "<label class='form-label'>Number of Teams (20–100)</label>" +
            "<select id='admin-card-team-count' class='form-select' onchange='window.updateAdminCardCalcPreview()'>" +
              teamCountOptions +
            "</select>" +
          "</div>" +
          "<div>" +
            "<label class='form-label'>Price Per Square (£)</label>" +
            "<input type='number' id='admin-card-price-input' class='form-input' min='0.50' step='0.50' value='" + price.toFixed(2) + "' oninput='window.updateAdminCardCalcPreview()' />" +
          "</div>" +
        "</div>" +

        "<div class='form-group' style='margin-bottom:8px;'>" +
          "<label class='form-label'>Prize Allocation Mode</label>" +
          "<select id='admin-card-prize-mode' class='form-select' onchange='window.toggleAdminCardPrizeMode(this.value)'>" +
            "<option value='50/50' " + (prizeMode === "50/50" ? "selected" : "") + ">50/50 Split (50% Winner / 50% Branch)</option>" +
            "<option value='custom' " + (prizeMode === "custom" ? "selected" : "") + ">Specific £ Amounts (Custom Winner & Branch £)</option>" +
          "</select>" +
        "</div>" +

        "<div id='admin-card-custom-prize-row' style='display:" + (prizeMode === "custom" ? "grid" : "none") + "; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;'>" +
          "<div>" +
            "<label class='form-label'>Winner Prize (£)</label>" +
            "<input type='number' id='admin-card-winner-gbp' class='form-input' min='0' step='1' value='" + Number(meta.winnerPrize || (maxPot * 0.5)).toFixed(2) + "' oninput='window.updateAdminCardCalcPreview()' />" +
          "</div>" +
          "<div>" +
            "<label class='form-label'>Branch Share (£)</label>" +
            "<input type='number' id='admin-card-branch-gbp' class='form-input' min='0' step='1' value='" + Number(meta.branchPrize || (maxPot * 0.5)).toFixed(2) + "' oninput='window.updateAdminCardCalcPreview()' />" +
          "</div>" +
        "</div>" +

        "<div id='admin-card-calc-preview' style='background:#1e293b; padding:8px 10px; border-radius:6px; font-size:10px; color:#cbd5e1; margin-bottom:10px; border:1px solid #334155;'>" +
          "Full Card Pot: <strong>£" + maxPot.toFixed(2) + "</strong> • Winner: <strong style='color:var(--safc-gold);'>£" + (prizeMode === "custom" ? Number(meta.winnerPrize || 0).toFixed(2) : (maxPot * 0.5).toFixed(2)) + "</strong> • Branch: <strong style='color:var(--green);'>£" + (prizeMode === "custom" ? Number(meta.branchPrize || 0).toFixed(2) : (maxPot * 0.5).toFixed(2)) + "</strong>" +
        "</div>" +

        "<div style='display:grid; grid-template-columns:1fr 1fr; gap:8px;'>" +
          "<button type='button' class='btn btn-outline btn-sm' style='width:100%; border-color:var(--safc-gold); color:var(--safc-gold);' onclick='window.adminApplyFootballCardSetup(false)'>💾 Amend Current Card</button>" +
          "<button type='button' class='btn btn-red btn-sm' style='width:100%;' onclick='window.adminApplyFootballCardSetup(true)'>🚀 Launch Fresh Card</button>" +
        "</div>" +
      "</div>" +
    "</div>";
};

window.renderAdminFootballCard = window.renderAdminFootballCardManager;

window.toggleAdminCardPrizeMode = function(mode) {
  var customRow = document.getElementById("admin-card-custom-prize-row");
  if (customRow) {
    customRow.style.display = (mode === "custom") ? "grid" : "none";
  }
  window.updateAdminCardCalcPreview();
};

window.updateAdminCardCalcPreview = function() {
  var countEl = document.getElementById("admin-card-team-count");
  var priceEl = document.getElementById("admin-card-price-input");
  var modeEl = document.getElementById("admin-card-prize-mode");
  var winEl = document.getElementById("admin-card-winner-gbp");
  var brEl = document.getElementById("admin-card-branch-gbp");
  var previewEl = document.getElementById("admin-card-calc-preview");
  if (!previewEl) return;

  var teams = countEl ? parseInt(countEl.value, 10) || 40 : 40;
  var price = priceEl ? parseFloat(priceEl.value) || 2.00 : 2.00;
  var mode = modeEl ? modeEl.value : "50/50";
  var maxPot = teams * price;

  var winAmt = (mode === "custom") ? (parseFloat(winEl ? winEl.value : 0) || 0) : (maxPot * 0.5);
  var brAmt = (mode === "custom") ? (parseFloat(brEl ? brEl.value : 0) || 0) : (maxPot * 0.5);

  previewEl.innerHTML =
    "Full Card Pot (" + teams + " × £" + price.toFixed(2) + "): <strong>£" + maxPot.toFixed(2) + "</strong> • " +
    "Winner: <strong style='color:var(--safc-gold);'>£" + winAmt.toFixed(2) + "</strong> • " +
    "Branch: <strong style='color:var(--green);'>£" + brAmt.toFixed(2) + "</strong>";
};

window.adminApplyFootballCardSetup = function(launchNew) {
  var countEl = document.getElementById("admin-card-team-count");
  var priceEl = document.getElementById("admin-card-price-input");
  var modeEl = document.getElementById("admin-card-prize-mode");
  var winEl = document.getElementById("admin-card-winner-gbp");
  var brEl = document.getElementById("admin-card-branch-gbp");

  var newTeamCount = countEl ? parseInt(countEl.value, 10) || 40 : 40;
  if (newTeamCount < 20 || newTeamCount > 100 || newTeamCount % 10 !== 0) {
    alert("Please select a team count in multiples of 10 between 20 and 100.");
    return;
  }

  var newPrice = priceEl ? parseFloat(priceEl.value) : 2.00;
  if (isNaN(newPrice) || newPrice <= 0) {
    alert("Please enter a valid price per square greater than £0.00.");
    return;
  }

  var newMode = modeEl ? modeEl.value : "50/50";
  var maxPot = newTeamCount * newPrice;
  var customWinner = (newMode === "custom") ? (parseFloat(winEl ? winEl.value : 0) || 0) : (maxPot * 0.5);
  var customBranch = (newMode === "custom") ? (parseFloat(brEl ? brEl.value : 0) || 0) : (maxPot * 0.5);

  var meta = getCardMetaDefaults();

  if (launchNew) {
    var soldCount = (appState.footballCard || []).filter(function(s) { return !!s.claimedBy; }).length;
    if (meta.status === "active" && soldCount > 0) {
      if (!confirm("⚠️ The current card still has " + soldCount + " claimed square(s) and has not been drawn yet.\n\nAre you sure you want to replace it with a brand-new " + newTeamCount + "-Team card?")) {
        return;
      }
    }
    var nextId = (meta.cardId || 1) + 1;
    appState.footballCard = MASTER_100_TEAMS.slice(0, newTeamCount).map(function(teamName, idx) {
      return { id: idx + 1, team: teamName, price: newPrice, claimedBy: null };
    });
    appState.activeCardMeta = {
      cardId: nextId,
      title: "Matchday Scratch Card #" + nextId,
      status: "active",
      teamCount: newTeamCount,
      pricePerTeam: newPrice,
      prizeMode: newMode,
      winnerPrize: customWinner,
      branchPrize: customBranch,
      winnerTeam: null,
      winnerMember: null
    };
    window._selectedFootballTeamIds = [];
    saveState();
    window.renderFootballGrid();
    renderHUDView();
    window.renderAdminFootballCardManager();
    window.sendBackgroundPushNotification({
      channel: "fundraiser",
      title: "⚽ New Football Card Live!",
      body: "A new " + newTeamCount + "-team scratch card is open (£" + newPrice.toFixed(2) + " per square). Claim your teams now!",
      targetTab: "view-fundraising",
      excludeMemberName: appState.currentUser ? appState.currentUser.name : null
    });
    alert("🚀 Launched new " + newTeamCount + "-Team Scratch Card (£" + newPrice.toFixed(2) + " per square)!");
    return;
  }

  // Amend current card in-place
  var currentLen = (appState.footballCard || []).length;
  if (newTeamCount < currentLen) {
    var droppedClaims = appState.footballCard.slice(newTeamCount).filter(function(s) { return !!s.claimedBy; });
    if (droppedClaims.length > 0) {
      alert("⚠️ Cannot shrink the active card to " + newTeamCount + " teams because squares above #" + newTeamCount + " have already been claimed by members. Use 'Launch Fresh Card' instead.");
      return;
    }
    appState.footballCard = appState.footballCard.slice(0, newTeamCount);
  } else if (newTeamCount > currentLen) {
    for (var i = currentLen; i < newTeamCount; i++) {
      appState.footballCard.push({
        id: i + 1,
        team: MASTER_100_TEAMS[i] || ("Team #" + (i + 1)),
        price: newPrice,
        claimedBy: null
      });
    }
  }

  appState.footballCard.forEach(function(sq) {
    sq.price = newPrice;
  });

  meta.teamCount = newTeamCount;
  meta.pricePerTeam = newPrice;
  meta.prizeMode = newMode;
  meta.winnerPrize = customWinner;
  meta.branchPrize = customBranch;

  window._selectedFootballTeamIds = [];
  saveState();
  window.renderFootballGrid();
  renderHUDView();
  window.renderAdminFootballCardManager();
  alert("✓ Current Scratch Card updated (" + newTeamCount + " Teams • £" + newPrice.toFixed(2) + "/square • " + (newMode === "custom" ? "£" + customWinner.toFixed(2) + " Winner / £" + customBranch.toFixed(2) + " Branch" : "50/50 Split") + ").");
};

window.adminDrawFootballCardWinner = function() {
  var meta = getCardMetaDefaults();
  if (meta.status === "completed") return;

  var claimed = appState.footballCard.filter(function(x) { return !!x.claimedBy; });
  if (claimed.length === 0) { alert("No teams claimed on this card yet."); return; }

  var totalCollected = claimed.length * Number(meta.pricePerTeam || 2.00);
  var winnerPrize = (meta.prizeMode === "custom") ? Number(meta.winnerPrize || 0) : (totalCollected * 0.50);
  var branchShare = (meta.prizeMode === "custom") ? Number(meta.branchPrize || 0) : (totalCollected * 0.50);

  if (!confirm("Confirm scratching the card?\n\n• Winner Receives: £" + winnerPrize.toFixed(2) + "\n• Branch Receives: £" + branchShare.toFixed(2))) return;

  var winningSquare = claimed[Math.floor(Math.random() * claimed.length)];
  var winnerName = winningSquare.claimedBy;
  var winningTeam = winningSquare.team;

  var winnerRecord = appState.users.find(function(m) { return m.name === winnerName; });
  if (winnerRecord) winnerRecord.balance += winnerPrize;

  var splitLabel = (meta.prizeMode === "custom") ? "Fixed Prize" : "50/50 Split";
  logForensicTransaction("Branch", "Admin", winnerName, "CARD_WINNER_PAYOUT", "Scratch Card Winner: " + winningTeam + " (" + splitLabel + ")", 0, winnerPrize, branchShare);

  meta.status = "completed";
  meta.winnerTeam = winningTeam;
  meta.winnerMember = winnerName;
  meta.winnerPrize = winnerPrize;
  meta.branchProfit = branchShare;

  saveState();
  window.updateBalanceDisplay();
  window.renderFootballGrid();
  renderHUDView();
  window.renderAdminFootballCardManager();
  window.sendBackgroundPushNotification({
    channel: "fundraiser",
    title: "🏆 Football Card Winner: " + winningTeam + "!",
    body: winnerName + " won £" + winnerPrize.toFixed(2) + " (Branch raised £" + branchShare.toFixed(2) + ").",
    targetTab: "view-fundraising"
  });
  alert("🏆 WINNER DRAWN: " + winningTeam + "!\n" + winnerName + " won £" + winnerPrize.toFixed(2) + "!");
};

window.adminLaunchNewFootballCard = function() {
  window.adminApplyFootballCardSetup(true);
};

// --- PANE 8: SAFEGUARDING & DISCIPLINARY ---
function ensureModerationState() {
  if (!appState.moderation) {
    appState.moderation = { strikes: {}, mutedMembers: [], revokedMembers: [], incidents: [] };
  }
  if (!appState.moderation.strikes) appState.moderation.strikes = {};
  if (!Array.isArray(appState.moderation.mutedMembers)) appState.moderation.mutedMembers = [];
  if (!Array.isArray(appState.moderation.revokedMembers)) appState.moderation.revokedMembers = [];
  if (!Array.isArray(appState.moderation.incidents)) appState.moderation.incidents = [];
  return appState.moderation;
}

// Central Comms Guard: Checks mutes and runs profanity/abuse detection before any message is posted
function checkAndEnforceModeration(senderName, rawText, channelLabel, recentMessages) {
  var mod = ensureModerationState();

  if (mod.revokedMembers.indexOf(senderName) !== -1) {
    alert("⛔ Account Comms Revoked:\nYour messaging privileges have been revoked by the Branch Committee.");
    return false;
  }
  if (mod.mutedMembers.indexOf(senderName) !== -1) {
    alert("🔇 Comms Muted:\nYour account is currently muted from posting in branch comms pending committee review.");
    return false;
  }

  var check = detectAbuseOrProfanity(rawText);
  if (!check.flagged) return true;

  // Increment strike count and auto-mute on flagged abuse/profanity
  mod.strikes[senderName] = (mod.strikes[senderName] || 0) + 1;
  if (mod.mutedMembers.indexOf(senderName) === -1) {
    mod.mutedMembers.push(senderName);
  }

  var contextSnap = (recentMessages || []).slice(-5).map(function(m) {
    return {
      sender: m.sender || m.from || senderName,
      time: m.time || "Now",
      text: m.text || ""
    };
  });
  contextSnap.push({
    sender: senderName,
    time: new Date().toTimeString().substring(0, 5),
    text: "[FLAGGED & BLOCKED] " + rawText
  });

  var newIncident = {
    id: "INC-" + Math.floor(1000 + Math.random() * 9000),
    member: senderName,
    channel: channelLabel || "Branch Comms",
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
    status: "active_ban",
    reason: check.reason + " (Strike #" + mod.strikes[senderName] + ")",
    offendingText: rawText,
    transcriptContext: contextSnap,
    internalDiscussion: [],
    votes: {}
  };

  mod.incidents.unshift(newIncident);

  if (sbClient) {
    sbClient.from("disciplinary_incidents").upsert([{
      id: newIncident.id,
      member: newIncident.member,
      timestamp: newIncident.timestamp,
      status: newIncident.status,
      reason: newIncident.reason,
      offending_text: newIncident.offendingText,
      transcript_context: newIncident.transcriptContext,
      internal_discussion: newIncident.internalDiscussion,
      votes: newIncident.votes
    }]).then(function() {});
  }

  saveState();
  updateAdminDrawerBadge();

  alert("🛡️ Message Blocked by Branch Safeguarding Filter\n\nReason: " + check.reason + "\n\nYour Comms access has been temporarily muted and logged for Committee review.");
  return false;
}

window.renderAdminDisciplinary = function() {
  var juniorLog = document.getElementById("admin-disciplinary-junior-log");
  var boardContainer = document.getElementById("admin-disciplinary-board");
  var mod = ensureModerationState();

  // 1. Active Junior Safeguarding Registry
  if (juniorLog) {
    var children = (appState.users || []).filter(function(u) { return isMemberUnder18(u); });
    var htmlJ = "";
    children.forEach(function(ch) {
      var comp = checkChildCompliance(ch);
      var parentLink = (appState.friendsAndFamily || []).find(function(f) {
        return (f.owner === ch.name && f.relation === "Parent" && f.status === "approved") ||
               (f.targetName === ch.name && (f.relation === "Daughter" || f.relation === "Son" || f.relation === "Child") && f.status === "approved");
      });
      var guardianName = parentLink ? (parentLink.owner === ch.name ? parentLink.targetName : parentLink.owner) : "Unlinked";

      htmlJ += 
        "<div style='background:#1e293b; padding:7px 9px; border-radius:6px; margin-bottom:5px; font-size:10px; display:flex; justify-content:space-between; align-items:center; border-left:3px solid " + (comp.compliant && comp.linkedParent ? "var(--green)" : "#ef4444") + ";'>" +
          "<div>" +
            "<strong>" + ch.name + "</strong> (" + ch.memberNo + ") • Guardian: <strong style='color:var(--safc-gold);'>" + guardianName + "</strong><br>" +
            "<span style='color:" + (comp.compliant && comp.linkedParent ? "var(--green)" : "#f87171") + "; font-weight:700;'>" +
              (comp.compliant && comp.linkedParent ? "✓ Verified Guardian Link Active" : (comp.deactivated ? "🔴 Account Locked (7-Day Grace Expired)" : "⏳ Pending Guardian Link (" + (comp.daysRemaining || 7) + "d left)")) +
            "</span>" +
          "</div>" +
          (!comp.linkedParent ? "<button class='btn btn-gold btn-sm' style='padding:2px 8px; font-size:9px;' onclick='window.adminQuickLinkGuardian(\"" + ch.name.replace(/'/g, "\\'") + "\")'>Link Guardian</button>" : "") +
        "</div>";
    });
    juniorLog.innerHTML = htmlJ || "<p class='text-xs text-muted'>No junior accounts registered.</p>";
  }

  // 2. Comms Mute Controls & Flagged Incidents Board
  if (!boardContainer) return;

  var mutedList = mod.mutedMembers || [];
  var htmlB =
    "<div class='admin-card' style='margin-bottom:10px;'>" +
      "<div class='flex-between' style='margin-bottom:6px;'>" +
        "<strong style='font-size:12px; color:var(--safc-gold);'>🔇 Muted Members (" + mutedList.length + ")</strong>" +
        "<button class='btn btn-outline btn-sm' style='padding:2px 8px; font-size:9px;' onclick='window.adminManualMutePrompt()'>+ Mute Member</button>" +
      "</div>";

  if (mutedList.length === 0) {
    htmlB += "<p class='text-xs text-muted'>No members are currently muted.</p>";
  } else {
    mutedList.forEach(function(mName) {
      var stCount = mod.strikes[mName] || 0;
      htmlB +=
        "<div style='display:flex; justify-content:space-between; align-items:center; background:#1e293b; padding:6px 8px; border-radius:6px; margin-bottom:4px; font-size:11px;'>" +
          "<span><strong>" + mName + "</strong> <span style='font-size:9px; color:#f87171;'>(Strikes: " + stCount + ")</span></span>" +
          "<button class='btn btn-outline btn-sm' style='padding:2px 8px; font-size:9px; color:var(--green); border-color:var(--green);' onclick='window.adminToggleMemberMute(\"" + mName.replace(/'/g, "\\'") + "\")'>Unmute ✓</button>" +
        "</div>";
    });
  }
  htmlB += "</div>";

  htmlB += "<div class='admin-card'><strong style='font-size:12px; color:var(--safc-gold); display:block; margin-bottom:8px;'>🚨 Flagged Comms Incidents (" + mod.incidents.length + ")</strong>";

  if (mod.incidents.length === 0) {
    htmlB += "<div class='text-xs text-muted'>✓ No flagged profanity or hostility incidents. Automated filter is active across Bus Chat, DMs, and Helpdesk.</div>";
  } else {
    mod.incidents.forEach(function(inc) {
      var votesObj = inc.votes || {};
      var upholdVotes = Object.keys(votesObj).filter(function(k) { return votesObj[k] === "uphold"; }).length;
      var pardonVotes = Object.keys(votesObj).filter(function(k) { return votesObj[k] === "pardon"; }).length;
      var isResolved = (inc.status !== "active_ban");

      htmlB +=
        "<div style='background:#1e293b; border-left:3px solid " + (isResolved ? "var(--green)" : "#ef4444") + "; padding:8px 10px; border-radius:6px; margin-bottom:8px; font-size:11px;'>" +
          "<div class='flex-between'>" +
            "<strong>" + inc.id + " • " + inc.member + " (" + (inc.channel || "Chat") + ")</strong>" +
            "<span style='font-size:9px; color:" + (isResolved ? "var(--green)" : "#f87171") + "; font-weight:700;'>" + (isResolved ? "RESOLVED (" + inc.status.toUpperCase() + ")" : "ACTIVE MUTE") + "</span>" +
          "</div>" +
          "<div style='font-size:10px; color:#fca5a5; margin-top:3px;'>Reason: " + inc.reason + "</div>" +
          "<div style='background:#0f172a; padding:5px 8px; border-radius:4px; margin:5px 0; font-size:10px; color:#cbd5e1;'>\"" + inc.offendingText + "\"</div>" +
          "<div style='display:flex; justify-content:space-between; align-items:center; gap:4px; margin-top:6px;'>" +
            "<button class='btn btn-outline btn-sm' style='padding:2px 8px; font-size:9px;' onclick='window.openTranscriptModal(\"" + inc.id + "\")'>📜 View Transcript</button>" +
            "<div style='display:flex; gap:4px;'>" +
              "<button class='btn btn-outline btn-sm' style='padding:2px 7px; font-size:9px; color:#f87171; border-color:#ef4444;' onclick='window.adminVoteDisciplinary(\"" + inc.id + "\", \"uphold\")'>🔨 Uphold (" + upholdVotes + ")</button>" +
              "<button class='btn btn-outline btn-sm' style='padding:2px 7px; font-size:9px; color:var(--green); border-color:var(--green);' onclick='window.adminVoteDisciplinary(\"" + inc.id + "\", \"pardon\")'>✓ Pardon & Unmute (" + pardonVotes + ")</button>" +
            "</div>" +
          "</div>" +
        "</div>";
    });
  }

  htmlB += "</div>";
  boardContainer.innerHTML = htmlB;
};

window.adminQuickLinkGuardian = async function(childName) {
  var guardName = prompt("🛡️ Link Adult Parent/Guardian for " + childName + "\n\nEnter Adult Member Name or Member # (e.g. Gary Miller or COX-084):");
  if (!guardName) return;

  var matchedAdult = (appState.users || []).find(function(u) {
    return !isMemberUnder18(u) && (u.name.toLowerCase() === guardName.trim().toLowerCase() || (u.memberNo && u.memberNo.toLowerCase() === guardName.trim().toLowerCase()));
  });
  var resolvedAdult = matchedAdult ? matchedAdult.name : guardName.trim();

  appState.friendsAndFamily.push({ id: Date.now(), owner: resolvedAdult, targetName: childName, relation: "Child", type: "Child", status: "approved" });
  appState.friendsAndFamily.push({ id: Date.now() + 1, owner: childName, targetName: resolvedAdult, relation: "Parent", type: "Adult", status: "approved" });

  var childUser = (appState.users || []).find(function(u) {
    return u && u.name && u.name.toLowerCase() === childName.toLowerCase();
  });
  if (childUser) {
    childUser.safeguardingStatus = "approved";
    childUser.linkedGuardian = resolvedAdult;
  }

  saveLocalCacheOnly();
  await window.pushMasterStateToCloud();
  window.renderAdminDisciplinary();
  window.refreshAllViews();
  alert("✓ " + childName + " is now linked to adult guardian " + resolvedAdult + ".");
};

window.adminToggleMemberMute = async function(memberName) {
  var mod = ensureModerationState();
  var idx = mod.mutedMembers.indexOf(memberName);
  if (idx !== -1) {
    mod.mutedMembers.splice(idx, 1);
  } else {
    mod.mutedMembers.push(memberName);
  }
  await window.pushMasterStateToCloud();
  window.renderAdminDisciplinary();
};

window.adminManualMutePrompt = async function() {
  var name = prompt("Enter Member Name to mute from Branch Comms:");
  if (!name || !name.trim()) return;
  var mod = ensureModerationState();
  if (mod.mutedMembers.indexOf(name.trim()) === -1) {
    mod.mutedMembers.push(name.trim());
    await window.pushMasterStateToCloud();
    window.renderAdminDisciplinary();
  }
};

window.adminVoteDisciplinary = async function(incId, decision) {
  var mod = ensureModerationState();
  var inc = mod.incidents.find(function(i) { return i.id === incId; });
  if (!inc) return;

  var adminName = (appState.currentUser && appState.currentUser.name) ? appState.currentUser.name : "Admin";
  if (!inc.votes) inc.votes = {};
  inc.votes[adminName] = decision;

  if (decision === "pardon") {
    inc.status = "pardoned";
    mod.mutedMembers = mod.mutedMembers.filter(function(m) { return m !== inc.member; });
  } else {
    inc.status = "upheld";
    if (mod.mutedMembers.indexOf(inc.member) === -1) mod.mutedMembers.push(inc.member);
  }

  await window.pushMasterStateToCloud();
  window.renderAdminDisciplinary();
  updateAdminDrawerBadge();
};

window.openTranscriptModal = function(incId) {
  var mod = ensureModerationState();
  var inc = mod.incidents.find(function(i) { return i.id === incId; });
  var modal = document.getElementById("modal-transcript");
  var body = document.getElementById("transcript-body");
  if (!inc || !modal || !body) return;

  var lines = (inc.transcriptContext || []).map(function(m) {
    var isFlagged = m.text && m.text.indexOf("[FLAGGED") === 0;
    return "<div style='padding:6px 8px; margin-bottom:4px; border-radius:6px; background:" + (isFlagged ? "#7f1d1d" : "#0f172a") + "; font-size:11px;'>" +
      "<strong>" + m.sender + "</strong> <span style='font-size:9px; color:#94a3b8;'>(" + m.time + ")</span><br>" +
      "<span>" + m.text + "</span>" +
    "</div>";
  }).join("");

  body.innerHTML =
    "<div style='font-size:11px; color:var(--safc-gold); margin-bottom:6px;'>Incident " + inc.id + " • " + inc.member + " • " + inc.timestamp + "</div>" +
    (lines || "<div class='text-xs text-muted'>No surrounding transcript messages recorded.</div>");

  modal.style.display = "flex";
  window.syncBodyScrollLock();
};

window.closeTranscriptModal = function() {
  var modal = document.getElementById("modal-transcript");
  if (modal) modal.style.display = "none";
  window.syncBodyScrollLock();
};

// --- HOME MATCHDAY HUD ---
function isHomeBusBookingUnpaid(b) {
  if (!b) return false;
  var fare = Number(b.total || 0);
  if (fare <= 0 || b.isFreeBusBooking) return false;
  if (b.paid === false) return true;
  var pStatus = String(b.paymentStatus || "").toLowerCase();
  if (pStatus === "unpaid" || pStatus === "pending" || pStatus === "due") return true;
  return false;
}

function isAwayRegistrationUnpaid(r) {
  if (!r || !r.allocated) return false;
  if (r.paid === true) return false;
  if (String(r.paymentStatus || "").toLowerCase() === "paid") return false;
  return true;
}

window.openHomeBusMatchFromAction = function(matchId) {
  if (matchId) appState.selectedHomeMatchId = matchId;
  window.openTravelView("home");
};

window.openAwayFixtureFromAction = function(fixtureId) {
  window.openTravelView("away");
  if (fixtureId) {
    var sel = document.getElementById("member-away-game-select");
    if (sel) {
      sel.value = String(fixtureId);
      if (typeof renderMemberAwayView === "function") renderMemberAwayView();
    }
  }
};

window.renderHUDView = function() {
  var user = getCurrentUserRecord();
  if (!user) return;

  var isU18 = isMemberUnder18(user);
  window.updateBalanceDisplay();

  // 1. Urgent Matchday Broadcast Banner (#hud-urgent-banner)
  var urgentBanner = document.getElementById("hud-urgent-banner");
  if (urgentBanner) {
    var urgentNotice = (appState.announcements || []).find(function(a) {
      var readList = Array.isArray(a.readBy) ? a.readBy : [];
      return !a.archived && a.isUrgent && readList.indexOf(user.name) === -1;
    });
    if (urgentNotice) {
      urgentBanner.style.display = "block";
      urgentBanner.innerHTML =
        "<div style='display:flex; justify-content:space-between; align-items:flex-start; gap:8px;'>" +
          "<div><strong style='color:#fde047; display:block; margin-bottom:2px;'>🚨 URGENT BRANCH NOTICE: " + urgentNotice.title + "</strong>" +
          "<span>" + (urgentNotice.content || "") + "</span></div>" +
          "<button type='button' class='btn btn-outline btn-sm' style='padding:2px 8px; font-size:10px; color:#fff; border-color:rgba(255,255,255,0.5); flex-shrink:0;' onclick='window.dismissAnnouncement(\"" + urgentNotice.id + "\")'>Dismiss</button>" +
        "</div>";
    } else {
      urgentBanner.style.display = "none";
    }
  }

  // 2. Fundraiser Quick-Jump Card & Away EOI Quick-Jump Card
  var meta = getCardMetaDefaults();
  var totalCardTeams = (appState.footballCard && appState.footballCard.length) ? appState.footballCard.length : (meta.teamCount || 40);
  var soldCount = (appState.footballCard || []).filter(function(sq) { return !!sq.claimedBy; }).length;
  var pricePerSq = Number(meta.pricePerTeam || 2.00);
  var maxPot = totalCardTeams * pricePerSq;
  var winPrize = (meta.prizeMode === "custom") ? Number(meta.winnerPrize || 0) : (maxPot * 0.5);

  var soldCountElem = document.getElementById("hud-pulse-card-sold");
  var barElem = document.getElementById("hud-pulse-card-bar");
  var pulseMetaEl = document.getElementById("hud-pulse-card-meta");
  if (soldCountElem) {
    soldCountElem.textContent = (meta.status === "completed")
      ? ("🏆 Won by " + (meta.winnerMember || "Member"))
      : (soldCount + " / " + totalCardTeams + " Claimed");
  }
  if (barElem) barElem.style.width = Math.min(100, Math.round((soldCount / totalCardTeams) * 100)) + "%";
  if (pulseMetaEl) {
    pulseMetaEl.textContent = "£" + pricePerSq.toFixed(2) + " / team • £" + winPrize.toFixed(2) + " prize";
  }

  var quickAwayTitle = document.getElementById("hud-quick-away-title");
  var quickAwaySub = document.getElementById("hud-quick-away-sub");
  var upcomingAwayHud = getUpcomingAwayFixtures();
  if (quickAwayTitle && quickAwaySub) {
    if (upcomingAwayHud.length > 0) {
      var nextAway = upcomingAwayHud[0];
      quickAwayTitle.textContent = nextAway.opponent + " (A)";
      quickAwaySub.textContent = (nextAway.date || "") + " • " + (nextAway.status === "Closed" ? "EOI Closed" : "EOI Open");
    } else {
      quickAwayTitle.textContent = "Away Ticket EOI";
      quickAwaySub.textContent = "Check upcoming away ballots";
    }
  }

  // 3 & 4. Featured "Next Home Bus" Hero Card (with Seat Progress Bar, Pickup Line & Full-Width Weather)
  var upcomingHudHome = getUpcomingHomeMatches();
  var activeMatch = upcomingHudHome.find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || upcomingHudHome[0] || (appState.homeMatches || [])[0];
  var nextFixture = activeMatch ? {
    id: activeMatch.id,
    opponent: activeMatch.opponent,
    type: "HOME",
    competition: activeMatch.competition || "Premier League",
    venue: activeMatch.venue || "Stadium of Light",
    dateTime: activeMatch.kickoffIso || activeMatch.dateTime || "2027-01-02T15:00:00Z",
    dateDisplay: (activeMatch.date || "") + " • " + (activeMatch.time || "15:00"),
    kickoffTime: activeMatch.time || "15:00",
    coordinates: { lat: 54.9146, lon: -1.3882 }
  } : null;

  var statusCard = document.getElementById("hud-travel-card-status");
  var busStatusPill = document.getElementById("hud-bus-status-pill");
  var busSeatsBar = document.getElementById("hud-bus-seats-bar");
  var busSeatsStatus = document.getElementById("hud-bus-seats-status");
  var pickupLineElem = document.getElementById("hud-pickup-line");

  if (nextFixture && activeMatch) {
    var typePill = document.getElementById("hud-match-type-pill");
    var dateElem = document.getElementById("hud-next-match-date");
    var titleElem = document.getElementById("hud-next-match-title");
    var venueElem = document.getElementById("hud-next-match-venue");

    if (typePill) {
      typePill.textContent = "NEXT HOME BUS • " + (nextFixture.competition || "PREMIER LEAGUE").toUpperCase();
    }
    if (dateElem) dateElem.textContent = nextFixture.dateDisplay;
    if (titleElem) titleElem.textContent = "Sunderland vs " + nextFixture.opponent;
    var venueDisplay = (nextFixture.venue || "Stadium of Light");
    if (venueElem) venueElem.textContent = venueDisplay + " • " + (nextFixture.competition || "Premier League");

    var poolStats = getMatchPoolCapacityStats(activeMatch);
    var matchIsFree = isMatchFreeBus(activeMatch);
    var matchIsOpen = (activeMatch.bookingStatus === "open");

    if (busStatusPill) {
      if (matchIsFree && matchIsOpen) {
        busStatusPill.textContent = "FREE BUS";
        busStatusPill.className = "status-pill status-pill-success";
      } else if (matchIsOpen) {
        busStatusPill.textContent = "BOOKINGS OPEN";
        busStatusPill.className = "status-pill status-pill-success";
      } else {
        busStatusPill.textContent = "CLOSED";
        busStatusPill.className = "status-pill status-pill-muted";
      }
    }

    var pctBooked = poolStats.totalPublicCap > 0
      ? Math.min(100, Math.round((poolStats.totalPublicBooked / poolStats.totalPublicCap) * 100))
      : 100;
    if (busSeatsBar) busSeatsBar.style.width = pctBooked + "%";
    if (busSeatsStatus) {
      var remaining = Math.max(0, poolStats.remainingCoxhoeSeats);
      busSeatsStatus.textContent = poolStats.totalPublicBooked + " / " + poolStats.totalPublicCap + " booked (" + remaining + " left)";
    }

    var bookedBus = (appState.bookings && Array.isArray(appState.bookings))
      ? appState.bookings.find(function(b) {
          return String(b.matchId) === String(activeMatch.id) &&
                 ((b.name && b.name.toLowerCase().indexOf(user.name.toLowerCase()) !== -1) ||
                  (b.bookedBy && b.bookedBy.toLowerCase() === user.name.toLowerCase()));
        })
      : null;

    if (statusCard) {
      statusCard.style.display = (appState.modules && !appState.modules.travel) ? "none" : "block";
      var unpaidAdd = isUserActivePaidMember(user) ? 0 : NON_MEMBER_BUS_SURCHARGE;
      var firstBus = (activeMatch.buses && activeMatch.buses[0]) ? activeMatch.buses[0] : { adultFare: 12, juniorFare: 8 };
      var displayAdult = matchIsFree ? 0 : (Number(firstBus.adultFare || 12) + unpaidAdd);
      var displayJunior = matchIsFree ? 0 : (Number(firstBus.juniorFare || 8) + unpaidAdd);

      if (bookedBus) {
        var stopLabel = normalizeStopName(getDynamicStopDisplay(activeMatch.id, bookedBus.busId, bookedBus.stop));
        statusCard.innerHTML =
          "<div class='flex-between'>" +
            "<div><strong style='color:var(--green);'>✓ Coach Seat Confirmed</strong>" +
            "<div class='text-xs text-muted'>Pickup: " + stopLabel + " • Bus #" + (bookedBus.busId || 1) + "</div></div>" +
            "<button type='button' class='btn btn-outline btn-sm' onclick=\"window.openTravelView('home')\">Manage</button>" +
          "</div>";
      } else {
        var rateCopy = matchIsFree
          ? "FREE Member Reward Coach (£0.00)"
          : ("£" + displayAdult.toFixed(2) + " Adult • £" + displayJunior.toFixed(2) + " Junior" + (unpaidAdd > 0 ? " (incl. +£5 non-member)" : ""));
        statusCard.innerHTML =
          "<div class='flex-between'>" +
            "<div><strong>Official Branch Coach</strong><div class='text-xs text-muted tabular-nums'>" + rateCopy + "</div></div>" +
            "<button type='button' class='btn btn-red btn-sm' onclick=\"window.openTravelView('home')\">" + (matchIsOpen ? "Book Seat" : "View") + "</button>" +
          "</div>";
      }
    }

    // Concise Pickup Location + Departure Time line (no ticking countdown tile)
    if (pickupLineElem) {
      var pickupText = "⚽ Kick-off: " + (nextFixture.kickoffTime || "15:00");
      if (activeMatch.buses && activeMatch.buses.length > 0) {
        var targetBus = bookedBus
          ? (activeMatch.buses.find(function(b) { return Number(b.busId || 1) === Number(bookedBus.busId || 1); }) || activeMatch.buses[0])
          : activeMatch.buses[0];
        var busStops = (targetBus && targetBus.stops && targetBus.stops.length > 0) ? targetBus.stops : DEFAULT_STOPS;
        var chosenStopObj = busStops[0];
        if (bookedBus && bookedBus.stop) {
          var cleanBooked = normalizeStopName(bookedBus.stop).split("(")[0].trim().toLowerCase();
          var foundSt = busStops.find(function(s) { return normalizeStopName(s.name).trim().toLowerCase() === cleanBooked; });
          if (foundSt) chosenStopObj = foundSt;
        }
        if (chosenStopObj && chosenStopObj.name) {
          var stopClean = normalizeStopName(chosenStopObj.name).trim();
          pickupText = "🚌 Pickup: " + stopClean + (chosenStopObj.time ? (" • " + chosenStopObj.time.trim()) : "");
        }
      }
      pickupLineElem.textContent = pickupText;
    }

    if (typeof fetchLiveMatchWeather === "function") {
      fetchLiveMatchWeather(venueDisplay, nextFixture.coordinates, nextFixture.dateTime);
    }
  }

  // 5. Action Required Banner (#hud-actions-box) — STRICTLY Unpaid Items Only
  // Shown ONLY when the signed-in member has:
  //   (1) An unpaid Home Bus booking with fare > £0 (excludes £0 Free Reward Buses / Free Admin Reserved Seats)
  //   (2) An allocated Away Ticket registration not yet marked paid
  //   (3) An unpaid current-season annual membership (membershipStatus !== "active")
  var actionsBox = document.getElementById("hud-actions-box");
  var actionsList = document.getElementById("hud-actions-list");
  if (actionsBox && actionsList) {
    var actionItems = [];
    var userLower = String(user.name || "").toLowerCase();
    var userNoLower = String(user.memberNo || "").toLowerCase();

    // (1) Unpaid Home Bus seats (> £0)
    var myUnpaidBusBookings = (appState.bookings || []).filter(function(b) {
      if (!isHomeBusBookingUnpaid(b)) return false;
      var matchesUser =
        (b.bookedBy && String(b.bookedBy).toLowerCase() === userLower) ||
        (b.name && String(b.name).toLowerCase() === userLower) ||
        (userNoLower && b.bookedByMemberNo && String(b.bookedByMemberNo).toLowerCase() === userNoLower);
      return matchesUser;
    });

    if (myUnpaidBusBookings.length > 0) {
      var busByMatch = {};
      myUnpaidBusBookings.forEach(function(b) {
        var key = String(b.matchId || "home-bus");
        if (!busByMatch[key]) busByMatch[key] = { matchId: b.matchId, count: 0, totalDue: 0 };
        busByMatch[key].count += 1;
        busByMatch[key].totalDue += Number(b.total || 0);
      });
      Object.keys(busByMatch).forEach(function(key) {
        var grp = busByMatch[key];
        var mObj = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(grp.matchId); });
        var matchLabel = mObj ? ("Sunderland vs " + mObj.opponent) : "Home Bus Booking";
        var seatLabel = grp.count === 1 ? "1 seat" : (grp.count + " seats");
        actionItems.push(
          "<div class='flex-between' style='padding:4px 0;' data-action-type='unpaid-bus'>" +
            "<span class='text-xs'>🚌 <strong>Home Bus Payment Due:</strong> " + matchLabel + " (" + seatLabel + " • £" + grp.totalDue.toFixed(2) + ").</span>" +
            "<button type='button' class='btn btn-gold btn-sm' style='flex-shrink:0;' onclick=\"window.openHomeBusMatchFromAction('" + String(grp.matchId || "").replace(/'/g, "\\'") + "')\">View</button>" +
          "</div>"
        );
      });
    }

    // (2) Unpaid Allocated Away Tickets
    var myUnpaidAwayRegs = (appState.awayRegistrations || []).filter(function(r) {
      if (!isAwayRegistrationUnpaid(r)) return false;
      var matchesUser =
        (r.memberName && String(r.memberName).toLowerCase() === userLower) ||
        (r.submittedBy && String(r.submittedBy).toLowerCase() === userLower) ||
        (Array.isArray(r.party) && r.party.some(function(p) { return String(p).toLowerCase().indexOf(userLower) !== -1; }));
      return matchesUser;
    });

    if (myUnpaidAwayRegs.length > 0) {
      var awayByFix = {};
      myUnpaidAwayRegs.forEach(function(r) {
        var key = String(r.fixtureId || "away");
        if (!awayByFix[key]) awayByFix[key] = { fixtureId: r.fixtureId, count: 0 };
        awayByFix[key].count += (r.individualized ? 1 : ((r.party && r.party.length) ? r.party.length : 1));
      });
      Object.keys(awayByFix).forEach(function(key) {
        var grp = awayByFix[key];
        var afix = (appState.awayFixtures || []).find(function(f) { return String(f.id) === String(grp.fixtureId); });
        var awayLabel = afix ? (afix.opponent + " (A)" + (afix.date ? " on " + afix.date : "")) : "Away Fixture";
        var pkgTotal = afix ? (Number(afix.packagePrice || 45) * grp.count) : 0;
        var priceNote = pkgTotal > 0 ? (" • £" + pkgTotal.toFixed(2) + " due") : "";
        actionItems.push(
          "<div class='flex-between text-xs' style='padding:4px 0;' data-action-type='unpaid-away'>" +
            "<span>🎟️ <strong>Away Ticket Payment Due:</strong> " + awayLabel + priceNote + ".</span>" +
            "<button type='button' class='btn btn-gold btn-sm' style='flex-shrink:0;' onclick=\"window.openAwayFixtureFromAction('" + String(grp.fixtureId || "").replace(/'/g, "\\'") + "')\">View</button>" +
          "</div>"
        );
      });
    }

    // (3) Unpaid Current-Season Annual Membership
    if (!isUserActivePaidMember(user)) {
      var activeSeason = (appState.duesConfig && appState.duesConfig.activeSeason) ? appState.duesConfig.activeSeason : "2026/27";
      var dueFee = isU18
        ? Number((appState.duesConfig && appState.duesConfig.juniorFee) || 5)
        : (user.membershipTier === "Senior"
            ? Number((appState.duesConfig && appState.duesConfig.seniorFee) || 5)
            : Number((appState.duesConfig && appState.duesConfig.adultFee) || 10));
      actionItems.push(
        "<div class='flex-between' style='padding:4px 0;' data-action-type='unpaid-membership'>" +
          "<span class='text-xs'>💳 <strong>Annual Membership Unpaid (" + activeSeason + "):</strong> £" + dueFee.toFixed(2) + " due to remove the +£5 Home Bus surcharge and unlock Away EOI.</span>" +
          "<button type='button' class='btn btn-gold btn-sm' style='flex-shrink:0;' onclick='window.openProfileView()'>View</button>" +
        "</div>"
      );
    }

    if (actionItems.length > 0) {
      actionsBox.style.display = "block";
      actionsList.innerHTML = actionItems.join("<hr style='border:none; border-top:1px solid var(--surface-border); margin:6px 0;'/>");
    } else {
      actionsBox.style.display = "none";
      actionsList.innerHTML = "";
    }
  }

  // 6. Rich Announcements Feed (Latest Pinned/Unread Preview on Home + Full Feed in Comms Hub)
  var activeNotices = (appState.announcements || []).filter(function(item) { return item && !item.archived; });
  var unreadNotices = activeNotices.filter(function(item) {
    var readList = Array.isArray(item.readBy) ? item.readBy : [];
    return readList.indexOf(user.name) === -1;
  });

  function buildAnnouncementCard(item, isRead) {
    var itemCard = document.createElement("div");
    itemCard.className = "card";
    itemCard.style.cssText = "margin-bottom:10px; padding:13px 14px; border-left:3.5px solid " + (item.isUrgent ? "#ef4444" : "var(--safc-gold)") + ";";
    var bodyText = item.content || item.body || "";

    var mediaHtml = "";
    if (item.imageUrl) {
      mediaHtml += "<img src='" + item.imageUrl + "' class='announcement-banner-img' alt='Announcement Image' onerror='this.style.display=\"none\"' />";
    }
    if (item.linkUrl) {
      mediaHtml += "<a href='" + item.linkUrl + "' target='_blank' rel='noopener noreferrer' class='announcement-link-btn'>🔗 " + (item.linkText || "View Link") + " ➔</a>";
    }

    itemCard.innerHTML =
      "<div class='flex-between' style='margin-bottom:5px;'>" +
        "<strong style='font-size:13.5px;'>" + (item.isUrgent ? "🚨 " : "") + item.title + "</strong>" +
        "<span class='text-xs text-muted tabular-nums'>" + (item.date || "") + "</span>" +
      "</div>" +
      "<div class='text-xs' style='color:var(--text-secondary); line-height:1.45; margin-bottom:8px;'>" + bodyText + "</div>" +
      (mediaHtml ? "<div style='margin-bottom:8px;'>" + mediaHtml + "</div>" : "") +
      "<div class='flex-between' style='border-top:1px solid var(--surface-border); padding-top:8px;'>" +
        "<button type='button' class='btn btn-outline btn-sm' onclick='window.reactAnnouncement(\"" + item.id + "\")'>👍 " + (item.reactions || 0) + "</button>" +
        (!isRead
          ? "<button type='button' class='btn btn-outline btn-sm' style='color:var(--active-accent-ink); border-color:var(--safc-gold);' onclick='window.dismissAnnouncement(\"" + item.id + "\")'>✓ Mark Read</button>"
          : "<span class='status-pill status-pill-muted'>Read</span>") +
      "</div>";
    return itemCard;
  }

  var newsContainer = document.getElementById("hud-news-feed");
  if (newsContainer) {
    newsContainer.innerHTML = "";
    var homePreviewList = unreadNotices.length > 0 ? unreadNotices.slice(0, 2) : activeNotices.slice(0, 1);
    if (homePreviewList.length === 0) {
      newsContainer.innerHTML = "<div class='empty-state-box'>✓ You're all caught up! No branch announcements right now.</div>";
    } else {
      homePreviewList.forEach(function(item) {
        var readList = Array.isArray(item.readBy) ? item.readBy : [];
        newsContainer.appendChild(buildAnnouncementCard(item, readList.indexOf(user.name) !== -1));
      });
    }
  }

  var commsNewsContainer = document.getElementById("comms-announcements-feed");
  if (commsNewsContainer) {
    commsNewsContainer.innerHTML = "";
    if (activeNotices.length === 0) {
      commsNewsContainer.innerHTML = "<div class='empty-state-box'>No official branch announcements posted yet.</div>";
    } else {
      activeNotices.forEach(function(item) {
        var readList = Array.isArray(item.readBy) ? item.readBy : [];
        commsNewsContainer.appendChild(buildAnnouncementCard(item, readList.indexOf(user.name) !== -1));
      });
    }
  }
};

window.reactAnnouncement = function(postId) {
  var post = (appState.announcements || []).find(function(a) { return String(a.id) === String(postId); });
  if (post) {
    post.reactions = (post.reactions || 0) + 1;
    saveState();
    window.renderHUDView();
  }
};

window.dismissAnnouncement = function(postId) {
  var post = (appState.announcements || []).find(function(a) { return String(a.id) === String(postId); });
  if (post) {
    if (!Array.isArray(post.readBy)) post.readBy = [];
    var cur = appState.currentUser ? appState.currentUser.name : "Gary Miller";
    if (post.readBy.indexOf(cur) === -1) {
      post.readBy.push(cur);
    }
    saveState();
    window.renderHUDView();
    if (sbClient) {
      sbClient.from("announcements").update({ read_by: post.readBy }).eq("id", post.id).then(function() {});
    }
  }
};

// --- MEMBER TRAVEL & MULTI-BOOKING ---
var currentBookingParty = [];

function getDynamicStopDisplay(matchId, busId, rawStop) {
  if (!rawStop) return "Pickup TBA";
  var cleanName = normalizeStopName(rawStop).split("(")[0].trim().toLowerCase();
  var match = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(matchId); });
  if (match && match.buses) {
    var bus = match.buses.find(function(b, idx) {
      return String(b.busId || (idx + 1)) === String(busId || 1);
    }) || match.buses[0];
    if (bus && bus.stops) {
      var foundStop = bus.stops.find(function(s) { return normalizeStopName(s.name).trim().toLowerCase() === cleanName; });
      if (foundStop) return normalizeStopName(foundStop.name) + " (" + foundStop.time + ")";
    }
  }
  return normalizeStopName(rawStop);
}

// Resolve who originally paid for a booking (ensures refunds never go to U18s or non-payers)
function resolveBookingPayer(booking) {
  if (!booking) return getCurrentUserRecord();

  // 1. Explicit bookedBy field on booking
  if (booking.bookedBy) {
    var explicitPayer = (appState.users || []).find(function(u) {
      return u.name.toLowerCase() === booking.bookedBy.toLowerCase();
    });
    if (explicitPayer && !isMemberUnder18(explicitPayer)) return explicitPayer;
  }

  // 2. Check Forensic Audit Trail for who paid for this booking
  var cleanPassenger = (booking.name || "").split("(")[0].trim().toLowerCase();
  var auditMatch = (appState.masterAuditTrail || []).find(function(t) {
    return t.category === "BUS_BOOKING" && t.debit > 0 && t.desc && t.desc.toLowerCase().indexOf(cleanPassenger) !== -1;
  });
  if (auditMatch && auditMatch.actor) {
    var auditPayer = (appState.users || []).find(function(u) {
      return u.name.toLowerCase() === auditMatch.actor.toLowerCase();
    });
    if (auditPayer && !isMemberUnder18(auditPayer)) return auditPayer;
  }

  // 3. Check if passenger is a Child/U18 -> route refund to their linked Adult Guardian
  var passengerUser = (appState.users || []).find(function(u) {
    return cleanPassenger.indexOf(u.name.toLowerCase()) !== -1;
  });

  if (passengerUser && isMemberUnder18(passengerUser)) {
    var parentLink = (appState.friendsAndFamily || []).find(function(f) {
      return (f.owner === passengerUser.name && f.relation === "Parent") ||
             (f.targetName === passengerUser.name && (f.relation === "Daughter" || f.relation === "Son" || f.relation === "Child"));
    });
    if (parentLink) {
      var guardianName = (parentLink.owner === passengerUser.name) ? parentLink.targetName : parentLink.owner;
      var guardianUser = (appState.users || []).find(function(u) {
        return u.name.toLowerCase() === guardianName.toLowerCase();
      });
      if (guardianUser) return guardianUser;
    }
  }

  // 4. Fallback to passenger if they are an Adult, otherwise default adult payer
  if (passengerUser && !isMemberUnder18(passengerUser)) return passengerUser;
  var cur = getCurrentUserRecord();
  if (!isMemberUnder18(cur)) return cur;

  return (appState.users || []).find(function(u) { return !isMemberUnder18(u); }) || cur;
}

// Check if a passenger is already booked on this match
function isPassengerBookedOnMatch(matchId, personName) {
  var target = (personName || "").trim().toLowerCase();
  return (appState.bookings || []).some(function(b) {
    if (String(b.matchId) !== String(matchId)) return false;
    var names = (b.name || "").split(",").map(function(n) {
      return n.replace(/\(.*?\)/g, "").trim().toLowerCase();
    });
    return names.indexOf(target) !== -1;
  });
}

function initBookingParty() {
  var user = getCurrentUserRecord();
  var upcomingMatches = getUpcomingHomeMatches();
  var activeMatch = upcomingMatches.find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || upcomingMatches[0];
  if (!activeMatch) return;

  var leadAlreadyBooked = isPassengerBookedOnMatch(activeMatch.id, user.name);

  currentBookingParty = [{
    id: "lead-" + user.name,
    name: user.name,
    type: isMemberUnder18(user) ? "Child" : (user.category || "Adult"),
    isLead: true,
    alreadyBooked: leadAlreadyBooked,
    checked: !leadAlreadyBooked
  }];

  var myFriends = (appState.friendsAndFamily || []).filter(function(f) {
    return f.owner === user.name && f.status === "approved";
  });

  myFriends.forEach(function(f) {
    var friendBooked = isPassengerBookedOnMatch(activeMatch.id, f.targetName);
    currentBookingParty.push({
      id: "fnf-" + f.targetName,
      name: f.targetName,
      type: f.type || "Adult",
      relation: f.relation,
      isLinked: true,
      alreadyBooked: friendBooked,
      checked: false
    });
  });
}

function renderBusBookingView() {
  var fixSelect = document.getElementById("member-home-fixture-select");
  var upcomingMatches = getUpcomingHomeMatches();
  var activeMatch = upcomingMatches.find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || upcomingMatches[0] || null;

  if (activeMatch && String(appState.selectedHomeMatchId) !== String(activeMatch.id)) {
    appState.selectedHomeMatchId = activeMatch.id;
  }

  if (fixSelect) {
    fixSelect.innerHTML = "";
    if (upcomingMatches.length > 0) {
      var curVal = activeMatch ? activeMatch.id : upcomingMatches[0].id;
      upcomingMatches.forEach(function(m) {
        var opt = document.createElement("option");
        opt.value = m.id;
        var tag = (m.bookingStatus === "open") ? "🟢 Open" : "⚪ Draft";
        var freeTag = isMatchFreeBus(m) ? " • FREE" : "";
        var compLabel = (m.competition && m.competition !== "Premier League") ? (" • " + m.competition) : "";
        opt.textContent = m.opponent + " (H)" + compLabel + " • " + m.date + " [" + tag + freeTag + "]";
        if (String(m.id) === String(curVal)) opt.selected = true;
        fixSelect.appendChild(opt);
      });
    } else {
      var emptyOpt = document.createElement("option");
      emptyOpt.value = "";
      emptyOpt.textContent = "No upcoming home fixtures scheduled";
      emptyOpt.disabled = true;
      emptyOpt.selected = true;
      fixSelect.appendChild(emptyOpt);
    }
  }

  var draftNotice = document.getElementById("travel-draft-notice");
  var activeControls = document.getElementById("travel-active-booking-controls");
  var titleElem = document.getElementById("travel-coach-title");

  if (titleElem) {
    titleElem.textContent = activeMatch ? ("Sunderland vs " + activeMatch.opponent) : "No Upcoming Home Fixtures";
  }

  if (activeMatch && activeMatch.bookingStatus === "open") {
    if (draftNotice) draftNotice.style.display = "none";
    if (activeControls) activeControls.style.display = "block";
  } else {
    if (draftNotice) draftNotice.style.display = "block";
    if (activeControls) activeControls.style.display = "none";
    return;
  }

  var buses = (activeMatch && activeMatch.buses) ? activeMatch.buses : [];
  buses.forEach(function(b, idx) {
    if (!b.busId) b.busId = idx + 1;
  });
  appState.selectedBookingBusId = buses[0] ? buses[0].busId : 1;

  initBookingParty();
  window.updateBookingCoachUI();
}

window.handleMemberFixtureSelect = function(matchId) {
  appState.selectedHomeMatchId = matchId;
  saveState();
  renderBusBookingView();
};

function getBusPublicBookedCount(matchId, busId) {
  var total = 0;
  (appState.bookings || []).forEach(function(b) {
    if (b && String(b.matchId) === String(matchId) && String(b.busId || 1) === String(busId) && !b.isAdminReserved) {
      var seats = (b.adults || 0) + (b.juniors || 0);
      total += (seats > 0 ? seats : 1);
    }
  });
  return total;
}

function getBusReservedBookedCount(matchId, busId) {
  var total = 0;
  (appState.bookings || []).forEach(function(b) {
    if (b && String(b.matchId) === String(matchId) && String(b.busId || 1) === String(busId) && b.isAdminReserved) {
      var seats = (b.adults || 0) + (b.juniors || 0);
      total += (seats > 0 ? seats : 1);
    }
  });
  return total;
}

function resolveTargetBusAndPricing(activeMatch, chosenStop, busPref, useAdminReserved) {
  var buses = (activeMatch && Array.isArray(activeMatch.buses) && activeMatch.buses.length > 0)
    ? activeMatch.buses
    : createDefaultHomeMatchBuses(activeMatch ? activeMatch.competition : "Premier League");
  var bus1 = buses[0];
  var isVillage = !isCoxhoePickup(chosenStop);
  var targetBus = bus1;

  if (useAdminReserved) {
    var prefBusRes = (busPref && busPref !== "none") ? buses.find(function(b, idx) {
      return String(b.busId || (idx + 1)) === String(busPref) && (getBusReservedCapacity(b) - getBusReservedBookedCount(activeMatch.id, b.busId || (idx + 1))) > 0;
    }) : null;
    if (prefBusRes && (!isVillage || String(prefBusRes.busId || 1) === String(bus1.busId || 1))) {
      targetBus = prefBusRes;
    } else {
      var anyResBus = buses.find(function(b, idx) {
        if (isVillage && idx > 0) return false;
        return (getBusReservedCapacity(b) - getBusReservedBookedCount(activeMatch.id, b.busId || (idx + 1))) > 0;
      });
      if (anyResBus) targetBus = anyResBus;
    }
    var resIsFree = !!(targetBus && (targetBus.reservedSeatsFree || targetBus.isFreeBus));
    return {
      targetBus: targetBus,
      isFree: resIsFree,
      adultFare: resIsFree ? 0.00 : Number(targetBus.adultFare != null ? targetBus.adultFare : 12.00),
      juniorFare: resIsFree ? 0.00 : Number(targetBus.juniorFare != null ? targetBus.juniorFare : 8.00)
    };
  }

  if (isVillage) {
    targetBus = bus1;
  } else {
    var prefBus = (busPref && busPref !== "none") ? buses.find(function(b, idx) {
      return String(b.busId || (idx + 1)) === String(busPref);
    }) : null;
    if (prefBus && (getBusPublicCapacity(prefBus) - getBusPublicBookedCount(activeMatch.id, prefBus.busId || 1)) > 0) {
      targetBus = prefBus;
    } else {
      var availableBus = buses.find(function(b, idx) {
        return (getBusPublicCapacity(b) - getBusPublicBookedCount(activeMatch.id, b.busId || (idx + 1))) > 0;
      });
      if (availableBus) targetBus = availableBus;
    }
  }

  var isFree = isMatchFreeBus(activeMatch, isVillage ? String(bus1.busId || 1) : busPref) || !!(targetBus && targetBus.isFreeBus);
  return {
    targetBus: targetBus,
    isFree: isFree,
    adultFare: isFree ? 0.00 : Number(targetBus.adultFare != null ? targetBus.adultFare : 12.00),
    juniorFare: isFree ? 0.00 : Number(targetBus.juniorFare != null ? targetBus.juniorFare : 8.00)
  };
}

function syncBusPreferenceOptions(activeMatch) {
  var prefSelect = document.getElementById("booking-bus-preference");
  var prefNote = document.getElementById("booking-bus-preference-note");
  var stopSelect = document.getElementById("booking-stop");
  if (!prefSelect || !activeMatch) return;

  var buses = (activeMatch.buses && activeMatch.buses.length > 0) ? activeMatch.buses : createDefaultHomeMatchBuses(activeMatch.competition);
  var chosenStop = stopSelect ? stopSelect.value : "Coxhoe Londis Shop";
  var isVillage = !isCoxhoePickup(chosenStop);
  var prevPref = prefSelect.value || "none";

  prefSelect.innerHTML = "";
  var optNone = document.createElement("option");
  optNone.value = "none";
  optNone.textContent = "No Preference";
  prefSelect.appendChild(optNone);

  buses.forEach(function(b, idx) {
    var bId = String(b.busId || (idx + 1));
    var opt = document.createElement("option");
    opt.value = bId;
    var routeTag = idx === 0 ? "All Villages & Coxhoe" : "Coxhoe Only";
    opt.textContent = (b.title || ("Bus " + (idx + 1))) + " (" + routeTag + ")" + (b.isFreeBus ? " • FREE" : "");
    if (isVillage && idx > 0) {
      opt.disabled = true;
      opt.textContent += " — Unavailable for village pick-up";
    }
    prefSelect.appendChild(opt);
  });

  if (isVillage && prevPref !== "none" && prevPref !== String(buses[0].busId || 1)) {
    prefSelect.value = String(buses[0].busId || 1);
  } else {
    var exists = Array.prototype.some.call(prefSelect.options || [], function(o) { return o.value === prevPref && !o.disabled; });
    prefSelect.value = exists ? prevPref : "none";
  }

  if (prefNote) {
    var baseDisclaimer = "Bus preference is not guaranteed if another bus also serves your pick-up point.";
    prefNote.textContent = isVillage && buses.length > 1
      ? baseDisclaimer + " Village pick-ups outside Coxhoe are automatically guaranteed on Bus 1."
      : baseDisclaimer;
  }
}

window.updateBookingCoachUI = function() {
  var upcomingMatches = getUpcomingHomeMatches();
  var activeMatch = upcomingMatches.find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || upcomingMatches[0];
  if (!activeMatch) return;

  var stats = getMatchPoolCapacityStats(activeMatch);
  var buses = stats.buses;
  var bus1 = stats.bus1;

  // Populate Pickup Stops across all active coaches (Single Pool)
  var stopSelect = document.getElementById("booking-stop");
  if (stopSelect) {
    var prevVal = stopSelect.value;
    stopSelect.innerHTML = "";
    var activeStops = getAllStopsForMatch(activeMatch);
    activeStops.forEach(function(s) {
      var opt = document.createElement("option");
      opt.value = s.name;
      opt.textContent = s.name + " (" + s.time + ")";
      if (prevVal === s.name) opt.selected = true;
      stopSelect.appendChild(opt);
    });
  }

  syncBusPreferenceOptions(activeMatch);

  // Admin Reserved Seats toggle visibility
  var adminReservedGroup = document.getElementById("booking-admin-reserved-group");
  var adminReservedCb = document.getElementById("booking-use-admin-reserved");
  var adminReservedLabel = document.getElementById("booking-admin-reserved-label");
  var isAdmin = !!(appState.currentUser && appState.currentUser.role === "admin");

  if (adminReservedGroup) {
    if (isAdmin && stats.remainingReservedSeats > 0) {
      adminReservedGroup.style.display = "block";
      var anyResFree = buses.some(function(b) { return getBusReservedCapacity(b) > 0 && (b.reservedSeatsFree || b.isFreeBus); });
      if (adminReservedLabel) {
        adminReservedLabel.textContent = "🛡️ Book into Admin Reserved Seat(s) (" + stats.remainingReservedSeats + " left • " + (anyResFree ? "Free" : "Paid") + ")";
      }
    } else {
      adminReservedGroup.style.display = "none";
      if (adminReservedCb) adminReservedCb.checked = false;
    }
  }

  // Update Subtitle, Price Pill, Membership Rate Banner & Combined Pool Capacity Bar
  var subElem = document.getElementById("travel-coach-subtitle");
  var pricePill = document.getElementById("travel-coach-price-pill");
  var busCountLabel = document.getElementById("travel-bus-count-label");
  var rateBanner = document.getElementById("travel-membership-rate-banner");
  var prefSelect = document.getElementById("booking-bus-preference");
  var prefVal = prefSelect ? prefSelect.value : "none";
  var isFree = isMatchFreeBus(activeMatch, prefVal);
  var curUserRec = getCurrentUserRecord();
  var isPaidMember = isUserActivePaidMember(curUserRec);
  var surchargePerSeat = (!isFree && !isPaidMember) ? NON_MEMBER_BUS_SURCHARGE : 0.00;

  if (subElem) {
    subElem.textContent = (bus1 && bus1.subtitle) ? bus1.subtitle : "Official Branch Travel • Stadium of Light";
  }
  if (busCountLabel) {
    var fleetLabel = "Fleet: " + buses.length + " Coach" + (buses.length > 1 ? "es" : "");
    if (buses.length > 1) fleetLabel += " (Bus 1: All Villages • Bus 2: Coxhoe Only)";
    busCountLabel.textContent = fleetLabel;
  }
  if (pricePill) {
    if (isFree) {
      pricePill.textContent = "FREE BUS";
      pricePill.className = "status-pill status-pill-success tabular-nums";
    } else {
      var aFare = Number(bus1.adultFare || 12) + surchargePerSeat;
      var jFare = Number(bus1.juniorFare || 8) + surchargePerSeat;
      pricePill.textContent = "£" + aFare.toFixed(2) + " Adult • £" + jFare.toFixed(2) + " Jr" + (surchargePerSeat > 0 ? " (+£5)" : "");
      pricePill.className = surchargePerSeat > 0 ? "status-pill status-pill-amber tabular-nums" : "status-pill status-pill-gold tabular-nums";
    }
  }
  if (rateBanner) {
    if (!isFree && !isPaidMember) {
      rateBanner.style.display = "block";
      rateBanner.innerHTML =
        "<div class='flex-between'>" +
          "<span><strong>Unpaid Membership Surcharge (+£" + NON_MEMBER_BUS_SURCHARGE.toFixed(2) + "/seat):</strong> Active paid members pay £" + Number(bus1.adultFare || 12).toFixed(2) + " Adult / £" + Number(bus1.juniorFare || 8).toFixed(2) + " Junior.</span>" +
          "<button type='button' class='btn btn-outline btn-sm' style='flex-shrink:0;' onclick='window.openProfileView()'>Profile</button>" +
        "</div>";
    } else {
      rateBanner.style.display = "none";
      rateBanner.innerHTML = "";
    }
  }

  var statusElem = document.getElementById("seats-status");
  var barElem = document.getElementById("seats-bar");
  var pubCap = stats.totalPublicCap;
  var pubBooked = stats.totalPublicBooked;
  if (statusElem) {
    if (stats.remainingCoxhoeSeats <= 0) {
      statusElem.textContent = "COACH POOL FULL (" + pubBooked + " / " + pubCap + ")";
      statusElem.style.color = "#ef4444";
    } else {
      var villageSuffix = buses.length > 1 ? (" • Village Left: " + stats.remainingVillageSeats) : "";
      statusElem.textContent = pubBooked + " / " + pubCap + " Public Seats" + villageSuffix;
      statusElem.style.color = "var(--green)";
    }
  }
  if (barElem) {
    barElem.style.width = (pubCap > 0 ? Math.min(100, Math.round((pubBooked / pubCap) * 100)) : 100) + "%";
  }

  renderActiveBookingsSummary(activeMatch);
  renderPartyPassengersList();
  window.updatePartyFareCalculation();
};

function renderActiveBookingsSummary(activeMatch) {
  var container = document.getElementById("my-active-bookings-summary");
  if (!container) return;

  var cur = appState.currentUser ? appState.currentUser.name : "Gary Miller";

  // Find all linked children of current user so guardians always see & control their children's bookings
  var myLinkedChildren = (appState.friendsAndFamily || []).filter(function(f) {
    return f.owner === cur && (f.type === "Child" || f.relation === "Child" || f.relation === "Daughter" || f.relation === "Son");
  }).map(function(f) { return f.targetName.toLowerCase(); });

  var myBookings = (appState.bookings || []).filter(function(b) {
    if (String(b.matchId) !== String(activeMatch.id)) return false;
    var nameLower = (b.name || "").toLowerCase();
    var isMe = nameLower.indexOf(cur.toLowerCase()) !== -1;
    var isBookedByMe = b.bookedBy && b.bookedBy.toLowerCase() === cur.toLowerCase();
    var isMyChild = myLinkedChildren.some(function(childName) { return nameLower.indexOf(childName) !== -1; });
    return isMe || isBookedByMe || isMyChild;
  });

  if (myBookings.length === 0) {
    container.innerHTML = "";
    return;
  }

  var html = "<div style='font-size:11px; font-weight:800; color:var(--green); margin-bottom:6px;'>✓ CONFIRMED SEATS (YOURS & YOUR PARTY):</div>";
  myBookings.forEach(function(b) {
    var seats = (b.adults || 0) + (b.juniors || 0);
    var resolvedStop = getDynamicStopDisplay(activeMatch.id, b.busId, b.stop);
    var payer = resolveBookingPayer(b);
    var payerNote = (payer && payer.name !== b.name) ? " • Paid by " + payer.name : "";
    var isFreeSeat = Number(b.total || 0) === 0 || !!b.isFreeBusBooking;
    var badges = "";
    if (isFreeSeat) badges += " <span style='background:#065f46; color:#a7f3d0; font-size:8px; padding:1px 4px; border-radius:3px; font-weight:800;'>FREE</span>";
    if (b.isAdminReserved) badges += " <span style='background:#78350f; color:#fde68a; font-size:8px; padding:1px 4px; border-radius:3px; font-weight:800;'>🛡️ RESERVED</span>";
    if (b.manualBusOverride) badges += " <span style='background:#312e81; color:#c7d2fe; font-size:8px; padding:1px 4px; border-radius:3px; font-weight:800;'>🔒 ASSIGNED</span>";
    var prefLabel = (b.busPreference && b.busPreference !== "none") ? (" • Pref: Bus #" + b.busPreference) : "";

    html += 
      "<div style='background:#064e3b; border:1px solid #10b981; padding:8px 10px; border-radius:6px; margin-bottom:6px; font-size:11px; color:#fff;'>" +
        "<div style='display:flex; justify-content:space-between; align-items:center;'>" +
          "<strong>" + b.name + " (" + seats + " Seat" + (seats > 1 ? "s" : "") + ")" + badges + "</strong>" +
          "<span style='color:var(--safc-gold); font-weight:700;'>Bus #" + (b.busId || 1) + "</span>" +
        "</div>" +
        "<div style='margin-top:2px; font-size:10px;'>🚏 Pickup: <strong>" + resolvedStop + "</strong>" + prefLabel + payerNote + "</div>" +
        "<div style='display:flex; justify-content:space-between; align-items:center; margin-top:6px;'>" +
          "<span style='font-size:10px; color:#a7f3d0;'>Status: " + (b.boarded ? "Boarded ✓" : "Seat Reserved") + "</span>" +
          "<button class='btn btn-outline btn-sm' style='padding:2px 8px; font-size:9px; color:#f87171; border-color:#f87171;' onclick='window.cancelMyBooking(" + b.id + ")'>" +
            (isFreeSeat ? "Cancel Free Seat" : ("Cancel & Refund (£" + Number(b.total || 0).toFixed(2) + ")")) +
          "</button>" +
        "</div>" +
      "</div>";
  });

  container.innerHTML = html;
}

function renderPartyPassengersList() {
  var listContainer = document.getElementById("party-passengers-list");
  if (!listContainer) return;
  listContainer.innerHTML = "";

  currentBookingParty.forEach(function(p, idx) {
    var row = document.createElement("div");
    var rowClass = "party-member-row";
    if (p.isLead) rowClass += " lead";
    else if (p.isGuest) rowClass += " guest";
    row.className = rowClass;

    var badgeText = p.isLead ? "Lead" : (p.relation ? p.relation : (p.isGuest ? "Guest" : "Member"));

    row.innerHTML = 
      "<div style='display:flex; align-items:center; gap:8px;'>" +
        "<input type='checkbox' " + (p.checked ? "checked" : "") + " " + (p.alreadyBooked ? "disabled" : "") + " onchange='window.togglePartyPassenger(" + idx + ", this.checked)' />" +
        "<div>" +
          "<strong>" + p.name + "</strong> " +
          "<span style='font-size:9px; color:var(--safc-gold);'>(" + p.type + " • " + badgeText + ")</span>" +
          (p.alreadyBooked ? "<span style='display:block; font-size:9px; color:var(--green); font-weight:700;'>✓ Seat Already Confirmed</span>" : "") +
        "</div>" +
      "</div>" +
      (!p.isLead && !p.isLinked ? "<button class='btn btn-outline btn-sm' style='padding:1px 6px; font-size:9px; color:#ef4444; border-color:#ef4444;' onclick='window.removePartyPassenger(" + idx + ")'>✕</button>" : "");
    listContainer.appendChild(row);
  });
}

window.togglePartyPassenger = function(idx, isChecked) {
  if (currentBookingParty[idx]) {
    currentBookingParty[idx].checked = isChecked;
    window.updatePartyFareCalculation();
  }
};

window.removePartyPassenger = function(idx) {
  currentBookingParty.splice(idx, 1);
  renderPartyPassengersList();
  window.updatePartyFareCalculation();
};

window.handlePartyMemberSearch = function(query) {
  var box = document.getElementById("party-member-autocomplete-box");
  if (!box) return;

  var q = (query || "").trim().toLowerCase();
  if (q.length < 1) {
    box.style.display = "none";
    return;
  }

  var existingNames = currentBookingParty.map(function(p) { return p.name.toLowerCase(); });
  var matches = (appState.users || []).filter(function(u) {
    var matchName = u.name && u.name.toLowerCase().indexOf(q) !== -1;
    var matchNo = u.memberNo && u.memberNo.toLowerCase().indexOf(q) !== -1;
    var notInParty = existingNames.indexOf(u.name.toLowerCase()) === -1;
    return (matchName || matchNo) && notInParty;
  });

  if (matches.length === 0) {
    box.innerHTML = "<div style='padding:6px 10px; font-size:10px; color:#94a3b8;'>No branch members match '" + query + "'</div>";
    box.style.display = "block";
    return;
  }

  var html = "";
  matches.slice(0, 6).forEach(function(m) {
    var cat = isMemberUnder18(m) ? "Child" : (m.category || "Adult");
    html += 
      "<div class='autocomplete-item' onclick='window.selectPartyMember(\"" + m.name.replace(/'/g, "\\'") + "\", \"" + cat + "\")'>" +
        "<strong>" + m.name + "</strong> <span style='font-size:9px; color:var(--safc-gold);'>(" + (m.memberNo || "Member") + " • " + cat + ")</span>" +
      "</div>";
  });

  box.innerHTML = html;
  box.style.display = "block";
};

window.selectPartyMember = function(memberName, category) {
  var activeMatch = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || appState.homeMatches[0];
  var isBooked = activeMatch ? isPassengerBookedOnMatch(activeMatch.id, memberName) : false;

  currentBookingParty.push({
    id: "member-" + memberName,
    name: memberName,
    type: category || "Adult",
    isMember: true,
    alreadyBooked: isBooked,
    checked: !isBooked
  });

  var input = document.getElementById("party-search-member-input");
  var box = document.getElementById("party-member-autocomplete-box");
  if (input) input.value = "";
  if (box) box.style.display = "none";

  renderPartyPassengersList();
  window.updatePartyFareCalculation();
};

window.addPartyGuestPassenger = function() {
  var nameInput = document.getElementById("party-guest-name-input");
  var typeSelect = document.getElementById("party-guest-type-select");
  var guestName = nameInput ? nameInput.value.trim() : "";
  var guestType = typeSelect ? typeSelect.value : "Adult";

  if (!guestName) {
    alert("Please enter the guest passenger's full name.");
    return;
  }

  currentBookingParty.push({
    id: "guest-" + Date.now(),
    name: guestName + " (Guest)",
    type: guestType,
    isGuest: true,
    alreadyBooked: false,
    checked: true
  });

  if (nameInput) nameInput.value = "";
  renderPartyPassengersList();
  window.updatePartyFareCalculation();
};

window.updatePartyStopSelection = function() {
  var activeMatch = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || appState.homeMatches[0];
  if (activeMatch) syncBusPreferenceOptions(activeMatch);
  window.updatePartyFareCalculation();
};

window.updatePartyFareCalculation = function() {
  var activeMatch = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || appState.homeMatches[0];
  var stopEl = document.getElementById("booking-stop");
  var prefEl = document.getElementById("booking-bus-preference");
  var reservedCb = document.getElementById("booking-use-admin-reserved");

  var chosenStop = stopEl ? stopEl.value : "Coxhoe Londis Shop";
  var busPref = prefEl ? (prefEl.value || "none") : "none";
  var isAdmin = !!(appState.currentUser && appState.currentUser.role === "admin");
  var useAdminReserved = !!(isAdmin && reservedCb && reservedCb.checked);

  var pricing = resolveTargetBusAndPricing(activeMatch, chosenStop, busPref, useAdminReserved);
  var leadUser = getCurrentUserRecord();

  var adultCount = 0;
  var juniorCount = 0;
  var totalFare = 0.00;
  var totalSurcharge = 0.00;
  var surchargeSeats = 0;

  currentBookingParty.forEach(function(p) {
    if (p.checked && !p.alreadyBooked) {
      var isJr = (p.type === "Junior" || p.type === "Child");
      if (isJr) juniorCount++;
      else adultCount++;
      if (!pricing.isFree) {
        var baseFare = isJr ? pricing.juniorFare : pricing.adultFare;
        var extra = getSeatNonMemberSurcharge(p, leadUser, pricing.isFree);
        totalFare += baseFare + extra;
        if (extra > 0) {
          totalSurcharge += extra;
          surchargeSeats++;
        }
      }
    }
  });

  var fareText = document.getElementById("party-total-fare-text");
  var bookBtn = document.getElementById("btn-book-seat");
  var pricePill = document.getElementById("travel-coach-price-pill");
  var surchargeNotice = document.getElementById("party-surcharge-notice");
  var leadUnpaidAdd = (!pricing.isFree && !isUserActivePaidMember(leadUser)) ? NON_MEMBER_BUS_SURCHARGE : 0.00;

  if (pricePill && activeMatch) {
    if (pricing.isFree) {
      pricePill.textContent = useAdminReserved ? "FREE (RESERVED)" : "FREE BUS";
      pricePill.className = "status-pill status-pill-success tabular-nums";
    } else if (pricing.targetBus) {
      var dispA = Number(pricing.adultFare || 12) + leadUnpaidAdd;
      var dispJ = Number(pricing.juniorFare || 8) + leadUnpaidAdd;
      pricePill.textContent = "£" + dispA.toFixed(2) + " Adult • £" + dispJ.toFixed(2) + " Jr" + (leadUnpaidAdd > 0 ? " (+£5)" : "");
      pricePill.className = leadUnpaidAdd > 0 ? "status-pill status-pill-amber tabular-nums" : "status-pill status-pill-gold tabular-nums";
    }
  }

  if (surchargeNotice) {
    if (!pricing.isFree && totalSurcharge > 0) {
      surchargeNotice.style.display = "block";
      surchargeNotice.innerHTML =
        "<strong>+£" + totalSurcharge.toFixed(2) + " Non-Member Surcharge Included</strong> (£" + NON_MEMBER_BUS_SURCHARGE.toFixed(2) + " × " + surchargeSeats + " seat" + (surchargeSeats > 1 ? "s" : "") + "). " +
        "Paid/Active members receive standard member bus fares. <button type='button' class='text-link-btn' style='padding:0; font-size:12px;' onclick=\"window.closeBottomSheet('sheet-home-bus-booking'); window.openProfileView();\">Check Profile</button>";
    } else {
      surchargeNotice.style.display = "none";
      surchargeNotice.innerHTML = "";
    }
  }

  if (fareText) {
    var surchargeSuffix = totalSurcharge > 0 ? (" • incl. +£" + totalSurcharge.toFixed(2) + " non-member") : "";
    fareText.innerHTML = pricing.isFree
      ? "<span style='color:var(--green); font-weight:800;'>FREE (£0.00" + (useAdminReserved ? " • Admin Reserved" : " • Member Reward Bus") + ")</span>"
      : "£" + totalFare.toFixed(2) + " <span class='text-xs text-muted'>(" + adultCount + " Adult" + (adultCount !== 1 ? "s" : "") + ", " + juniorCount + " Junior" + (juniorCount !== 1 ? "s" : "") + surchargeSuffix + ")</span>";
  }
  if (bookBtn) {
    var totalSelected = adultCount + juniorCount;
    bookBtn.disabled = (totalSelected === 0);
    bookBtn.textContent = totalSelected > 0
      ? "Book " + totalSelected + " Seat" + (totalSelected > 1 ? "s" : "") + " (" + (pricing.isFree ? "FREE" : "£" + totalFare.toFixed(2)) + ")"
      : "Select At Least 1 Passenger";
  }
};

window.openBookingModal = async function() {
  var user = getCurrentUserRecord();
  if (isMemberUnder18(user)) {
    alert("🛡️ Under-18 Safeguarding Rule:\nJunior members cannot pay for coach bookings directly. Please ask your linked adult guardian to book your seat from their account.");
    return;
  }

  var selectedPassengers = currentBookingParty.filter(function(p) { return p.checked && !p.alreadyBooked; });
  if (selectedPassengers.length === 0) return;

  var stopEl = document.getElementById("booking-stop");
  var chosenStop = stopEl ? stopEl.value : "Coxhoe Londis Shop";
  var prefEl = document.getElementById("booking-bus-preference");
  var busPref = prefEl ? (prefEl.value || "none") : "none";
  var reservedCb = document.getElementById("booking-use-admin-reserved");
  var useAdminReserved = !!(reservedCb && reservedCb.checked && user && user.role === "admin");

  var bookBtn = document.getElementById("btn-book-seat");
  if (bookBtn) {
    bookBtn.disabled = true;
    bookBtn.textContent = "Checking Live Coach Availability...";
  }

  // 1. Pull latest live bookings & bus capacities from Supabase
  await window.pullLatestCloudStateNow();
  user = getCurrentUserRecord();
  useAdminReserved = !!(reservedCb && reservedCb.checked && user && user.role === "admin");

  var activeMatch = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || appState.homeMatches[0];
  if (!activeMatch || activeMatch.bookingStatus !== "open") {
    renderBusBookingView();
    alert("⚠️ Coach bookings for this fixture are currently closed.");
    return;
  }

  var stats = getMatchPoolCapacityStats(activeMatch);
  var isVillage = !isCoxhoePickup(chosenStop);
  if (isVillage && busPref !== "none" && String(busPref) !== String(stats.bus1.busId || 1)) {
    busPref = String(stats.bus1.busId || 1);
  }

  // 2. Enforce Smart Village-Locked & Admin Reserved Seat Capacity Rules
  if (useAdminReserved) {
    if (selectedPassengers.length > stats.remainingReservedSeats) {
      renderBusBookingView();
      alert("⚠️ Not enough Admin Reserved seats remaining!\n\nRequested: " + selectedPassengers.length + " seat(s)\nAvailable Reserved: " + stats.remainingReservedSeats + " seat(s).");
      return;
    }
  } else if (isVillage) {
    if (selectedPassengers.length > stats.remainingVillageSeats) {
      renderBusBookingView();
      alert("⚠️ Bus 1 village seats are full!\n\nPick-ups outside Coxhoe (" + chosenStop + ") travel on Bus 1 only.\nRequested: " + selectedPassengers.length + " seat(s)\nAvailable Village Seats on Bus 1: " + stats.remainingVillageSeats + ".");
      return;
    }
  } else {
    if (selectedPassengers.length > stats.remainingCoxhoeSeats) {
      renderBusBookingView();
      alert("⚠️ Not enough public coach seats remaining across active buses!\n\nRequested: " + selectedPassengers.length + " seat(s)\nAvailable Public Seats: " + stats.remainingCoxhoeSeats + ".");
      return;
    }
  }

  // 3. Ensure none of the non-guest passengers were just booked on another device
  var duplicatePassengers = [];
  selectedPassengers.forEach(function(p) {
    if (!p.isGuest && isPassengerBookedOnMatch(activeMatch.id, p.name)) {
      duplicatePassengers.push(p.name);
    }
  });
  if (duplicatePassengers.length > 0) {
    renderBusBookingView();
    alert("⚠️ Seat already booked for: " + duplicatePassengers.join(", ") + ".");
    return;
  }

  var pricing = resolveTargetBusAndPricing(activeMatch, chosenStop, busPref, useAdminReserved);
  var assignedBus = pricing.targetBus || stats.bus1;

  var total = 0.00;
  var totalSurcharge = 0.00;
  selectedPassengers.forEach(function(p) {
    if (!pricing.isFree) {
      var isJr = (p.type === "Junior" || p.type === "Child");
      var baseFare = isJr ? pricing.juniorFare : pricing.adultFare;
      var extra = getSeatNonMemberSurcharge(p, user, pricing.isFree);
      total += baseFare + extra;
      totalSurcharge += extra;
    }
  });

  // Bypass wallet balance & spend auth completely on Free Bus / Free Admin Reserved Seat (£0)
  if (total > 0) {
    if (user.balance < total) {
      renderBusBookingView();
      alert("Insufficient funds! You have £" + user.balance.toFixed(2) + " but need £" + total.toFixed(2) + (totalSurcharge > 0 ? " (includes +£" + totalSurcharge.toFixed(2) + " non-member surcharge)" : "") + ".");
      return;
    }

    if (!window.verifyWalletSpendAuthorization(total, selectedPassengers.length + " Coach Seat(s) vs " + activeMatch.opponent)) {
      renderBusBookingView();
      return;
    }

    user.balance -= total;
  }

  // Use 32-bit safe integer IDs so Supabase Postgres integer columns never reject the insert
  var baseId = Math.floor(100000 + (Date.now() % 800000000));
  var bookedNames = [];

  selectedPassengers.forEach(function(p, idx) {
    var isJr = (p.type === "Junior" || p.type === "Child");
    var seatSurcharge = getSeatNonMemberSurcharge(p, user, pricing.isFree);
    var seatFare = pricing.isFree ? 0.00 : ((isJr ? pricing.juniorFare : pricing.adultFare) + seatSurcharge);
    var newBooking = {
      id: baseId + idx,
      matchId: activeMatch.id,
      busId: assignedBus.busId || 1,
      busPreference: busPref,
      isAdminReserved: !!useAdminReserved,
      isFreeBusBooking: !!pricing.isFree,
      nonMemberSurcharge: seatSurcharge,
      manualBusOverride: false,
      name: p.name,
      bookedBy: user.name,
      bookedByMemberNo: user.memberNo,
      stop: chosenStop,
      adults: isJr ? 0 : 1,
      juniors: isJr ? 1 : 0,
      total: seatFare,
      paid: true,
      boarded: false
    };
    appState.bookings.push(newBooking);
    bookedNames.push(p.name);

    if (sbClient) {
      sbClient.from("bus_bookings").upsert([{
        id: newBooking.id,
        club_id: window.ACTIVE_CLUB_ID,
        match_id: newBooking.matchId,
        bus_id: newBooking.busId,
        name: newBooking.name,
        booked_by: newBooking.bookedBy,
        booked_by_member_no: newBooking.bookedByMemberNo,
        stop: newBooking.stop,
        adults: newBooking.adults,
        juniors: newBooking.juniors,
        total: newBooking.total,
        boarded: false
      }]).then(function() {});
    }
  });

  logForensicTransaction(
    user.name,
    "Member",
    "Branch",
    "BUS_BOOKING",
    "Coach vs " + activeMatch.opponent + " (" + (assignedBus.title || "Bus 1") + (pricing.isFree ? " • FREE" : "") + (useAdminReserved ? " • Admin Reserved" : "") + (totalSurcharge > 0 ? " • +£" + totalSurcharge.toFixed(2) + " Non-Member" : "") + "): " + bookedNames.join(", "),
    total,
    0,
    total
  );

  await window.pushMasterStateToCloud();

  window.sendBackgroundPushNotification({
    channel: "busConfirmed",
    title: pricing.isFree ? "🚌 Free Bus Seat Confirmed" : "🚌 Coach Seat Confirmed",
    body: bookedNames.join(", ") + " booked vs " + activeMatch.opponent + " from " + chosenStop + (pricing.isFree ? " (FREE)" : (" (£" + total.toFixed(2) + ")")) + ".",
    targetTab: "view-travel",
    targetMemberName: user.name
  });

  window.closeBottomSheet("sheet-home-bus-booking");
  window.refreshAllViews();
  alert("✓ Booking confirmed for: " + bookedNames.join(", ") + (pricing.isFree ? " (FREE BUS)!" : "!") + "\nPickup: " + chosenStop + " • Bus #" + (assignedBus.busId || 1) + (totalSurcharge > 0 ? "\nIncludes +£" + totalSurcharge.toFixed(2) + " non-member surcharge." : ""));
};

window.cancelMyBooking = function(bookingId) {
  var bIdx = (appState.bookings || []).findIndex(function(b) { return b.id === bookingId; });
  if (bIdx === -1) return;
  var booking = appState.bookings[bIdx];

  // Always credit the original adult payer (never an Under-18 account)
  var payer = resolveBookingPayer(booking);
  var refundAmount = Number(booking.total || 0);

  if (refundAmount > 0 && payer) {
    payer.balance = (parseFloat(payer.balance) || 0) + refundAmount;
    logForensicTransaction(
      "Branch",
      "System",
      payer.name,
      "BUS_REFUND",
      "Refund: Cancelled seat for " + booking.name + " (#" + booking.id + ")",
      0,
      refundAmount,
      -refundAmount
    );
    window.sendBackgroundPushNotification({
      channel: "duesAndWallet",
      title: "💳 Coach Refund: +£" + refundAmount.toFixed(2),
      body: "£" + refundAmount.toFixed(2) + " has been refunded to your wallet for " + booking.name + "'s cancelled seat.",
      targetTab: "view-profile",
      targetMemberName: payer.name
    });
  } else {
    window.sendBackgroundPushNotification({
      channel: "busConfirmed",
      title: "🚌 Coach Seat Cancelled",
      body: "Your seat for " + booking.name + " has been cancelled and returned to the branch pool.",
      targetTab: "view-travel",
      targetMemberName: (payer && payer.name) || booking.bookedBy || booking.name
    });
  }

  appState.bookings.splice(bIdx, 1);
  saveState();
  window.pushMasterStateToCloud();
  window.refreshAllViews();

  if (sbClient) {
    sbClient.from("bus_bookings").delete().eq("id", bookingId).then(function() {});
    if (payer && payer.memberNo) {
      sbClient.from("members").update({ balance: payer.balance }).eq("member_no", payer.memberNo).then(function() {});
    }
  }

  var curName = appState.currentUser ? appState.currentUser.name : "";
  if (refundAmount === 0) {
    alert("✓ Free coach seat cancelled for " + booking.name + ".");
  } else if (payer && payer.name !== curName) {
    alert("✓ Seat cancelled for " + booking.name + ".\n£" + refundAmount.toFixed(2) + " has been refunded to the original payer (" + payer.name + ").");
  } else {
    alert("✓ Seat cancelled for " + booking.name + ".\n£" + refundAmount.toFixed(2) + " refunded to your wallet.");
  }
};

// --- AWAY FIXTURE EXPRESSIONS OF INTEREST (WITH FRIENDS & FAMILY PARTY) ---
var currentAwayExtraMembers = [];
var currentAwaySelectedFixtureId = null;
var currentAwayCheckedNames = null;
var currentAwayTreatAsGroup = false;

function snapshotAwaySelectionFromDOM() {
  var cbs = document.querySelectorAll(".away-party-member-cb");
  if (cbs && cbs.length > 0) {
    if (!currentAwayCheckedNames) currentAwayCheckedNames = {};
    cbs.forEach(function(cb) {
      var name = cb.getAttribute("data-name");
      if (name) currentAwayCheckedNames[name.toLowerCase()] = !!cb.checked;
    });
  }
  var grpCb = document.getElementById("away-treat-as-group-cb");
  if (grpCb) currentAwayTreatAsGroup = !!grpCb.checked;
}

window.toggleAwayPartyCheckbox = function(cbEl) {
  if (!cbEl) return;
  if (!currentAwayCheckedNames) currentAwayCheckedNames = {};
  var name = cbEl.getAttribute("data-name");
  if (name) currentAwayCheckedNames[name.toLowerCase()] = !!cbEl.checked;
};

window.toggleAwayTreatAsGroup = function(isChecked) {
  currentAwayTreatAsGroup = !!isChecked;
};

function renderMemberAwayView() {
  var sel = document.getElementById("member-away-game-select");
  var card = document.getElementById("member-away-status-card");
  var sheetBody = document.getElementById("away-eoi-sheet-body");
  var sheetSub = document.getElementById("sheet-away-match-subtitle");
  if (!sel || !card) return;

  var upcomingAway = getUpcomingAwayFixtures();
  var currentVal = sel.value;
  sel.innerHTML = "";
  if (upcomingAway.length > 0) {
    upcomingAway.forEach(function(f) {
      var opt = document.createElement("option");
      opt.value = f.id;
      var compTag = (f.competition && f.competition !== "Premier League") ? (" • " + f.competition) : "";
      opt.textContent = f.opponent + " (A)" + compTag + " • " + f.date;
      if (String(currentVal) === String(f.id)) opt.selected = true;
      sel.appendChild(opt);
    });
    if (!sel.value) sel.value = upcomingAway[0].id;
  } else {
    var emptyOpt = document.createElement("option");
    emptyOpt.value = "";
    emptyOpt.textContent = "No upcoming away fixtures scheduled";
    emptyOpt.disabled = true;
    emptyOpt.selected = true;
    sel.appendChild(emptyOpt);
    card.innerHTML = "<div class='empty-state-box'>No upcoming away fixtures currently scheduled.</div>";
    if (sheetBody) sheetBody.innerHTML = "";
    return;
  }

  var fixture = upcomingAway.find(function(f) { return String(f.id) === String(sel.value); }) || upcomingAway[0];
  if (!fixture) return;

  if (sheetSub) {
    sheetSub.textContent = fixture.opponent + " (Away) • " + fixture.date + " (" + (fixture.time || "15:00") + ")";
  }

  // Reset transient checkbox state only when switching to a different away fixture
  if (String(currentAwaySelectedFixtureId) !== String(fixture.id)) {
    currentAwaySelectedFixtureId = fixture.id;
    currentAwayExtraMembers = [];
    currentAwayCheckedNames = null;
    currentAwayTreatAsGroup = false;
  }

  var cur = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  var lead = getCurrentUserRecord();
  var enforceGate = !(appState.duesConfig && appState.duesConfig.enforceDuesGate === false);
  var isPaidActive = isUserActivePaidMember(lead);

  var myRegs = (appState.awayRegistrations || []).filter(function(r) {
    if (!r || String(r.fixtureId) !== String(fixture.id)) return false;
    return r.memberName === cur || r.submittedBy === cur || (r.party && r.party.some(function(p) { return p.indexOf(cur) !== -1; }));
  });

  var statusPillHtml = (fixture.status === "Closed")
    ? "<span class='status-pill status-pill-muted'>CLOSED</span>"
    : "<span class='status-pill status-pill-success'>EOI OPEN</span>";

  var html =
    "<div class='flex-between'>" +
      "<strong style='font-size:15px;'>" + fixture.opponent + " (Away)</strong>" +
      statusPillHtml +
    "</div>" +
    "<div class='flex-between text-xs text-muted mt-1 tabular-nums'>" +
      "<span>" + fixture.date + " • " + (fixture.time || "15:00") + "</span>" +
      "<span>Quota: <strong>" + (fixture.isTba ? "TBA" : fixture.allocation + " Tickets") + "</strong></span>" +
    "</div>";

  if (myRegs.length > 0) {
    if (sheetBody) sheetBody.innerHTML = "";
    var unpaidAllocated = myRegs.filter(function(r) { return r.allocated && !r.paid; });
    var anyUnpaid = myRegs.some(function(r) { return !r.paid; });
    var unpaidTickets = 0;
    unpaidAllocated.forEach(function(r) {
      unpaidTickets += (r.individualized ? 1 : ((r.party && r.party.length) ? r.party.length : 1));
    });
    var pkgTotal = Number(fixture.packagePrice || 45.00) * unpaidTickets;

    html += "<div class='surface-inset mt-2'>";
    html += "<div class='form-label' style='margin-bottom:6px;'>Your Registered Applicants (" + myRegs.length + ")</div>";
    myRegs.forEach(function(r) {
      var statusLabel = r.paid
        ? "<span class='status-pill status-pill-success'>PAID</span>"
        : (r.allocated
          ? "<span class='status-pill status-pill-gold'>ALLOCATED</span>"
          : (r.outcome === "unsuccessful"
            ? "<span class='status-pill status-pill-danger'>UNSUCCESSFUL</span>"
            : "<span class='status-pill status-pill-neutral'>AWAITING</span>"));
      var groupBadge = r.treatAsGroup ? " <span class='status-pill status-pill-info' style='padding:2px 6px; font-size:9px;'>GROUP</span>" : "";
      html +=
        "<div class='flex-between' style='padding:7px 0; border-bottom:1px solid var(--surface-border); font-size:12px;'>" +
          "<span><strong>" + r.memberName + "</strong>" + groupBadge + "</span>" +
          "<span>" + statusLabel + "</span>" +
        "</div>";
    });
    html += "</div>";

    if (unpaidAllocated.length > 0) {
      html += "<button type='button' class='btn btn-gold mt-2' onclick='window.payForAwayTicketAndBus(\"" + fixture.id + "\")'>💳 Pay for Allocated Ticket(s) &amp; Bus (£" + pkgTotal.toFixed(2) + ")</button>";
    }
    if (anyUnpaid && fixture.status !== "Closed") {
      html += "<button type='button' class='btn btn-outline btn-sm mt-2' style='width:100%; color:#ef4444; border-color:rgba(239,68,68,0.5);' onclick='window.withdrawAwayInterest(\"" + fixture.id + "\")'>Withdraw Expression of Interest</button>";
    }
  } else if (fixture.status === "Closed") {
    if (sheetBody) sheetBody.innerHTML = "";
    html +=
      "<div class='empty-state-box mt-2'>" +
        "🔒 <strong>Expressions of Interest Closed</strong><br/>Applications for this away fixture are no longer being accepted." +
      "</div>";
  } else if (enforceGate && !isPaidActive) {
    if (sheetBody) sheetBody.innerHTML = "";
    var activeSeason = (appState.duesConfig && appState.duesConfig.activeSeason) ? appState.duesConfig.activeSeason : "2026/27";
    html +=
      "<div id='away-eoi-membership-locked' class='surcharge-notice mt-2'>" +
        "<div class='flex-between' style='margin-bottom:6px;'>" +
          "<strong>🔒 Away EOI Locked — Active Membership Required</strong>" +
          "<span class='status-pill status-pill-amber'>UNPAID</span>" +
        "</div>" +
        "<div class='text-xs' style='margin-bottom:10px; line-height:1.45;'>Only Paid / Active branch members for the <strong>" + activeSeason + "</strong> season can register Away Match Expression of Interest. Unpaid/inactive accounts cannot enter away ballots.</div>" +
        "<button type='button' id='btn-away-locked-profile-link' class='btn btn-gold btn-sm' style='width:100%;' onclick='window.openProfileView()'>Check Membership Status in Profile</button>" +
      "</div>";
  } else {
    var myFriends = (appState.friendsAndFamily || []).filter(function(f) { return f.owner === cur && f.status === "approved"; });
    var leadCat = isMemberUnder18(lead) ? "Child" : (lead.category || "Adult");

    if (!currentAwayCheckedNames) {
      currentAwayCheckedNames = {};
      currentAwayCheckedNames[lead.name.toLowerCase()] = true;
    }

    var isCheckedFor = function(name, defaultChecked) {
      var key = String(name || "").toLowerCase();
      if (Object.prototype.hasOwnProperty.call(currentAwayCheckedNames, key)) {
        return !!currentAwayCheckedNames[key];
      }
      return !!defaultChecked;
    };

    var formHtml =
      "<div>" +
        "<label class='form-label' style='margin-bottom:6px;'>Select Applicants (You &amp; Friends/Family)</label>" +
        "<div class='party-member-row lead'>" +
          "<label style='display:flex; align-items:center; gap:8px; cursor:pointer; width:100%;'>" +
            "<input type='checkbox' class='away-party-member-cb' data-name='" + lead.name + "' data-type='" + leadCat + "' " + (isCheckedFor(lead.name, true) ? "checked" : "") + " onchange='window.toggleAwayPartyCheckbox(this)' /> " +
            "<span><strong>" + lead.name + "</strong> <span class='text-xs text-muted'>(" + leadCat + " • Lead)</span></span>" +
          "</label>" +
        "</div>";

    myFriends.forEach(function(f) {
      formHtml +=
        "<div class='party-member-row'>" +
          "<label style='display:flex; align-items:center; gap:8px; cursor:pointer; width:100%;'>" +
            "<input type='checkbox' class='away-party-member-cb' data-name='" + f.targetName + "' data-type='" + (f.type || "Adult") + "' " + (isCheckedFor(f.targetName, false) ? "checked" : "") + " onchange='window.toggleAwayPartyCheckbox(this)' /> " +
            "<span><strong>" + f.targetName + "</strong> <span class='text-xs text-muted'>(" + (f.type || "Adult") + " • " + f.relation + ")</span></span>" +
          "</label>" +
        "</div>";
    });

    currentAwayExtraMembers.forEach(function(extra, eIdx) {
      formHtml +=
        "<div class='party-member-row'>" +
          "<label style='display:flex; align-items:center; gap:8px; cursor:pointer;'>" +
            "<input type='checkbox' class='away-party-member-cb' data-name='" + extra.name + "' data-type='" + extra.type + "' " + (isCheckedFor(extra.name, true) ? "checked" : "") + " onchange='window.toggleAwayPartyCheckbox(this)' /> " +
            "<span><strong>" + extra.name + "</strong> <span class='text-xs text-muted'>(" + extra.type + " • Member)</span></span>" +
          "</label>" +
          "<button type='button' class='btn btn-outline btn-sm' style='padding:2px 8px; color:#ef4444; border-color:rgba(239,68,68,0.5);' onclick='window.removeAwayExtraMember(" + eIdx + ")'>✕</button>" +
        "</div>";
    });

    formHtml +=
        "<div style='position:relative; margin-top:10px;'>" +
          "<label class='form-label' for='away-search-member-input'>Add Another Branch Member</label>" +
          "<input type='text' id='away-search-member-input' class='form-input' placeholder='Type member name or #...' autocomplete='off' oninput='window.handleAwayMemberSearch(this.value)' />" +
          "<div id='away-member-autocomplete-box' class='autocomplete-dropdown' style='display:none;'></div>" +
        "</div>" +
        "<label class='surface-inset' style='display:flex; align-items:flex-start; gap:8px; margin-top:10px; font-size:12px; cursor:pointer; border-color:rgba(99,102,241,0.45);'>" +
          "<input type='checkbox' id='away-treat-as-group-cb' style='margin-top:2px;' " + (currentAwayTreatAsGroup ? "checked" : "") + " onchange='window.toggleAwayTreatAsGroup(this.checked)' />" +
          "<span><strong>👥 Treat us as a group</strong> — links your selected applicants visually for the committee (loyalty points remain individual)</span>" +
        "</label>" +
        "<button type='button' class='btn btn-red mt-3' onclick='window.registerAwayInterest(\"" + fixture.id + "\")'>Register Expression of Interest</button>" +
      "</div>";

    if (sheetBody) {
      sheetBody.innerHTML = formHtml;
      html +=
        "<div class='surface-inset mt-2 text-xs text-muted'>Paid/Active members can register for themselves, linked family, or a group.</div>" +
        "<button type='button' id='btn-open-away-eoi-sheet' class='btn btn-red mt-2' onclick=\"window.openBottomSheet('sheet-away-eoi')\">Register Expression of Interest</button>";
    } else {
      html += "<div class='mt-2'>" + formHtml + "</div>";
    }
  }

  card.innerHTML = html;
}

window.handleAwayMemberSearch = function(query) {
  var box = document.getElementById("away-member-autocomplete-box");
  if (!box) return;
  var q = (query || "").trim().toLowerCase();
  if (q.length < 1) { box.style.display = "none"; return; }

  var cur = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  var linkedNames = (appState.friendsAndFamily || []).filter(function(f) { return f.owner === cur; }).map(function(f) { return f.targetName.toLowerCase(); });
  var extraNames = currentAwayExtraMembers.map(function(e) { return e.name.toLowerCase(); });

  var matches = (appState.users || []).filter(function(u) {
    var mName = u.name && u.name.toLowerCase().indexOf(q) !== -1;
    var mNo = u.memberNo && u.memberNo.toLowerCase().indexOf(q) !== -1;
    var notIncluded = u.name.toLowerCase() !== cur.toLowerCase() && linkedNames.indexOf(u.name.toLowerCase()) === -1 && extraNames.indexOf(u.name.toLowerCase()) === -1;
    return (mName || mNo) && notIncluded;
  });

  if (matches.length === 0) {
    box.innerHTML = "<div style='padding:6px 10px; font-size:11px; color:var(--text-muted);'>No matching members found</div>";
    box.style.display = "block";
    return;
  }

  var html = "";
  matches.slice(0, 5).forEach(function(m) {
    var cat = isMemberUnder18(m) ? "Child" : (m.category || "Adult");
    html +=
      "<div class='autocomplete-item' onclick='window.selectAwayExtraMember(\"" + m.name.replace(/'/g, "\\'") + "\", \"" + cat + "\")'>" +
        "<strong>" + m.name + "</strong> <span class='text-xs text-muted'>(" + (m.memberNo || "Member") + " • " + cat + ")</span>" +
      "</div>";
  });
  box.innerHTML = html;
  box.style.display = "block";
};

window.selectAwayExtraMember = function(name, type) {
  // Preserve every previously ticked family/member checkbox and group flag BEFORE re-rendering
  snapshotAwaySelectionFromDOM();
  if (!currentAwayCheckedNames) currentAwayCheckedNames = {};
  var alreadyExists = currentAwayExtraMembers.some(function(e) { return e.name.toLowerCase() === String(name).toLowerCase(); });
  if (!alreadyExists) {
    currentAwayExtraMembers.push({ name: name, type: type || "Adult" });
  }
  currentAwayCheckedNames[String(name).toLowerCase()] = true;
  renderMemberAwayView();
};

window.removeAwayExtraMember = function(idx) {
  snapshotAwaySelectionFromDOM();
  var removed = currentAwayExtraMembers.splice(idx, 1)[0];
  if (removed && currentAwayCheckedNames) {
    delete currentAwayCheckedNames[String(removed.name).toLowerCase()];
  }
  renderMemberAwayView();
};

window.registerAwayInterest = function(fixtureId) {
  if (!verifyMembershipAccess("apply for away tickets")) return;

  snapshotAwaySelectionFromDOM();
  var cur = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  var selectedPeople = [];
  document.querySelectorAll(".away-party-member-cb:checked").forEach(function(cb) {
    selectedPeople.push({
      name: cb.getAttribute("data-name"),
      type: cb.getAttribute("data-type") || "Adult"
    });
  });

  if (selectedPeople.length === 0) {
    alert("Please select at least 1 member for the away ticket application.");
    return;
  }

  var grpCb = document.getElementById("away-treat-as-group-cb");
  var treatAsGroup = grpCb ? !!grpCb.checked : !!currentAwayTreatAsGroup;
  var groupId = (treatAsGroup && selectedPeople.length > 1) ? ("GRP-" + Date.now()) : null;
  var baseTs = Date.now();
  var addedLabels = [];

  selectedPeople.forEach(function(person, idx) {
    var exists = (appState.awayRegistrations || []).some(function(r) {
      return r && String(r.fixtureId) === String(fixtureId) && r.memberName === person.name;
    });
    if (!exists) {
      appState.awayRegistrations.push({
        id: "eoi-" + baseTs + "-" + idx,
        fixtureId: fixtureId,
        memberName: person.name,
        memberType: person.type,
        submittedBy: cur,
        groupId: groupId,
        treatAsGroup: !!(treatAsGroup && selectedPeople.length > 1),
        party: [person.name + " (" + person.type + ")"],
        allocated: false,
        outcome: "pending",
        paid: false,
        individualized: true
      });
      addedLabels.push(person.name + " (" + person.type + ")");
    }
  });

  currentAwayExtraMembers = [];
  currentAwayCheckedNames = null;
  currentAwayTreatAsGroup = false;
  saveState();
  window.pushMasterStateToCloud();
  window.closeBottomSheet("sheet-away-eoi");
  renderMemberAwayView();
  alert("✓ Expression of interest submitted for " + addedLabels.length + " member(s):\n" + addedLabels.join(", ") + (groupId ? "\n\n👥 Linked as a Group Request." : ""));
};

window.withdrawAwayInterest = function(fixtureId) {
  var cur = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  appState.awayRegistrations = (appState.awayRegistrations || []).filter(function(r) {
    if (!r || String(r.fixtureId) !== String(fixtureId)) return true;
    var isMine = r.memberName === cur || r.submittedBy === cur || (r.party && r.party.some(function(p) { return p.indexOf(cur) !== -1; }));
    return !(isMine && !r.paid);
  });
  saveState();
  window.pushMasterStateToCloud();
  renderMemberAwayView();
};

// --- MEMBER PROFILE & ANNUAL MEMBERSHIP STATUS ---
function renderProfilePassView() {
  var user = getCurrentUserRecord();
  var cardNameElem = document.getElementById("card-name");
  var cardNoElem = document.getElementById("card-no");
  var avatarImg = document.getElementById("profile-avatar-preview");
  var removePhotoBtn = document.getElementById("btn-remove-profile-photo");

  if (cardNameElem) cardNameElem.textContent = user.nickname ? user.name + ' ("' + user.nickname + '")' : user.name;
  if (cardNoElem) cardNoElem.textContent = "Member #" + user.memberNo + " • " + (isMemberUnder18(user) ? "Child (U18)" : (user.category || "Adult"));

  // Prominent Annual Membership Status Card
  var statusCard = document.getElementById("profile-membership-status-card");
  var seasonEl = document.getElementById("profile-membership-season");
  var pillEl = document.getElementById("profile-membership-pill");
  var metaEl = document.getElementById("profile-membership-meta");
  var renewBtn = document.getElementById("profile-membership-renew-btn");

  var activeSeason = (appState.duesConfig && appState.duesConfig.activeSeason) ? appState.duesConfig.activeSeason : "2026/27";
  var isPaid = isUserActivePaidMember(user);
  var isU18 = isMemberUnder18(user);
  var tier = user.category || "Adult";
  var dueFee = isU18
    ? Number((appState.duesConfig && appState.duesConfig.juniorFee) || 5.00)
    : (tier === "Senior"
      ? Number((appState.duesConfig && appState.duesConfig.seniorFee) || 5.00)
      : Number((appState.duesConfig && appState.duesConfig.adultFee) || 10.00));

  if (statusCard) statusCard.classList.toggle("unpaid", !isPaid);
  if (seasonEl) seasonEl.textContent = "Annual Membership • " + activeSeason;
  if (pillEl) {
    pillEl.textContent = isPaid ? "PAID • ACTIVE" : "UNPAID • INACTIVE";
    pillEl.className = isPaid ? "status-pill status-pill-success" : "status-pill status-pill-amber";
  }
  if (metaEl) {
    metaEl.textContent = isPaid
      ? ("Your " + (user.membershipSeason || activeSeason) + " branch membership is Paid / Active. Standard member Home Bus fares and Away Match EOI are unlocked.")
      : ("Your " + activeSeason + " branch membership is currently Unpaid / Inactive. Home Bus bookings incur a +£" + NON_MEMBER_BUS_SURCHARGE.toFixed(2) + " per seat surcharge and Away Match EOI is locked.");
  }
  if (renewBtn) {
    if (!isPaid && !isU18) {
      renewBtn.style.display = "inline-flex";
      renewBtn.textContent = "Pay Annual Membership (£" + dueFee.toFixed(2) + ")";
    } else {
      renewBtn.style.display = "none";
    }
  }

  var savedPhoto = getSavedAvatar(user);
  if (avatarImg) {
    avatarImg.src = savedPhoto || DEFAULT_AVATAR_SVG;
  }
  if (removePhotoBtn) {
    removePhotoBtn.style.display = savedPhoto ? "inline-flex" : "none";
  }
  if (typeof window.syncHeaderProfileButton === "function") {
    window.syncHeaderProfileButton(user);
  }

  var nickInput = document.getElementById("profile-edit-nickname");
  var phoneInput = document.getElementById("profile-edit-phone");
  var emNameInput = document.getElementById("profile-edit-emergency-name");
  var emPhoneInput = document.getElementById("profile-edit-emergency-phone");

  if (nickInput) nickInput.value = user.nickname || "";
  if (phoneInput) phoneInput.value = user.phone || "";
  if (emNameInput) emNameInput.value = user.emergencyName || "";
  if (emPhoneInput) emPhoneInput.value = user.emergencyPhone || "";

  window.updateBalanceDisplay();
  window.renderParentInviteCodeSection();
  if (typeof window.renderHistoricStripChips === "function") {
    window.renderHistoricStripChips();
  }
}

window.renderParentInviteCodeSection = function() {
  var section = document.getElementById("parent-invite-code-section");
  var display = document.getElementById("parent-active-invite-code-display");
  if (!section || !display) return;

  var user = getCurrentUserRecord();
  var isAdult = !!(user && !isMemberUnder18(user));
  section.style.display = isAdult ? "block" : "none";
  if (!isAdult) {
    display.innerHTML = "";
    return;
  }

  var myCodes = (appState.childInviteCodes || []).filter(function(c) {
    return c && (
      (c.parentMemberNo && user.memberNo && c.parentMemberNo.toLowerCase() === user.memberNo.toLowerCase()) ||
      (c.parentName && user.name && c.parentName.toLowerCase() === user.name.toLowerCase())
    );
  });

  var activeCodes = myCodes.filter(function(c) { return !c.usedBy; });
  var usedCodes = myCodes.filter(function(c) { return !!c.usedBy; });

  if (activeCodes.length === 0 && usedCodes.length === 0) {
    display.innerHTML = "<div class='text-xs text-muted' style='background:#0f172a; border:1px dashed #334155; border-radius:6px; padding:8px; text-align:center;'>No active child invite code yet. Tap below to generate one.</div>";
    return;
  }

  var html = "";
  if (activeCodes.length > 0) {
    var latest = activeCodes[activeCodes.length - 1];
    html +=
      "<div style='background:#0f172a; border:1px solid var(--safc-gold); border-radius:8px; padding:10px; text-align:center; margin-bottom:6px;'>" +
        "<div style='font-size:9px; color:#94a3b8; text-transform:uppercase; font-weight:700; margin-bottom:4px;'>Active One-Time Child Invite Code</div>" +
        "<div style='display:flex; align-items:center; justify-content:center; gap:8px; flex-wrap:wrap;'>" +
          "<span style='font-family:monospace; font-size:20px; font-weight:900; letter-spacing:3px; color:var(--safc-gold);'>" + latest.code + "</span>" +
          "<button type='button' class='btn btn-outline btn-sm' style='padding:2px 8px; font-size:10px; border-color:var(--safc-gold); color:var(--safc-gold);' onclick='window.copyChildInviteCode(\"" + latest.code + "\")'>📋 Copy</button>" +
        "</div>" +
        "<div style='font-size:9px; color:#cbd5e1; margin-top:4px;'>Unused • Ready for your child's U18 registration</div>" +
      "</div>";
  }

  if (usedCodes.length > 0) {
    var recentUsed = usedCodes.slice(-3).reverse();
    recentUsed.forEach(function(uc) {
      html +=
        "<div style='display:flex; justify-content:space-between; align-items:center; background:#0f172a; border:1px solid #334155; border-radius:6px; padding:5px 8px; margin-bottom:4px; font-size:10px; color:#94a3b8;'>" +
          "<span style='font-family:monospace; font-weight:700;'>" + uc.code + "</span>" +
          "<span>✓ Used by <strong style='color:#e2e8f0;'>" + uc.usedBy + "</strong></span>" +
        "</div>";
    });
  }

  display.innerHTML = html;
};

window.copyChildInviteCode = function(code) {
  if (!code) return;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(code).then(function() {
      alert("✓ Invite code " + code + " copied to clipboard.");
    }).catch(function() {
      prompt("Copy your child invite code:", code);
    });
  } else {
    prompt("Copy your child invite code:", code);
  }
};

window.generateChildInviteCode = async function() {
  var user = getCurrentUserRecord();
  if (!user || isMemberUnder18(user)) {
    alert("🛡️ Only adult branch members (18+) can generate an Under-18 Child Invite Code.");
    return;
  }

  var btn = document.getElementById("btn-generate-child-invite");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Generating Code...";
  }

  // Unambiguous alphanumeric charset (excludes O, 0, I, 1)
  var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  if (!Array.isArray(appState.childInviteCodes)) appState.childInviteCodes = [];

  var code = "";
  var attempts = 0;
  do {
    var suffix = "";
    for (var i = 0; i < 4; i++) {
      var randIdx;
      if (window.crypto && typeof window.crypto.getRandomValues === "function") {
        var arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        randIdx = arr[0] % chars.length;
      } else {
        randIdx = Math.floor(Math.random() * chars.length);
      }
      suffix += chars.charAt(randIdx);
    }
    code = "SAFC-" + suffix;
    attempts++;
  } while (
    attempts < 20 &&
    appState.childInviteCodes.some(function(c) { return c && c.code === code; })
  );

  appState.childInviteCodes.push({
    code: code,
    parentName: user.name,
    parentMemberNo: user.memberNo,
    createdAt: new Date().toISOString(),
    usedBy: null
  });

  saveLocalCacheOnly();
  window.renderParentInviteCodeSection();

  try {
    await window.pushMasterStateToCloud();
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "🎟️ Generate Child Invite Code";
    }
  }
};

window.handleProfilePhotoUpload = function(event) {
  var file = event.target.files && event.target.files[0];
  if (!file) return;

  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      // Compress to 256x256 JPEG so it permanently fits localStorage & syncs to HUD
      var canvas = document.createElement("canvas");
      var MAX_SIZE = 256;
      var w = img.width;
      var h = img.height;
      if (w > h) {
        if (w > MAX_SIZE) { h = Math.round(h * (MAX_SIZE / w)); w = MAX_SIZE; }
      } else {
        if (h > MAX_SIZE) { w = Math.round(w * (MAX_SIZE / h)); h = MAX_SIZE; }
      }
      canvas.width = w;
      canvas.height = h;
      var ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      var compressedDataUrl = canvas.toDataURL("image/jpeg", 0.82);

      var user = getCurrentUserRecord();
      setSavedAvatar(user, compressedDataUrl);
      renderProfilePassView();
      window.renderHUDView();
      alert("✓ Profile photo saved permanently!");
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
};

window.removeMemberProfilePhoto = function() {
  if (!confirm("Remove your profile photo?")) return;
  var user = getCurrentUserRecord();
  setSavedAvatar(user, null);
  var fileInput = document.getElementById("profile-avatar-file-input");
  if (fileInput) fileInput.value = "";
  renderProfilePassView();
  window.renderHUDView();
};

window.saveMemberProfile = function() {
  var user = getCurrentUserRecord();
  var nickInput = document.getElementById("profile-edit-nickname");
  var phoneInput = document.getElementById("profile-edit-phone");
  var emNameInput = document.getElementById("profile-edit-emergency-name");
  var emPhoneInput = document.getElementById("profile-edit-emergency-phone");

  user.nickname = nickInput ? nickInput.value.trim() : "";
  user.phone = phoneInput ? phoneInput.value.trim() : "";
  user.emergencyName = emNameInput ? emNameInput.value.trim() : "";
  user.emergencyPhone = emPhoneInput ? emPhoneInput.value.trim() : "";

  saveState();
  renderProfilePassView();
  alert("✓ Profile details saved.");
};

function renderFriendsFamilyChecklist() {
  var container = document.getElementById("fnf-manager-list");
  if (!container) return;
  container.innerHTML = "";

  var cur = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  var myFriends = (appState.friendsAndFamily || []).filter(function(f) { return f.owner === cur; });

  if (myFriends.length === 0) {
    container.innerHTML = "<div class='text-xs text-muted' style='padding:6px 0;'>No linked friends or family yet. Search below to connect.</div>";
    window.renderParentInviteCodeSection();
    return;
  }

  myFriends.forEach(function(f) {
    var row = document.createElement("div");
    row.style.cssText = "display:flex; justify-content:space-between; align-items:center; background:#0f172a; padding:6px 8px; border-radius:6px; margin-bottom:4px; font-size:11px;";
    row.innerHTML = 
      "<div><strong>" + f.targetName + "</strong> (" + f.relation + ") <span style='color:var(--safc-gold); font-size:10px;'>• " + (f.type || "Adult") + "</span></div>" +
      "<button class='btn btn-outline btn-sm' style='padding:1px 6px; font-size:9px; color:#ef4444; border-color:#ef4444;' onclick='window.unlinkFriendFamily(" + f.id + ")'>Unlink</button>";
    container.appendChild(row);
  });

  window.renderParentInviteCodeSection();
}

window.handleFnFMemberSearch = function(query) {
  var box = document.getElementById("fnf-autocomplete-box");
  if (!box) return;

  var q = (query || "").trim().toLowerCase();
  if (q.length < 1) {
    box.style.display = "none";
    return;
  }

  var cur = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  var alreadyLinked = (appState.friendsAndFamily || [])
    .filter(function(f) { return f.owner === cur; })
    .map(function(f) { return f.targetName.toLowerCase(); });

  var matches = (appState.users || []).filter(function(u) {
    var matchName = u.name && u.name.toLowerCase().indexOf(q) !== -1;
    var matchNo = u.memberNo && u.memberNo.toLowerCase().indexOf(q) !== -1;
    var isOther = u.name.toLowerCase() !== cur.toLowerCase() && alreadyLinked.indexOf(u.name.toLowerCase()) === -1;
    return (matchName || matchNo) && isOther;
  });

  if (matches.length === 0) {
    box.innerHTML = "<div style='padding:6px 10px; font-size:10px; color:#94a3b8;'>No unlinked members match '" + query + "'</div>";
    box.style.display = "block";
    return;
  }

  var html = "";
  matches.slice(0, 6).forEach(function(m) {
    var cat = isMemberUnder18(m) ? "Child" : (m.category || "Adult");
    html += 
      "<div class='autocomplete-item' onclick='window.selectFnFMember(\"" + m.name.replace(/'/g, "\\'") + "\", \"" + cat + "\")'>" +
        "<strong>" + m.name + "</strong> <span style='font-size:9px; color:var(--safc-gold);'>(" + (m.memberNo || "Member") + " • " + cat + ")</span>" +
      "</div>";
  });

  box.innerHTML = html;
  box.style.display = "block";
};

window.selectFnFMember = function(memberName, category) {
  var input = document.getElementById("fnf-search-input");
  var relSelect = document.getElementById("fnf-relation-select");
  var box = document.getElementById("fnf-autocomplete-box");

  if (input) input.value = memberName;
  if (relSelect && category === "Child") relSelect.value = "Child";
  if (box) box.style.display = "none";
};

window.unlinkFriendFamily = function(linkId) {
  var link = (appState.friendsAndFamily || []).find(function(f) { return f.id === linkId; });
  if (!link) return;

  appState.friendsAndFamily = appState.friendsAndFamily.filter(function(f) {
    var isDirect = (f.owner === link.owner && f.targetName === link.targetName);
    var isReciprocal = (f.owner === link.targetName && f.targetName === link.owner);
    return !isDirect && !isReciprocal;
  });
  saveState();
  renderFriendsFamilyChecklist();
};

window.requestMemberLink = function() {
  var searchInput = document.getElementById("fnf-search-input");
  var relSelect = document.getElementById("fnf-relation-select");
  var box = document.getElementById("fnf-autocomplete-box");
  var rawQuery = searchInput ? searchInput.value.trim() : "";
  var relation = relSelect ? relSelect.value : "Friend";
  if (!rawQuery) return;

  if (box) box.style.display = "none";

  var matchedUser = (appState.users || []).find(function(u) {
    return u.name.toLowerCase() === rawQuery.toLowerCase() || (u.memberNo && u.memberNo.toLowerCase() === rawQuery.toLowerCase());
  });

  var targetName = matchedUser ? matchedUser.name : rawQuery;
  var isTargetChild = (matchedUser && isMemberUnder18(matchedUser)) || relation === "Child";
  var cur = appState.currentUser ? appState.currentUser.name : "Gary Miller";

  if (isTargetChild) {
    appState.pendingLinkRequests.push({
      id: Date.now(),
      requester: cur,
      targetName: targetName,
      relation: relation,
      type: "Child",
      status: "pending_admin"
    });
    alert("🛡️ Link request for " + targetName + " submitted for Committee Safeguarding Approval.");
  } else {
    appState.friendsAndFamily.push({
      id: Date.now(),
      owner: cur,
      targetName: targetName,
      relation: relation,
      type: "Adult",
      memberNo: matchedUser ? matchedUser.memberNo : "Member",
      status: "approved"
    });
    appState.friendsAndFamily.push({
      id: Date.now() + 1,
      owner: targetName,
      targetName: cur,
      relation: "Friend",
      type: "Adult",
      memberNo: appState.currentUser.memberNo || "Member",
      status: "approved"
    });
    alert("✓ Linked with " + targetName + ".");
  }

  if (searchInput) searchInput.value = "";
  saveState();
  renderFriendsFamilyChecklist();
  updateAdminDrawerBadge();
};

// --- WALLET STATEMENT ---
window.handleStatementTimeframeChange = function(val) {
  var customBox = document.getElementById("statement-custom-date-box");
  if (customBox) {
    customBox.style.display = (val === "CUSTOM") ? "grid" : "none";
  }
  renderWalletStatement();
};

function renderWalletStatement() {
  var container = document.getElementById("wallet-statement-list");
  var summaryEl = document.getElementById("statement-filtered-summary");
  if (!container) return;
  container.innerHTML = "";

  var current = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  var catVal = document.getElementById("filter-statement-category") ? document.getElementById("filter-statement-category").value : "ALL";
  var dirVal = document.getElementById("filter-statement-direction") ? document.getElementById("filter-statement-direction").value : "ALL";
  var timeVal = document.getElementById("filter-statement-time") ? document.getElementById("filter-statement-time").value : "ALL";
  var searchVal = document.getElementById("filter-statement-search") ? document.getElementById("filter-statement-search").value.trim().toLowerCase() : "";
  var startDateVal = document.getElementById("filter-statement-start-date") ? document.getElementById("filter-statement-start-date").value : "";
  var endDateVal = document.getElementById("filter-statement-end-date") ? document.getElementById("filter-statement-end-date").value : "";

  var nowMs = Date.now();

  var myTxns = (appState.masterAuditTrail || []).filter(function(t) {
    var isMine = (t.actor === current || t.target === current);
    if (!isMine) return false;

    var isCredit = (t.target === current && t.credit > 0);
    var isDebit = (t.actor === current && t.debit > 0);
    if (!isCredit && !isDebit) return false;

    if (dirVal === "IN" && !isCredit) return false;
    if (dirVal === "OUT" && !isDebit) return false;

    var cat = (t.category || "").toUpperCase();
    var desc = (t.desc || "").toUpperCase();
    if (catVal !== "ALL") {
      if (catVal === "SUBS" && cat.indexOf("SUBS") === -1) return false;
      if (catVal === "TOPUP" && cat.indexOf("TOPUP") === -1) return false;
      if (catVal === "WITHDRAWAL" && cat.indexOf("WITHDRAW") === -1 && cat.indexOf("REFUND") === -1) return false;
      if (catVal === "BUS" && cat.indexOf("BUS") === -1) return false;
      if (catVal === "CARD" && cat.indexOf("CARD") === -1) return false;
      if (catVal === "AWAY" && cat.indexOf("AWAY") === -1 && desc.indexOf("AWAY") === -1) return false;
      if (catVal === "BONUS" && cat.indexOf("BONUS") === -1) return false;
      if (catVal === "PRIZE" && cat.indexOf("PAYOUT") === -1 && cat.indexOf("PRIZE") === -1 && cat.indexOf("WINNER") === -1) return false;
    }

    if (searchVal && (t.desc || "").toLowerCase().indexOf(searchVal) === -1 && (t.category || "").toLowerCase().indexOf(searchVal) === -1) {
      return false;
    }

    if (timeVal !== "ALL" && t.timestamp) {
      var dateOnly = t.timestamp.substring(0, 10);
      var txMs = new Date(t.timestamp.replace(" ", "T")).getTime();
      var daysAgo = (nowMs - txMs) / (1000 * 60 * 60 * 24);
      if (timeVal === "7D" && daysAgo > 7) return false;
      if (timeVal === "30D" && daysAgo > 30) return false;
      if (timeVal === "YEAR" && daysAgo > 365) return false;
      if (timeVal === "CUSTOM") {
        if (startDateVal && dateOnly < startDateVal) return false;
        if (endDateVal && dateOnly > endDateVal) return false;
      }
    }

    return true;
  });

  var sumIn = 0;
  var sumOut = 0;
  myTxns.forEach(function(item) {
    if (item.target === current && item.credit > 0) sumIn += Number(item.credit || 0);
    else if (item.actor === current && item.debit > 0) sumOut += Number(item.debit || 0);
  });

  if (summaryEl) {
    summaryEl.innerHTML =
      "<span>Showing <strong>" + myTxns.length + "</strong> item(s)</span>" +
      "<span style='color:var(--green);'>In: +£" + sumIn.toFixed(2) + "</span>" +
      "<span style='color:#ef4444;'>Out: -£" + sumOut.toFixed(2) + "</span>";
  }

  if (myTxns.length === 0) {
    container.innerHTML = "<div style='color:#94a3b8; font-size:11px; text-align:center; padding:10px;'>No transactions match the selected filters.</div>";
    return;
  }

  myTxns.slice(0, 40).forEach(function(item) {
    var isCredit = (item.target === current && item.credit > 0);
    var row = document.createElement("div");
    row.style.cssText = "display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #334155; padding:8px 0; font-size:12px;";
    row.innerHTML = 
      "<div><strong>" + item.desc + "</strong><br><span style='font-size:10px; color:#94a3b8;'>" + item.timestamp.substring(0, 16) + " • " + item.category + "</span></div>" +
      "<div style='font-weight:700; color:" + (isCredit ? "var(--green)" : "#ef4444") + ";'>" + (isCredit ? "+£" : "-£") + Number(isCredit ? item.credit : item.debit).toFixed(2) + "</div>";
    container.appendChild(row);
  });
}

window.exportMyStatementCSV = function() {
  var current = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  var myTxns = (appState.masterAuditTrail || []).filter(function(t) { return t.actor === current || t.target === current; });

  var csv = "Txn ID,Timestamp,Category,Description,Debit,Credit,Balance After\n";
  myTxns.forEach(function(t) {
    csv += '"' + t.txnId + '","' + t.timestamp + '","' + t.category + '","' + t.desc.replace(/"/g, '""') + '","£' + t.debit.toFixed(2) + '","£' + t.credit.toFixed(2) + '","£' + t.balanceAfter.toFixed(2) + '"\n';
  });

  var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  var a = document.createElement("a");
  a.href = window.URL.createObjectURL(blob);
  a.download = current.replace(/\s+/g, "_") + "_Statement.csv";
  a.click();
};

// --- COMMS & CHAT HUB ---
window._pendingConfirmCallback = null;

window.closeConfirmModal = function() {
  var modal = document.getElementById("modal-confirm");
  if (modal) modal.style.display = "none";
  window._pendingConfirmCallback = null;
  window.syncBodyScrollLock();
};

window.executeConfirmModal = function() {
  var cb = window._pendingConfirmCallback;
  window.closeConfirmModal();
  if (typeof cb === "function") cb();
};

window._activeCommsSubTab = "news";
window._activeMessagesSubTab = "bus";

window.switchCommsSubTab = function(subId) {
  var pNews = document.getElementById("comms-sub-news");
  var pMessages = document.getElementById("comms-sub-messages");
  var pBus = document.getElementById("comms-sub-bus");
  var pDm = document.getElementById("comms-sub-dm");
  var pDesk = document.getElementById("comms-sub-desk");

  var bNews = document.getElementById("btn-sub-news");
  var bMessages = document.getElementById("btn-sub-messages");
  var bBus = document.getElementById("btn-sub-bus");
  var bDm = document.getElementById("btn-sub-dm");
  var bDesk = document.getElementById("btn-sub-desk");

  var topGroup = "news";
  if (subId === "desk") {
    topGroup = "desk";
  } else if (subId === "messages" || subId === "bus" || subId === "dm") {
    topGroup = "messages";
    if (subId === "bus" || subId === "dm") {
      window._activeMessagesSubTab = subId;
    }
  } else {
    topGroup = "news";
  }
  window._activeCommsSubTab = (subId === "bus" || subId === "dm" || subId === "desk" || subId === "news") ? subId : topGroup;

  if (pNews) pNews.style.display = (topGroup === "news") ? "block" : "none";
  if (pMessages) pMessages.style.display = (topGroup === "messages") ? "block" : "none";
  if (pDesk) pDesk.style.display = (topGroup === "desk") ? "block" : "none";

  var activeMsgPane = window._activeMessagesSubTab || "bus";
  if (pBus) pBus.style.display = (topGroup === "messages" && activeMsgPane === "bus") ? "block" : "none";
  if (pDm) pDm.style.display = (topGroup === "messages" && activeMsgPane === "dm") ? "block" : "none";

  if (bNews) bNews.classList.toggle("active", topGroup === "news");
  if (bMessages) bMessages.classList.toggle("active", topGroup === "messages");
  if (bDesk) bDesk.classList.toggle("active", topGroup === "desk");

  if (bBus) bBus.className = (activeMsgPane === "bus") ? "btn btn-gold btn-sm" : "btn btn-outline btn-sm";
  if (bDm) bDm.className = (activeMsgPane === "dm") ? "btn btn-gold btn-sm" : "btn btn-outline btn-sm";

  if (topGroup === "messages" && activeMsgPane === "dm") {
    renderDirectMessagesView({ forceScrollBottom: true });
  }
  if (typeof window.syncActiveDMRealtimeLifecycle === "function") {
    window.syncActiveDMRealtimeLifecycle();
  }
};

function renderCommsTabs() {
  renderMatchdayBusChat();
  renderDirectMessagesView();
  renderCommitteeDeskView();
}

function renderMatchdayBusChat() {
  var container = document.getElementById("bus-chat-messages");
  if (!container) return;
  var prevNearBottom = (container.scrollHeight - container.scrollTop - (container.clientHeight || 0)) <= 64;
  container.innerHTML = "";

  var activeMatch = (appState.homeMatches && appState.homeMatches.length > 0)
    ? (appState.homeMatches.find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || appState.homeMatches[0])
    : { id: "H-01", opponent: "Coventry City" };

  var titleElem = document.getElementById("bus-chat-match-title");
  if (titleElem) titleElem.textContent = activeMatch.opponent + " (H) Bus Chat";

  var adminActions = document.getElementById("bus-chat-admin-actions");
  if (adminActions) adminActions.style.display = (appState.currentUser && appState.currentUser.role === "admin") ? "block" : "none";

  // Auto-prune messages older than 24 hours
  var cutoffMs = Date.now() - (24 * 60 * 60 * 1000);
  var currentMatchMsgs = (appState.matchdayChat || []).filter(function(msg) {
    var recentEnough = !msg.timestamp || msg.timestamp >= cutoffMs;
    var sameMatch = !msg.matchId || String(msg.matchId) === String(activeMatch.id);
    return recentEnough && sameMatch;
  });

  if (currentMatchMsgs.length === 0) {
    container.innerHTML = "<div class='empty-state-box'>🚌 Chat live for passengers. Auto-expires 24h post-match.</div>";
  } else {
    currentMatchMsgs.forEach(function(msg) {
      var isMe = msg.sender === (appState.currentUser ? appState.currentUser.name : "");
      var bubble = document.createElement("div");
      bubble.className = "dm-msg-row " + (isMe ? "is-me" : "is-other");
      bubble.innerHTML =
        "<div class='dm-msg-meta'>" + msg.sender + " • " + msg.time + "</div>" +
        "<div class='dm-msg-bubble'>" + msg.text + "</div>";
      container.appendChild(bubble);
    });
    if (prevNearBottom) container.scrollTop = container.scrollHeight;
  }
}

window.sendMatchdayBusMessage = async function() {
  var input = document.getElementById("bus-chat-input");
  var text = input ? input.value.trim() : "";
  if (!text) return;
  var current = appState.currentUser ? appState.currentUser.name : "Gary Miller";

  // Run moderation & profanity filter before posting
  if (!checkAndEnforceModeration(current, text, "Bus Chat", appState.matchdayChat)) {
    if (input) input.value = "";
    return;
  }

  var activeMatch = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || (appState.homeMatches || [])[0] || { id: "H-01" };
  var now = new Date();

  var newMsg = {
    id: Math.floor(100000 + Math.random() * 90000000),
    matchId: activeMatch.id,
    timestamp: now.getTime(),
    sender: current,
    time: now.toTimeString().substring(0, 5),
    text: text
  };
  appState.matchdayChat.push(newMsg);
  input.value = "";

  if (sbClient) {
    sbClient.from("matchday_chat").upsert([{
      id: newMsg.id,
      sender: newMsg.sender,
      time: newMsg.time,
      text: newMsg.text
    }]).then(function() {});
  }

  await window.pushMasterStateToCloud();
  renderMatchdayBusChat();
  updateCommsBadge();
};

window.adminPurgeMatchdayChat = async function() {
  if (!confirm("Clear bus chat for this match?")) return;
  var activeMatch = (appState.homeMatches || []).find(function(m) { return String(m.id) === String(appState.selectedHomeMatchId); }) || (appState.homeMatches || [])[0] || { id: "H-01" };
  appState.matchdayChat = (appState.matchdayChat || []).filter(function(m) { return m.matchId && String(m.matchId) !== String(activeMatch.id); });
  await window.pushMasterStateToCloud();
  renderMatchdayBusChat();
  updateCommsBadge();
};

// --- 1-TO-1 DIRECT MESSAGES (ADULT ONLY + PRIVACY ENFORCED + REAL-TIME LIVE THREAD) ---
window._activeDMRecipient = null;
window._dmRealtimeChannel = null;
window._dmFallbackPollTimer = null;
window._dmRenderedRecipient = null;
window._dmRenderedUser = null;

function isDMThreadOpenOnScreen() {
  if (!appState || !appState.currentUser) return false;
  var commsView = document.getElementById("view-comms");
  var dmSubPane = document.getElementById("comms-sub-dm");
  var messagesPane = document.getElementById("comms-sub-messages");
  var commsActive = !!(commsView && commsView.classList.contains("active"));
  var msgsVisible = !messagesPane || messagesPane.style.display !== "none";
  var dmVisible = !!(dmSubPane && dmSubPane.style.display !== "none");
  return commsActive && msgsVisible && dmVisible;
}

window.refreshActiveDMThreadNow = async function() {
  if (!appState || !appState.currentUser) return false;
  if (sbClient && navigator.onLine) {
    try {
      var res = await sbClient
        .from("club_state")
        .select("state_data")
        .eq("club_id", window.ACTIVE_CLUB_ID)
        .maybeSingle();
      if (res && res.data && res.data.state_data) {
        applyIncomingCloudState(res.data.state_data, false);
      }
    } catch (e) {}
  }
  renderDirectMessagesView();
  updateCommsBadge();
  return true;
};

window.handleIncomingDirectMessageEvent = function(payload) {
  if (!payload) return false;
  var mergedAny = false;
  var candidate = payload.dmMessage || (payload.from && payload.to && payload.text ? payload : null);

  if (candidate && candidate.text) {
    if (!Array.isArray(appState.directMessages)) appState.directMessages = [];
    var beforeLen = appState.directMessages.length;
    appState.directMessages = deduplicateDirectMessages(appState.directMessages.concat([candidate]));
    mergedAny = appState.directMessages.length > beforeLen;
    if (mergedAny) {
      saveLocalCacheOnly();
    }
  }

  if (isDMThreadOpenOnScreen()) {
    renderDirectMessagesView();
  }
  updateCommsBadge();

  // Also pull latest cloud state if payload only carried push metadata (no inline dmMessage)
  if (!candidate && sbClient && navigator.onLine) {
    window.refreshActiveDMThreadNow();
  }
  return mergedAny;
};

window.stopActiveDMRealtimeSync = function() {
  if (window._dmFallbackPollTimer) {
    clearInterval(window._dmFallbackPollTimer);
    window._dmFallbackPollTimer = null;
  }
  if (window._dmRealtimeChannel && sbClient) {
    try {
      if (typeof sbClient.removeChannel === "function") {
        sbClient.removeChannel(window._dmRealtimeChannel);
      } else if (typeof window._dmRealtimeChannel.unsubscribe === "function") {
        window._dmRealtimeChannel.unsubscribe();
      }
    } catch (e) {}
    window._dmRealtimeChannel = null;
  }
};

window.startActiveDMRealtimeSync = function() {
  if (!isDMThreadOpenOnScreen()) {
    window.stopActiveDMRealtimeSync();
    return;
  }

  // 1. Dedicated Supabase Realtime channel while DM thread is open
  if (sbClient && typeof sbClient.channel === "function" && !window._dmRealtimeChannel) {
    try {
      window._dmRealtimeChannel = sbClient
        .channel("dm-live-thread-" + window.ACTIVE_CLUB_ID)
        .on("postgres_changes", { event: "*", schema: "public", table: "club_state" }, function(payload) {
          if (payload && payload.new && payload.new.club_id === window.ACTIVE_CLUB_ID && payload.new.state_data) {
            applyIncomingCloudState(payload.new.state_data, false);
            if (isDMThreadOpenOnScreen()) renderDirectMessagesView();
          }
        })
        .subscribe();
    } catch (e) {
      window._dmRealtimeChannel = null;
    }
  }

  // 2. Lightweight ~4s fallback poll ONLY while DM thread is open AND page is visible
  var isPageVisible = (typeof document === "undefined" || !document.visibilityState || document.visibilityState === "visible");
  if (!isPageVisible) {
    if (window._dmFallbackPollTimer) {
      clearInterval(window._dmFallbackPollTimer);
      window._dmFallbackPollTimer = null;
    }
    return;
  }

  if (!window._dmFallbackPollTimer) {
    window._dmFallbackPollTimer = setInterval(function() {
      var visibleNow = (typeof document === "undefined" || !document.visibilityState || document.visibilityState === "visible");
      if (!isDMThreadOpenOnScreen() || !visibleNow) {
        if (!isDMThreadOpenOnScreen()) window.stopActiveDMRealtimeSync();
        return;
      }
      if (!navigator.onLine) return;
      window.refreshActiveDMThreadNow();
    }, 4000);
  }
};

window.syncActiveDMRealtimeLifecycle = function() {
  if (isDMThreadOpenOnScreen()) {
    window.startActiveDMRealtimeSync();
  } else {
    window.stopActiveDMRealtimeSync();
  }
};

if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
  document.addEventListener("visibilitychange", function() {
    if (document.visibilityState === "visible") {
      if (isDMThreadOpenOnScreen()) {
        window.startActiveDMRealtimeSync();
        window.refreshActiveDMThreadNow();
      }
    } else if (window._dmFallbackPollTimer) {
      clearInterval(window._dmFallbackPollTimer);
      window._dmFallbackPollTimer = null;
    }
  });
}

if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("online", function() {
    if (isDMThreadOpenOnScreen()) {
      window.startActiveDMRealtimeSync();
      window.refreshActiveDMThreadNow();
    }
  });
}

function canCurrentUserDMTarget(curUser, targetUser) {
  if (!curUser || !targetUser) return false;
  if (isMemberUnder18(curUser) || isMemberUnder18(targetUser)) return false;

  // Committee Admins and messages to Committee Admins are always permitted for adults
  if (isUserVerifiedAdmin(curUser) || isUserVerifiedAdmin(targetUser)) return true;

  var targetCfg = getSettingsForMemberNo(targetUser.memberNo);
  var targetPrivacy = targetUser.dmPrivacy || targetCfg.dmPrivacy || "all";

  if (targetPrivacy === "committee") return false;
  if (targetPrivacy === "fnf") {
    var isLinkedFnF = (appState.friendsAndFamily || []).some(function(f) {
      return f.status === "approved" &&
             ((f.owner === targetUser.name && f.targetName === curUser.name) ||
              (f.owner === curUser.name && f.targetName === targetUser.name));
    });
    return isLinkedFnF;
  }
  return true;
}

function renderDirectMessagesView(opts) {
  var options = opts || {};
  var container = document.getElementById("dm-threads-container");
  if (!container) return;

  var curRecord = getCurrentUserRecord();
  var current = curRecord ? curRecord.name : "Gary Miller";

  if (isMemberUnder18(curRecord)) {
    window._dmRenderedRecipient = null;
    container.innerHTML = "<div class='surcharge-notice' style='border-color:rgba(239,68,68,0.5);'>🛡️ Direct messaging is disabled for accounts under 18 under branch safeguarding rules.</div>";
    return;
  }

  if (!appState.readTracker[current]) {
    appState.readTracker[current] = { busChatCount: 0, readMsgIds: [], readNoteIds: [], readDmIds: [] };
  }
  var tracker = appState.readTracker[current];
  if (!tracker.readDmIds) tracker.readDmIds = [];

  appState.directMessages = deduplicateDirectMessages(appState.directMessages || []);

  var eligibleUsers = (appState.users || []).filter(function(u) {
    return u.name !== current && canCurrentUserDMTarget(curRecord, u);
  });

  if (eligibleUsers.length === 0) {
    window._dmRenderedRecipient = null;
    container.innerHTML = "<div class='empty-state-box'>No eligible recipients available based on member DM privacy settings.</div>";
    return;
  }

  // If user has unread DMs and hasn't manually picked a thread yet, auto-select the sender with unread messages
  var stillEligible = eligibleUsers.some(function(u) { return u.name === window._activeDMRecipient; });
  if (!window._activeDMRecipient || !stillEligible) {
    var firstUnreadSender = eligibleUsers.find(function(u) {
      return (appState.directMessages || []).some(function(m) {
        return m.from === u.name && m.to === current && tracker.readDmIds.indexOf(m.id) === -1;
      });
    });
    window._activeDMRecipient = firstUnreadSender ? firstUnreadSender.name : eligibleUsers[0].name;
  }

  var isDmVisibleOnScreen = isDMThreadOpenOnScreen();

  if (isDmVisibleOnScreen && window._activeDMRecipient) {
    var markedAny = false;
    (appState.directMessages || []).forEach(function(m) {
      if (m.from === window._activeDMRecipient && m.to === current && m.id && tracker.readDmIds.indexOf(m.id) === -1) {
        tracker.readDmIds.push(m.id);
        markedAny = true;
      }
    });
    if (markedAny) {
      saveLocalCacheOnly();
      updateCommsBadge();
    }
  }

  var optionsHtml = eligibleUsers.map(function(u) {
    var badge = isUserVerifiedAdmin(u) ? " (Committee 🛡️)" : "";
    var unreadFromUser = (appState.directMessages || []).filter(function(m) {
      return m.from === u.name && m.to === current && tracker.readDmIds.indexOf(m.id) === -1;
    }).length;
    var unreadTag = unreadFromUser > 0 ? " 🔴 (" + unreadFromUser + " new)" : "";
    return "<option value='" + u.name + "' " + (u.name === window._activeDMRecipient ? "selected" : "") + ">" + u.name + badge + unreadTag + "</option>";
  }).join("");

  var conversation = deduplicateDirectMessages((appState.directMessages || []).filter(function(m) {
    return (m.from === current && m.to === window._activeDMRecipient) || (m.from === window._activeDMRecipient && m.to === current);
  }));

  var messagesHtml = "";
  if (conversation.length === 0) {
    messagesHtml = "<div class='empty-state-box'>💬 No private messages with " + window._activeDMRecipient + " yet.</div>";
  } else {
    conversation.forEach(function(m) {
      var isMe = (m.from === current);
      messagesHtml +=
        "<div class='dm-msg-row " + (isMe ? "is-me" : "is-other") + "' data-dm-id='" + (m.id || "") + "'>" +
          "<div class='dm-msg-meta'>" + m.from + " • " + (m.time || "") + "</div>" +
          "<div class='dm-msg-bubble'>" + m.text + "</div>" +
        "</div>";
    });
  }

  var existingFeed = document.getElementById("active-dm-feed");
  var existingInput = document.getElementById("dm-message-input");
  var existingSelect = document.getElementById("dm-recipient-select");
  var sameThreadMounted = !!(existingFeed && existingInput && window._dmRenderedRecipient === window._activeDMRecipient && window._dmRenderedUser === current);

  if (sameThreadMounted) {
    // Preserve draft text, focus, and smart scroll position without yanking scrolled-up readers
    var distFromBottom = (existingFeed.scrollHeight - existingFeed.scrollTop - (existingFeed.clientHeight || 0));
    var wasNearBottom = distFromBottom <= 64;
    if (existingSelect) existingSelect.innerHTML = optionsHtml;
    existingFeed.innerHTML = messagesHtml;
    if (options.forceScrollBottom || wasNearBottom) {
      existingFeed.scrollTop = existingFeed.scrollHeight;
    }
  } else {
    container.innerHTML =
      "<div style='margin-bottom:10px;'>" +
        "<div class='flex-between' style='margin-bottom:5px;'>" +
          "<label class='form-label' for='dm-recipient-select' style='margin:0;'>Conversation With</label>" +
          "<span class='dm-live-badge'><span class='dm-live-dot'></span>Live</span>" +
        "</div>" +
        "<select id='dm-recipient-select' class='form-select' onchange='window._activeDMRecipient=this.value; renderDirectMessagesView({ forceScrollBottom: true });'>" + optionsHtml + "</select>" +
      "</div>" +
      "<div id='active-dm-feed' class='dm-feed-box' style='margin-bottom:10px;'>" + messagesHtml + "</div>" +
      "<div style='display:flex; gap:8px;'><input type='text' id='dm-message-input' class='form-input' placeholder='Type private message...' autocomplete='off' /><button type='button' class='btn btn-red btn-sm' onclick='window.sendDirectMessage()'>Send</button></div>";

    window._dmRenderedRecipient = window._activeDMRecipient;
    window._dmRenderedUser = current;
    var feedEl = document.getElementById("active-dm-feed");
    if (feedEl) feedEl.scrollTop = feedEl.scrollHeight;
  }
}

window.sendDirectMessage = async function() {
  var input = document.getElementById("dm-message-input");
  var text = input ? input.value.trim() : "";
  if (!text || !window._activeDMRecipient) return;

  var current = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  if (!appState.directMessages) appState.directMessages = [];

  var recentThread = appState.directMessages.filter(function(m) {
    return (m.from === current && m.to === window._activeDMRecipient) || (m.from === window._activeDMRecipient && m.to === current);
  });

  if (!checkAndEnforceModeration(current, text, "Direct Message to " + window._activeDMRecipient, recentThread)) {
    if (input) input.value = "";
    return;
  }

  var newDm = {
    id: "dm-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
    from: current,
    to: window._activeDMRecipient,
    text: text,
    time: new Date().toTimeString().substring(0, 5),
    timestamp: Date.now()
  };
  appState.directMessages = deduplicateDirectMessages(appState.directMessages.concat([newDm]));

  input.value = "";
  renderDirectMessagesView({ forceScrollBottom: true });
  await window.pushMasterStateToCloud();
  window.sendBackgroundPushNotification({
    channel: "privateDms",
    title: "💬 Message from " + current,
    body: text,
    targetTab: "view-comms",
    targetMemberName: window._activeDMRecipient,
    sender: current,
    dmMessage: newDm
  });
  renderDirectMessagesView({ forceScrollBottom: true });
};

// --- HELPDESK & COMMITTEE MAILBOX ---
function renderCommitteeDeskView() {
  var container = document.getElementById("helpdesk-threads-list");
  if (!container) return;
  container.innerHTML = "";

  var current = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  var isAdmin = appState.currentUser && appState.currentUser.role === "admin";
  var myTickets = (appState.helpdeskTickets || []).filter(function(t) {
    return isAdmin ? true : (t.member && t.member.indexOf(current) !== -1);
  });

  if (myTickets.length === 0) {
    container.innerHTML = "<div style='color:#94a3b8; font-size:11px;'>No tickets in mailbox.</div>";
    return;
  }

  var tracker = appState.readTracker[current] || { readMsgIds: [], readNoteIds: [] };

  myTickets.forEach(function(t) {
    var unreadMsgs = (t.messages || []).filter(function(m) {
      return m.sender !== current && (tracker.readMsgIds || []).indexOf(m.id) === -1;
    }).length;
    var unreadNotes = isAdmin ? (t.internalNotes || []).filter(function(n) {
      return n.author !== current && (tracker.readNoteIds || []).indexOf(n.id) === -1;
    }).length : 0;

    var isClosed = (t.status === "closed" || t.status === "resolved");
    var card = document.createElement("div");
    card.style.cssText = "background:#0f172a; border:1px solid #334155; border-left:3px solid " + (isClosed ? "#64748b" : "var(--safc-gold)") + "; padding:10px; border-radius:8px; margin-bottom:8px; font-size:11px;";
    card.innerHTML = 
      "<div style='display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;'>" +
        "<div><strong>#" + t.id + " • " + t.topic + " (" + t.member + ")</strong>" +
          (unreadMsgs > 0 ? " <span class='badge-red' style='margin-left:4px;'>" + unreadMsgs + " new</span>" : "") +
          (unreadNotes > 0 ? " <span class='badge-gold' style='margin-left:4px;'>🔒 " + unreadNotes + "</span>" : "") +
        "</div>" +
        "<span style='color:" + (isClosed ? "#94a3b8" : "var(--green)") + "; font-weight:700; text-transform:uppercase; font-size:10px;'>" + (t.status || "Open") + "</span>" +
      "</div>" +
      "<button class='btn btn-outline btn-sm' style='width:100%;' onclick='window.openMailboxThreadModal(\"" + t.id + "\")'>📬 Open Mailbox Thread</button>";
    container.appendChild(card);
  });
}

window.openMailboxThreadModal = function(ticketId) {
  var ticket = (appState.helpdeskTickets || []).find(function(t) { return t.id === ticketId; });
  if (!ticket) return;

  var current = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  var isAdmin = appState.currentUser && appState.currentUser.role === "admin";

  // Mark all messages and internal notes in this thread as read for the current user
  if (!appState.readTracker[current]) {
    appState.readTracker[current] = { busChatCount: 0, readMsgIds: [], readNoteIds: [] };
  }
  var tracker = appState.readTracker[current];
  if (!tracker.readMsgIds) tracker.readMsgIds = [];
  if (!tracker.readNoteIds) tracker.readNoteIds = [];

  (ticket.messages || []).forEach(function(m) {
    if (m.id && tracker.readMsgIds.indexOf(m.id) === -1) tracker.readMsgIds.push(m.id);
  });
  if (isAdmin) {
    (ticket.internalNotes || []).forEach(function(n) {
      if (n.id && tracker.readNoteIds.indexOf(n.id) === -1) tracker.readNoteIds.push(n.id);
    });
  }
  saveLocalCacheOnly();
  updateCommsBadge();
  renderCommitteeDeskView();

  var modal = document.getElementById("modal-ticket-thread");
  var title = document.getElementById("mailbox-thread-title");
  var body = document.getElementById("mailbox-thread-body");

  var isClosed = (ticket.status === "closed" || ticket.status === "resolved");
  title.innerHTML = "Mailbox: #" + ticket.id + " • " + ticket.topic + " (" + (isClosed ? "Resolved" : "Open") + ")";

  var html = "<div style='font-size:11px; font-weight:800; color:var(--safc-gold); margin-bottom:6px;'>Conversation:</div>";
  html += "<div style='background:#0f172a; padding:8px; border-radius:8px; margin-bottom:12px; max-height:160px; overflow-y:auto;'>";
  (ticket.messages || []).forEach(function(m) {
    html += "<div style='margin-bottom:6px; background:#1e293b; padding:6px 8px; border-radius:6px; font-size:11px;'><strong>" + m.sender + "</strong> <span style='font-size:9px; color:#94a3b8;'>(" + m.time + ")</span>: " + m.text + "</div>";
  });
  html += "</div>";

  if (isAdmin) {
    html += "<div class='flex-between' style='margin-bottom:6px;'>" +
      "<span style='font-size:11px; font-weight:800; color:var(--safc-gold);'>🔒 Committee Internal Notes (Admin Only):</span>" +
      "<button class='btn btn-outline btn-sm' style='padding:2px 8px; font-size:9px;' onclick='window.toggleHelpdeskTicketStatus(\"" + ticket.id + "\")'>" + (isClosed ? "Reopen Ticket" : "✓ Mark Resolved") + "</button>" +
    "</div>";
    html += "<div style='background:#1e1b4b; padding:8px; border-radius:8px; margin-bottom:8px; max-height:110px; overflow-y:auto;'>";
    if (!ticket.internalNotes || ticket.internalNotes.length === 0) {
      html += "<div style='font-size:10px; color:#94a3b8;'>No internal committee notes yet.</div>";
    } else {
      ticket.internalNotes.forEach(function(n) {
        html += "<div style='margin-bottom:4px; font-size:10px; color:#f8fafc;'><strong>" + n.author + " (" + (n.time || "") + "):</strong> " + n.text + "</div>";
      });
    }
    html += "</div>";
    html += "<div style='display:flex; gap:4px; margin-bottom:12px;'>" +
      "<input type='text' id='admin-internal-note-input' class='form-input' placeholder='Add private committee note...' autocomplete='off' style='font-size:11px;' />" +
      "<button class='btn btn-gold btn-sm' onclick='window.submitAdminInternalNote(\"" + ticket.id + "\")'>+ Note</button>" +
    "</div>";
  }

  html += 
    "<div style='display:flex; gap:4px;'>" +
      "<input type='text' id='public-reply-input' class='form-input' placeholder='Type reply to thread...' autocomplete='off' style='font-size:11px;' />" +
      "<button class='btn btn-red btn-sm' onclick='window.submitPublicReply(\"" + ticket.id + "\")'>Send</button>" +
    "</div>";

  body.innerHTML = html;
  modal.style.display = "flex";
  window.syncBodyScrollLock();
};

window.closeMailboxThreadModal = function() {
  var modal = document.getElementById("modal-ticket-thread");
  if (modal) modal.style.display = "none";
  window.syncBodyScrollLock();
};

window.submitAdminInternalNote = async function(ticketId) {
  var input = document.getElementById("admin-internal-note-input");
  var text = input ? input.value.trim() : "";
  if (!text) return;

  var ticket = (appState.helpdeskTickets || []).find(function(t) { return t.id === ticketId; });
  if (!ticket) return;
  if (!Array.isArray(ticket.internalNotes)) ticket.internalNotes = [];

  var noteId = "n-" + Date.now();
  var author = appState.currentUser ? appState.currentUser.name : "Admin";
  ticket.internalNotes.push({
    id: noteId,
    author: author,
    time: new Date().toTimeString().substring(0, 5),
    text: text
  });

  if (appState.readTracker[author] && appState.readTracker[author].readNoteIds) {
    appState.readTracker[author].readNoteIds.push(noteId);
  }

  if (sbClient) {
    sbClient.from("helpdesk_tickets").update({ internal_notes: ticket.internalNotes }).eq("id", ticket.id).then(function() {});
  }

  await window.pushMasterStateToCloud();
  window.openMailboxThreadModal(ticketId);
  updateCommsBadge();
};

window.toggleHelpdeskTicketStatus = async function(ticketId) {
  var ticket = (appState.helpdeskTickets || []).find(function(t) { return t.id === ticketId; });
  if (!ticket) return;
  ticket.status = (ticket.status === "open") ? "resolved" : "open";

  if (sbClient) {
    sbClient.from("helpdesk_tickets").update({ status: ticket.status }).eq("id", ticket.id).then(function() {});
  }

  await window.pushMasterStateToCloud();
  window.openMailboxThreadModal(ticketId);
  renderCommitteeDeskView();
};

window.submitPublicReply = async function(ticketId) {
  var input = document.getElementById("public-reply-input");
  var text = input ? input.value.trim() : "";
  if (!text) return;

  var current = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  var ticket = (appState.helpdeskTickets || []).find(function(t) { return t.id === ticketId; });
  if (!ticket) return;

  if (!checkAndEnforceModeration(current, text, "Helpdesk #" + ticketId, ticket.messages)) {
    if (input) input.value = "";
    return;
  }

  var msgId = "m-" + Date.now();
  ticket.messages.push({
    id: msgId,
    sender: current,
    time: new Date().toTimeString().substring(0, 5),
    text: text
  });

  if (appState.readTracker[current] && appState.readTracker[current].readMsgIds) {
    appState.readTracker[current].readMsgIds.push(msgId);
  }

  if (sbClient) {
    sbClient.from("helpdesk_tickets").update({ messages: ticket.messages }).eq("id", ticket.id).then(function() {});
  }

  await window.pushMasterStateToCloud();
  if (ticket.member && ticket.member !== current) {
    window.sendBackgroundPushNotification({
      channel: "helpdeskReplies",
      title: "🛟 Helpdesk Reply (#" + ticket.id + ")",
      body: current + ": " + text,
      targetTab: "view-comms",
      targetMemberName: ticket.member
    });
  } else {
    var admins = (appState.users || []).filter(function(u) {
      return u && u.role === "admin" && u.name && u.name !== current;
    });
    admins.forEach(function(adm) {
      window.sendBackgroundPushNotification({
        channel: "helpdeskReplies",
        title: "🛟 Member Helpdesk Reply (#" + ticket.id + ")",
        body: current + ": " + text,
        targetTab: "view-comms",
        targetMemberName: adm.name
      });
    });
  }
  window.openMailboxThreadModal(ticketId);
  updateCommsBadge();
};

window.submitMemberHelpdeskTicket = async function() {
  var topic = document.getElementById("helpdesk-topic").value;
  var queryEl = document.getElementById("helpdesk-query");
  var text = queryEl ? queryEl.value.trim() : "";
  if (!text) return;

  var current = appState.currentUser ? appState.currentUser.name : "Gary Miller";
  if (!checkAndEnforceModeration(current, text, "Helpdesk New Ticket", [])) {
    return;
  }

  var newId = "TICK-" + Math.floor(100 + Math.random() * 900);
  var firstMsgId = "m-" + Date.now();
  var newTicket = {
    id: newId,
    member: current,
    topic: topic,
    status: "open",
    escalatedToGraham: false,
    created: new Date().toISOString().slice(0, 16).replace("T", " "),
    messages: [{ id: firstMsgId, sender: current, time: new Date().toTimeString().substring(0, 5), text: text }],
    internalNotes: []
  };

  appState.helpdeskTickets.unshift(newTicket);
  if (!appState.readTracker[current]) appState.readTracker[current] = { busChatCount: 0, readMsgIds: [], readNoteIds: [] };
  appState.readTracker[current].readMsgIds.push(firstMsgId);

  if (queryEl) queryEl.value = "";

  if (sbClient) {
    sbClient.from("helpdesk_tickets").upsert([{
      id: newTicket.id,
      member: newTicket.member,
      topic: newTicket.topic,
      status: newTicket.status,
      escalated_to_graham: false,
      created: newTicket.created,
      messages: newTicket.messages,
      internal_notes: []
    }]).then(function() {});
  }

  await window.pushMasterStateToCloud();
  var admins = (appState.users || []).filter(function(u) {
    return u && u.role === "admin" && u.name && u.name !== current;
  });
  admins.forEach(function(adm) {
    window.sendBackgroundPushNotification({
      channel: "helpdeskReplies",
      title: "🛟 New Helpdesk Ticket (#" + newId + ")",
      body: current + " (" + topic + "): " + text,
      targetTab: "view-comms",
      targetMemberName: adm.name
    });
  });
  renderCommitteeDeskView();
  updateCommsBadge();
  alert("✓ Ticket #" + newId + " submitted to the Committee Helpdesk.");
};

// ========================================================
// SECTION 5: MATCHDAY WEATHER
// ========================================================

window._weatherCache = window._weatherCache || {};
function getWmoWeatherIcon(wmoCode) {
  if (wmoCode === 0) return "☀️";
  if (wmoCode === 1 || wmoCode === 2) return "🌤️";
  if (wmoCode === 3) return "☁️";
  if (wmoCode >= 45 && wmoCode <= 48) return "🌫️";
  if (wmoCode >= 51 && wmoCode <= 67) return "🌧️";
  if (wmoCode >= 71 && wmoCode <= 77) return "🌨️";
  if (wmoCode >= 80 && wmoCode <= 82) return "🌦️";
  if (wmoCode >= 95 && wmoCode <= 99) return "⛈️";
  return "🌤️";
}

function getCompassDirection(deg) {
  var sectors = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return sectors[Math.round(deg / 22.5) % 16] || "NW";
}

function fetchLiveMatchWeather(venueName, coords, targetDateTime) {
  var lat = (coords && coords.lat) ? coords.lat : 54.9146;
  var lon = (coords && coords.lon) ? coords.lon : -1.3882;
  var cacheKey = lat.toFixed(3) + "_" + lon.toFixed(3);

  var now = Date.now();
  if (window._weatherCache[cacheKey] && (now - window._weatherCache[cacheKey].timestamp < 600000)) {
    applyWeatherToDOM(venueName, window._weatherCache[cacheKey].data);
    return;
  }

  var url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + 
            "&current=temperature_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m" + 
            "&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m" + 
            "&wind_speed_unit=mph&timezone=Europe%2FLondon";

  fetch(url)
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (!data) return;
      var weatherResult = null;

      if (data.hourly && data.hourly.time && targetDateTime) {
        var matchHourPrefix = targetDateTime.substring(0, 13);
        var idx = data.hourly.time.findIndex(function(t) { return t.indexOf(matchHourPrefix) === 0; });
        if (idx !== -1) {
          weatherResult = {
            temp: Math.round(data.hourly.temperature_2m[idx]) + "°C",
            wind: Math.round(data.hourly.wind_speed_10m[idx]) + "mph " + getCompassDirection(data.hourly.wind_direction_10m[idx]),
            rain: (data.hourly.precipitation_probability[idx] || 0) + "% Rain",
            icon: getWmoWeatherIcon(data.hourly.weather_code[idx])
          };
        }
      }

      if (!weatherResult && data.current) {
        weatherResult = {
          temp: Math.round(data.current.temperature_2m) + "°C",
          wind: Math.round(data.current.wind_speed_10m) + "mph " + getCompassDirection(data.current.wind_direction_10m),
          rain: (data.current.precipitation > 0 ? "Rain Active" : "0% Rain"),
          icon: getWmoWeatherIcon(data.current.weather_code)
        };
      }

      if (weatherResult) {
        window._weatherCache[cacheKey] = { timestamp: now, data: weatherResult };
        applyWeatherToDOM(venueName, weatherResult);
      }
    })
    .catch(function(err) {});
}

function applyWeatherToDOM(venueName, weather) {
  var iconElem = document.getElementById("hud-weather-icon");
  var sumElem = document.getElementById("hud-weather-summary");
  var rainElem = document.getElementById("hud-weather-rain");

  if (iconElem) iconElem.textContent = weather.icon;
  if (sumElem) sumElem.textContent = venueName + ": " + weather.temp + ", Wind " + weather.wind;
  if (rainElem) rainElem.textContent = weather.rain;
}

// ========================================================
// SECTION 6: 3 SURFACE THEMES + 10 HISTORIC SAFC STRIPS
// ========================================================

var SAFC_KIT_THEMES = {
  "1990-vaux-home": { name: "1990 Vaux Home", c1: "#dc2626", c2: "#ffffff", c3: "#f59e0b", primaryFg: "#ffffff", goldFg: "#0f172a", inkDark: "#f87171", inkLight: "#b91c1c", glassTint: "220, 38, 38", glassAccent: "245, 158, 11" },
  "1990-vaux-away": { name: "1990 Vaux Away", c1: "#2563eb", c2: "#ffffff", c3: "#dc2626", primaryFg: "#ffffff", goldFg: "#ffffff", inkDark: "#60a5fa", inkLight: "#1d4ed8", glassTint: "37, 99, 235", glassAccent: "220, 38, 38" },
  "1986-patrick-away": { name: "1986 Patrick Away", c1: "#eab308", c2: "#0f172a", c3: "#facc15", primaryFg: "#0f172a", goldFg: "#0f172a", inkDark: "#facc15", inkLight: "#a16207", glassTint: "234, 179, 8", glassAccent: "250, 204, 21" },
  "1992-fa-cup-away": { name: "1992 FA Cup Final Away", c1: "#0d9488", c2: "#be123c", c3: "#f43f5e", primaryFg: "#ffffff", goldFg: "#ffffff", inkDark: "#2dd4bf", inkLight: "#0f766e", glassTint: "13, 148, 136", glassAccent: "244, 63, 94" },
  "1994-avec-gk": { name: "1994 Avec Goalkeeper", c1: "#a3e635", c2: "#1d4ed8", c3: "#38bdf8", primaryFg: "#0f172a", goldFg: "#0f172a", inkDark: "#bef264", inkLight: "#3f6212", glassTint: "132, 204, 22", glassAccent: "56, 189, 248" },
  "1998-lambtons-away": { name: "1998 Lambton's Away", c1: "#1e3a8a", c2: "#d97706", c3: "#f59e0b", primaryFg: "#ffffff", goldFg: "#0f172a", inkDark: "#fbbf24", inkLight: "#1e3a8a", glassTint: "30, 58, 138", glassAccent: "245, 158, 11" },
  "2000-reg-vardy": { name: "2000 Reg Vardy Home", c1: "#b91c1c", c2: "#94a3b8", c3: "#f59e0b", primaryFg: "#ffffff", goldFg: "#0f172a", inkDark: "#f87171", inkLight: "#991b1b", glassTint: "185, 28, 28", glassAccent: "148, 163, 184" },
  "2023-stealth-third": { name: "2023 Stealth Third", c1: "#27272a", c2: "#84cc16", c3: "#a3e635", primaryFg: "#ffffff", goldFg: "#0f172a", inkDark: "#a3e635", inkLight: "#18181b", glassTint: "132, 204, 22", glassAccent: "163, 230, 53" },
  "2024-mining-heritage": { name: "2024 Mining Heritage", c1: "#1e293b", c2: "#06b6d4", c3: "#eab308", primaryFg: "#ffffff", goldFg: "#0f172a", inkDark: "#22d3ee", inkLight: "#0e7490", glassTint: "6, 182, 212", glassAccent: "234, 179, 8" },
  "2026-hummel-elvis": { name: "2026 Hummel Elvis Away", c1: "#ec4899", c2: "#18181b", c3: "#f472b6", primaryFg: "#ffffff", goldFg: "#0f172a", inkDark: "#f472b6", inkLight: "#be185d", glassTint: "236, 72, 153", glassAccent: "244, 114, 182" }
};
window.SAFC_KIT_THEMES = SAFC_KIT_THEMES;

window.setSurfaceTheme = function(mode, skipSave) {
  var validModes = ["light", "dark", "glass"];
  var resolved = validModes.indexOf(mode) !== -1 ? mode : "dark";
  var root = document.documentElement;
  if (root && typeof root.setAttribute === "function") {
    root.setAttribute("data-theme", resolved);
  }

  validModes.forEach(function(m) {
    var btn = document.getElementById("btn-surface-" + m);
    if (btn) {
      btn.classList.toggle("active", m === resolved);
      btn.setAttribute("aria-pressed", m === resolved ? "true" : "false");
    }
  });

  var metaTheme = document.querySelector("meta[name='theme-color']");
  if (metaTheme) {
    metaTheme.setAttribute("content", resolved === "light" ? "#ffffff" : "#0b1120");
  }

  if (!skipSave) {
    try { localStorage.setItem("safc_surface_theme", resolved); } catch (e) {}
  }
  return resolved;
};

window.renderHistoricStripChips = function() {
  var grid = document.getElementById("strip-swatch-grid");
  if (!grid) return;
  var activeStrip = "1990-vaux-home";
  try {
    activeStrip = (document.documentElement && document.documentElement.getAttribute("data-strip"))
      || localStorage.getItem("safc_active_theme")
      || "1990-vaux-home";
  } catch (e) {}

  var html = "";
  Object.keys(SAFC_KIT_THEMES).forEach(function(key) {
    var t = SAFC_KIT_THEMES[key];
    var isActive = (key === activeStrip);
    html +=
      "<button type='button' class='strip-chip-btn" + (isActive ? " active" : "") + "' data-strip-key='" + key + "' onclick='window.handleThemeSelectChange(\"" + key + "\")'>" +
        "<span class='strip-chip-dots'>" +
          "<span class='strip-chip-dot' style='background:" + t.c1 + ";'></span>" +
          "<span class='strip-chip-dot' style='background:" + t.c2 + ";'></span>" +
          "<span class='strip-chip-dot' style='background:" + t.c3 + ";'></span>" +
        "</span>" +
        "<span style='overflow:hidden; text-overflow:ellipsis; white-space:nowrap;'>" + t.name + "</span>" +
      "</button>";
  });
  grid.innerHTML = html;
};

window.applyTheme = function(themeKey) {
  var resolvedKey = SAFC_KIT_THEMES[themeKey] ? themeKey : "1990-vaux-home";
  var theme = SAFC_KIT_THEMES[resolvedKey];
  var root = document.documentElement;

  if (root && typeof root.setAttribute === "function") {
    root.setAttribute("data-strip", resolvedKey);
  }
  if (root && root.style && typeof root.style.setProperty === "function") {
    root.style.setProperty("--safc-red", theme.c1);
    root.style.setProperty("--safc-accent", theme.c2);
    root.style.setProperty("--safc-gold", theme.c3);
    root.style.setProperty("--strip-primary-fg", theme.primaryFg);
    root.style.setProperty("--strip-gold-fg", theme.goldFg);
    root.style.setProperty("--strip-accent-ink", theme.inkDark);
    root.style.setProperty("--strip-accent-ink-light", theme.inkLight);
    root.style.setProperty("--strip-glass-tint", theme.glassTint);
    root.style.setProperty("--strip-glass-accent", theme.glassAccent);
  }

  var sel = document.getElementById("theme-kit-select");
  if (sel) sel.value = resolvedKey;

  var s1 = document.getElementById("swatch-c1");
  var s2 = document.getElementById("swatch-c2");
  var s3 = document.getElementById("swatch-c3");
  var badgeLabel = document.getElementById("theme-badge-label");

  if (s1) s1.style.background = theme.c1;
  if (s2) s2.style.background = theme.c2;
  if (s3) s3.style.background = theme.c3;
  if (badgeLabel) badgeLabel.textContent = theme.name;

  try { localStorage.setItem("safc_active_theme", resolvedKey); } catch (e) {}
  window.renderHistoricStripChips();
};

window.handleThemeSelectChange = function(themeKey) {
  window.applyTheme(themeKey);
};

window.toggleHighContrastMode = function(isEnabled) {
  var root = document.documentElement;
  if (root && typeof root.setAttribute === "function") {
    root.setAttribute("data-high-contrast", isEnabled ? "true" : "false");
  }
  var styleTag = document.getElementById("outdoor-contrast-style");
  if (styleTag) styleTag.remove();
  try { localStorage.setItem("safc_high_contrast", isEnabled ? "1" : "0"); } catch (e) {}
};

window.saveDisplayPreferences = function() {
  var showNick = document.getElementById("pref-public-nickname");
  var alerts = document.getElementById("pref-notifications");
  try {
    localStorage.setItem("safc_display_prefs", JSON.stringify({
      showNickname: showNick ? showNick.checked : true,
      notifications: alerts ? alerts.checked : true
    }));
  } catch (e) {}
};

window.restoreThemePreferences = function() {
  try {
    var savedSurface = localStorage.getItem("safc_surface_theme");
    if (savedSurface !== "light" && savedSurface !== "dark" && savedSurface !== "glass") {
      var prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
      window.setSurfaceTheme(prefersLight ? "light" : "dark", true);
    } else {
      window.setSurfaceTheme(savedSurface, true);
    }

    var savedTheme = localStorage.getItem("safc_active_theme") || "1990-vaux-home";
    window.applyTheme(savedTheme);

    var savedContrast = localStorage.getItem("safc_high_contrast") === "1";
    var cb = document.getElementById("pref-high-contrast");
    if (cb) { cb.checked = savedContrast; window.toggleHighContrastMode(savedContrast); }
  } catch (e) {}
};

window.restoreThemePreferences();

// ========================================================
// COMPREHENSIVE APP SETTINGS, ACCESSIBILITY, SECURITY & GDPR
// ========================================================

function getMemberExtendedSettingsKey() {
  var cur = (appState && appState.currentUser && appState.currentUser.memberNo)
    ? appState.currentUser.memberNo
    : "DEFAULT";
  return "safc_ext_settings_" + cur;
}

window.getExtendedSettings = function() {
  var defaults = {
    reduceMotion: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    colorblindSafe: false,
    manifestDisplay: "nickname", // "nickname" | "fullname" | "initials"
    dmPrivacy: "all",            // "all" | "fnf" | "committee"
    notifTravelUrgent: true,
    notifAwayTickets: true,
    notifFundraiser: true,
    notifComms: true,
    confirmWalletSpend: true,
    biometricUnlock: false,
    securityPin: ""
  };
  try {
    var saved = JSON.parse(localStorage.getItem(getMemberExtendedSettingsKey()) || "{}");
    for (var k in saved) {
      if (saved.hasOwnProperty(k)) defaults[k] = saved[k];
    }
  } catch (e) {}
  return defaults;
};

window.saveExtendedSettingsObject = function(cfg) {
  try {
    localStorage.setItem(getMemberExtendedSettingsKey(), JSON.stringify(cfg));
  } catch (e) {}
};

// Format a member's name on public manifests/grids according to their GDPR privacy preference
window.formatPublicManifestName = function(rawName) {
  if (!rawName) return "Member";
  var userObj = (appState.users || []).find(function(u) {
    return u.name && u.name.toLowerCase() === rawName.toLowerCase();
  });
  var curUser = getCurrentUserRecord();
  var cfg = window.getExtendedSettings();

  var mode = (userObj && userObj.manifestDisplay)
    ? userObj.manifestDisplay
    : ((curUser && curUser.name.toLowerCase() === rawName.toLowerCase()) ? cfg.manifestDisplay : "nickname");

  if (mode === "initials") {
    var parts = rawName.trim().split(/\s+/);
    if (parts.length > 1) {
      return parts[0].charAt(0).toUpperCase() + ". " + parts[parts.length - 1];
    }
    return rawName;
  }
  if (mode === "nickname" && userObj && userObj.nickname) {
    return userObj.nickname + " (" + rawName.split(" ")[0] + ")";
  }
  return rawName;
};

window.syncSettingsDrawerUI = function() {
  var user = getCurrentUserRecord();
  var isU18 = (typeof isMemberUnder18 === "function") ? isMemberUnder18(user) : false;
  var cfg = window.getExtendedSettings();

  var rmEl = document.getElementById("pref-reduce-motion");
  var cbEl = document.getElementById("pref-colorblind-safe");
  var manEl = document.getElementById("pref-manifest-display");
  var dmEl = document.getElementById("pref-dm-privacy");
  var u18Note = document.getElementById("u18-dm-safeguard-note");

  if (rmEl) rmEl.checked = !!cfg.reduceMotion;
  if (cbEl) cbEl.checked = !!cfg.colorblindSafe;
  if (manEl) manEl.value = cfg.manifestDisplay || "nickname";

  if (dmEl) {
    if (isU18) {
      dmEl.value = "committee";
      dmEl.disabled = true;
      if (u18Note) u18Note.style.display = "block";
    } else {
      dmEl.disabled = false;
      dmEl.value = cfg.dmPrivacy || "all";
      if (u18Note) u18Note.style.display = "none";
    }
  }

  // Notification toggles
  var nTravel = document.getElementById("notif-travel-urgent");
  var nAway = document.getElementById("notif-away-tickets");
  var nFund = document.getElementById("notif-fundraiser");
  var nComms = document.getElementById("notif-comms");
  if (nTravel) nTravel.checked = cfg.notifTravelUrgent !== false;
  if (nAway) nAway.checked = cfg.notifAwayTickets !== false;
  if (nFund) nFund.checked = cfg.notifFundraiser !== false;
  if (nComms) nComms.checked = cfg.notifComms !== false;

  // Push Permission Badge
  var pushBadge = document.getElementById("push-permission-badge");
  var pushBtn = document.getElementById("btn-enable-browser-push");
  if ("Notification" in window) {
    var perm = Notification.permission;
    if (pushBadge) {
      pushBadge.textContent = perm === "granted" ? "✓ Active" : (perm === "denied" ? "Blocked" : "Not Enabled");
      pushBadge.className = perm === "granted" ? "badge-gold" : "badge-red";
    }
    if (pushBtn) pushBtn.style.display = perm === "granted" ? "none" : "block";
  } else {
    if (pushBadge) pushBadge.textContent = "In-App Alerts Only";
    if (pushBtn) pushBtn.style.display = "none";
  }

  // Security & Wallet Protection
  var wGuard = document.getElementById("pref-confirm-wallet-spend");
  var bioEl = document.getElementById("pref-biometric-unlock");
  var pinBadge = document.getElementById("security-pin-status-badge");
  var clearPinBtn = document.getElementById("btn-clear-pin");
  var walletGuardBox = document.getElementById("settings-wallet-guard-box");

  if (wGuard) wGuard.checked = cfg.confirmWalletSpend !== false;
  if (bioEl) bioEl.checked = !!cfg.biometricUnlock;
  if (walletGuardBox) walletGuardBox.style.display = isU18 ? "none" : "block";

  if (pinBadge) {
    var hasPin = cfg.securityPin && cfg.securityPin.length === 4;
    pinBadge.textContent = hasPin ? "🔒 PIN Active" : "No PIN Set";
    if (clearPinBtn) clearPinBtn.style.display = hasPin ? "inline-flex" : "none";
  }

  // Apply DOM Accessibility Attributes
  if (cfg.reduceMotion) document.documentElement.setAttribute("data-reduce-motion", "true");
  else document.documentElement.removeAttribute("data-reduce-motion");

  if (cfg.colorblindSafe) document.documentElement.setAttribute("data-colorblind-safe", "true");
  else document.documentElement.removeAttribute("data-colorblind-safe");
};

window.updateExtendedSettings = function() {
  var cfg = window.getExtendedSettings();

  var rmEl = document.getElementById("pref-reduce-motion");
  var cbEl = document.getElementById("pref-colorblind-safe");
  var manEl = document.getElementById("pref-manifest-display");
  var dmEl = document.getElementById("pref-dm-privacy");
  var nTravel = document.getElementById("notif-travel-urgent");
  var nAway = document.getElementById("notif-away-tickets");
  var nFund = document.getElementById("notif-fundraiser");
  var nComms = document.getElementById("notif-comms");
  var wGuard = document.getElementById("pref-confirm-wallet-spend");

  if (rmEl) cfg.reduceMotion = rmEl.checked;
  if (cbEl) cfg.colorblindSafe = cbEl.checked;
  if (manEl) cfg.manifestDisplay = manEl.value;
  if (dmEl && !dmEl.disabled) cfg.dmPrivacy = dmEl.value;

  if (nTravel) cfg.notifTravelUrgent = nTravel.checked;
  if (nAway) cfg.notifAwayTickets = nAway.checked;
  if (nFund) cfg.notifFundraiser = nFund.checked;
  if (nComms) cfg.notifComms = nComms.checked;
  if (wGuard) cfg.confirmWalletSpend = wGuard.checked;

  // Keep legacy checkboxes in sync
  var legacyNick = document.getElementById("pref-public-nickname");
  if (legacyNick) legacyNick.checked = (cfg.manifestDisplay === "nickname");

  var legacyNotif = document.getElementById("pref-notifications");
  if (legacyNotif) {
    legacyNotif.checked = (cfg.notifTravelUrgent || cfg.notifAwayTickets || cfg.notifFundraiser || cfg.notifComms);
  }
  
  var curUser = getCurrentUserRecord();
  if (curUser) {
    curUser.manifestDisplay = cfg.manifestDisplay;
    curUser.dmPrivacy = cfg.dmPrivacy;
    saveState();
  }

  window.saveExtendedSettingsObject(cfg);
  window.syncSettingsDrawerUI();
  if (typeof window.saveDisplayPreferences === "function") window.saveDisplayPreferences();
};

window.PUSH_PREF_MAP = {
  homeBusOpenClose: "notif-home-bus-open",
  busConfirmed: "notif-bus-confirmed",
  awayOpenClose: "notif-away-open",
  awayAllocated: "notif-away-allocated",
  awayUnsuccessful: "notif-away-unsuccessful",
  fundraiser: "notif-fundraiser",
  duesAndWallet: "notif-dues-wallet",
  fnfSafeguarding: "notif-fnf-safeguarding",
  privateDms: "notif-private-dms",
  helpdeskReplies: "notif-helpdesk-replies",
  branchBroadcasts: "notif-broadcasts",
  urgentMessages: "notif-urgent"
};

window.syncPushPrefsToSupabase = async function() {
  var prefs = {};
  Object.keys(window.PUSH_PREF_MAP).forEach(function(channel) {
    var el = document.getElementById(window.PUSH_PREF_MAP[channel]);
    prefs[channel] = el ? el.checked : true;
  });

  localStorage.setItem("coxhoe_push_prefs_v1", JSON.stringify(prefs));

  if (typeof sbClient !== "undefined" && appState.currentUser) {
    try {
      await sbClient
        .from("push_subscriptions")
        .update({ prefs: prefs })
        .eq("member_name", appState.currentUser.name);
    } catch (err) {
      console.warn("Could not sync push prefs to Supabase:", err);
    }
  }
};

window.loadPushPrefsToUI = function() {
  var saved = null;
  try {
    saved = JSON.parse(localStorage.getItem("coxhoe_push_prefs_v1"));
  } catch (e) {}
  if (!saved) return;

  Object.keys(window.PUSH_PREF_MAP).forEach(function(channel) {
    var el = document.getElementById(window.PUSH_PREF_MAP[channel]);
    if (el && typeof saved[channel] === "boolean") {
      el.checked = saved[channel];
    }
  });
};

window.openSettingsDrawer = function() {
  window.syncSettingsDrawerUI();
  var drawer = document.getElementById("settings-drawer");
  if (drawer) {
    drawer.style.display = "flex";
    drawer.classList.remove("hidden");
    var scroller = drawer.querySelector ? drawer.querySelector(".drawer-content") : null;
    if (scroller) scroller.scrollTop = 0;
  }
  window.syncBodyScrollLock();
  window.loadPushPrefsToUI();
};

window.closeSettingsDrawer = function() {
  var drawer = document.getElementById("settings-drawer");
  if (drawer) {
    drawer.style.display = "none";
    drawer.classList.add("hidden");
  }
  window.syncBodyScrollLock();
};

window.setAppUISize = function(sizeKey, opts) {
  var valid = ["small", "medium", "large"];
  var chosen = valid.indexOf(sizeKey) !== -1 ? sizeKey : "medium";

  document.documentElement.setAttribute("data-font-size", chosen);
  document.documentElement.setAttribute("data-ui-size", chosen);

  var label = chosen.charAt(0).toUpperCase() + chosen.slice(1);
  var badge = document.getElementById("ui-size-badge");
  if (badge) badge.textContent = label;

  var autosaveNote = document.getElementById("ui-size-autosave-note");
  if (autosaveNote) {
    autosaveNote.textContent = (opts && opts.isInit)
      ? "✓ Saved automatically"
      : ("✓ Saved automatically (" + label + ")");
  }

  var summaryPill = document.getElementById("settings-summary-pill");
  if (summaryPill) {
    var themeBadge = document.getElementById("theme-badge-label");
    var tName = themeBadge ? themeBadge.textContent : "Theme";
    summaryPill.textContent = label + " • " + tName + " ➔";
  }

  valid.forEach(function(key) {
    var btn = document.getElementById("size-btn-" + key);
    if (btn) {
      var isSelected = (key === chosen);
      if (isSelected) btn.classList.add("active");
      else btn.classList.remove("active");
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
    }
  });

  try {
    localStorage.setItem("safc_font_size", chosen);
    localStorage.setItem("safc_ui_size", chosen);
  } catch (e) {}

  try {
    if (typeof window.getExtendedSettings === "function" && typeof window.saveExtendedSettingsObject === "function") {
      var cfg = window.getExtendedSettings();
      if (cfg && cfg.fontSize !== chosen) {
        cfg.fontSize = chosen;
        window.saveExtendedSettingsObject(cfg);
      }
    }
  } catch (e) {}
};

// ========================================================
// LIVE PUSH NOTIFICATION & IN-APP TOAST DISPATCHER
// ========================================================

// Show a clickable matchday alert banner at the top of the screen
window.showInAppNotificationToast = function(title, body, targetTab) {
  var existing = document.getElementById("safc-live-toast-banner");
  if (existing) existing.remove();

  var toast = document.createElement("div");
  toast.id = "safc-live-toast-banner";
  toast.style.cssText =
    "position:fixed; top:12px; left:50%; transform:translateX(-50%); width:calc(100% - 24px); max-width:456px; " +
    "background:linear-gradient(135deg, #1e293b 0%, #0f172a 100%); border:1.5px solid var(--safc-gold); " +
    "border-left:5px solid var(--safc-red); border-radius:10px; padding:12px 14px; color:#fff; " +
    "z-index:2000000; box-shadow:0 10px 25px rgba(0,0,0,0.85); cursor:pointer; display:flex; justify-content:space-between; align-items:flex-start; gap:10px;";

  toast.innerHTML =
    "<div style='flex:1;'>" +
      "<div style='font-size:0.75rem; font-weight:800; color:var(--safc-gold); text-transform:uppercase; letter-spacing:0.5px;'>🔔 " + title + "</div>" +
      "<div style='font-size:0.875rem; color:#f8fafc; margin-top:3px; line-height:1.4;'>" + body + "</div>" +
    "</div>" +
    "<button type='button' style='background:transparent; border:none; color:#94a3b8; font-size:0.95rem; font-weight:800; cursor:pointer; padding:0 4px;' onclick='event.stopPropagation(); this.parentElement.remove();'>✕</button>";

  toast.onclick = function() {
    toast.remove();
    if (targetTab) {
      window.closeSettingsDrawer();
      window.closeAdminDrawer();
      var navMap = {
        "view-hud": "nav-home",
        "view-travel": "nav-travel",
        "view-fundraising": "nav-fundraiser",
        "view-comms": "nav-comms",
        "view-profile": "nav-profile"
      };
      var navBtn = document.getElementById(navMap[targetTab]);
      window.switchTab(targetTab, navBtn);
    }
  };

  document.body.appendChild(toast);
  setTimeout(function() {
    if (toast && toast.parentElement) toast.remove();
  }, 6000);
};

// Central Dispatcher: Checks member's granular channel settings before sending
window.dispatchClubNotification = function(channelKey, title, body, targetTab) {
  var cfg = window.getExtendedSettings();

  if (channelKey === "travel" && cfg.notifTravelUrgent === false) return;
  if (channelKey === "away" && cfg.notifAwayTickets === false) return;
  if (channelKey === "fundraiser" && cfg.notifFundraiser === false) return;
  if (channelKey === "comms" && cfg.notifComms === false) return;

  // 1. Always show the in-app matchday toast banner
  window.showInAppNotificationToast(title, body, targetTab);

  // 2. Also fire native OS/Browser Push Notification if granted
  if ("Notification" in window && Notification.permission === "granted") {
    var options = {
      body: body,
      icon: "./icon-192.png",
      badge: "./icon-192.png",
      vibrate: [150, 75, 150],
      data: { targetTab: targetTab || "view-hud" }
    };

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistration().then(function(reg) {
        if (reg && typeof reg.showNotification === "function") {
          reg.showNotification(title, options);
        } else {
          try { new Notification(title, options); } catch (e) {}
        }
      }).catch(function() {
        try { new Notification(title, options); } catch (e) {}
      });
    } else {
      try { new Notification(title, options); } catch (e) {}
    }
  }
};

// Listen for notification clicks & live push events routed from sw.js
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", function(event) {
    if (!event || !event.data) return;
    if (event.data.type === "OPEN_TAB_FROM_NOTIFICATION" && event.data.targetTab) {
      window.closeSettingsDrawer();
      window.closeAdminDrawer();
      window.switchTab(event.data.targetTab);
      if (event.data.targetTab === "view-comms" && typeof window.refreshActiveDMThreadNow === "function") {
        window.refreshActiveDMThreadNow({ forceCloudPull: true });
      }
      return;
    }
    if (event.data.type === "PUSH_RECEIVED" || event.data.type === "DM_PUSH_RECEIVED") {
      var isDmPush =
        event.data.channel === "privateDms" ||
        event.data.targetTab === "view-comms" ||
        /Message from/i.test(String(event.data.title || ""));
      if (isDmPush && typeof window.handleIncomingDirectMessageEvent === "function") {
        window.handleIncomingDirectMessageEvent(event.data);
      } else if (typeof window.pullMasterStateFromCloud === "function") {
        window.pullMasterStateFromCloud();
      }
    }
  });
}

var VAPID_PUBLIC_KEY = "BBGs2aXdyRK4J1BS9nzmb8S4x9wufMwV35YcyH4DbXN-rPL4wLovnh8X_uPN7LgWkPmhF7k-5ZhYv_UXzsLY9aI";

function urlBase64ToUint8Array(base64String) {
  var padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  var base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  var rawData = window.atob(base64);
  var outputArray = new Uint8Array(rawData.length);
  for (var i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

window.registerDeviceForBackgroundPush = async function(showStatusAlert) {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !sbClient) {
    if (showStatusAlert) alert("Push not supported in this browser.");
    return;
  }
  if (!VAPID_PUBLIC_KEY || VAPID_PUBLIC_KEY.indexOf("PASTE_") === 0) {
    if (showStatusAlert) alert("VAPID_PUBLIC_KEY is still the placeholder in app.js.");
    return;
  }
  if (Notification.permission !== "granted") {
    if (showStatusAlert) alert("Notification permission is: " + Notification.permission);
    return;
  }

  try {
    var reg = await navigator.serviceWorker.ready;
    var sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY.trim())
      });
    }
    var subJson = sub.toJSON();
    var user = getCurrentUserRecord();
    if (subJson && subJson.endpoint && subJson.keys) {
      var res = await sbClient.from("push_subscriptions").upsert([{
        club_id: window.ACTIVE_CLUB_ID,
        member_no: user ? user.memberNo : null,
        member_name: user ? user.name : null,
        endpoint: subJson.endpoint,
        p256dh: subJson.keys.p256dh,
        auth: subJson.keys.auth,
        updated_at: new Date().toISOString()
      }], { onConflict: "endpoint" });

      if (res.error) {
        console.error("Supabase push_subscriptions error:", res.error);
        if (showStatusAlert) alert("Supabase Save Error: " + res.error.message);
      } else if (showStatusAlert) {
        alert("✓ Device registered for background push as: " + (user ? user.name : "Unknown"));
      }
    }
  } catch (e) {
    console.error("Background push registration error:", e);
    if (showStatusAlert) alert("Push Register Error: " + (e.message || e));
  }
};

window.sendBackgroundPushNotification = async function(opts) {
  if (!opts) return false;
  if (!sbClient || !sbClient.functions || typeof sbClient.functions.invoke !== "function") {
    console.error("Background push notification skipped: Supabase client/functions unavailable.", opts);
    return false;
  }
  try {
    var res = await sbClient.functions.invoke("send-push", {
      body: {
        clubId: window.ACTIVE_CLUB_ID,
        title: opts.title || "Coxhoe Branch SAFC",
        body: opts.body || "",
        targetTab: opts.targetTab || "view-hud",
        targetMemberName: opts.targetMemberName || null,
        excludeMemberName: opts.excludeMemberName || null,
        channel: opts.channel || null
      }
    });
    if (res && res.error) {
      console.error("Background push notification error:", res.error, opts);
      return false;
    }
    return true;
  } catch (e) {
    console.error("Background push notification failed:", e, opts);
    return false;
  }
};

// Browser Push Notification Permission Request
window.requestBrowserPushPermission = function() {
  if (!("Notification" in window)) {
    window.showInAppNotificationToast("In-App Alerts Active", "Your browser uses in-app matchday banners for club alerts.", "view-hud");
    return;
  }
  Notification.requestPermission().then(function(permission) {
    window.syncSettingsDrawerUI();
    if (permission === "granted") {
      window.registerDeviceForBackgroundPush();
      window.dispatchClubNotification(
        "travel",
        "Coxhoe Branch SAFC",
        "Push notifications are now active for your selected matchday channels!",
        "view-hud"
      );
    } else {
      alert("Browser push permission was not granted. You will still receive live in-app matchday banners.");
    }
  });
};

window.sendTestClubNotification = function() {
  window.registerDeviceForBackgroundPush(true);
  window.dispatchClubNotification(
    "travel",
    "Coxhoe Branch Matchday Alert",
    "Test successful! Coach, ticket, fundraiser & chat alerts are working.",
    "view-travel"
  );
};

// Automatically wire live notifications into Admin & Comms events
(function attachLiveNotificationHooks() {
    // 2. Away Ticket Allocations -> 'away' channel
  var origToggleAway = window.toggleAwayAllocation;
  if (typeof origToggleAway === "function") {
    window.toggleAwayAllocation = function(fixtureId, memberName) {
      origToggleAway.apply(this, arguments);
      var reg = (appState.awayRegistrations || []).find(function(r) {
        return r.fixtureId === fixtureId && r.memberName === memberName;
      });
      var fix = (appState.awayFixtures || []).find(function(f) { return f.id === fixtureId; });
      if (reg && reg.allocated && fix) {
        window.dispatchClubNotification(
          "away",
          "🎟️ Away Ticket Allocated!",
          memberName + " has been allocated away ticket(s) for " + fix.opponent + " (A) on " + fix.date + ".",
          "view-travel"
        );
      }
    };
  }

  // 3. Scratch Card Winner Draw -> 'fundraiser' channel
  var origDrawCard = window.adminDrawFootballCardWinner;
  if (typeof origDrawCard === "function") {
    window.adminDrawFootballCardWinner = function() {
      var prevStatus = appState.activeCardMeta ? appState.activeCardMeta.status : "active";
      origDrawCard.apply(this, arguments);
      var meta = appState.activeCardMeta || {};
      if (prevStatus === "active" && meta.status === "completed" && meta.winnerTeam) {
        window.dispatchClubNotification(
          "fundraiser",
          "🏆 Scratch Card Winner: " + meta.winnerTeam,
          meta.winnerMember + " won £" + Number(meta.winnerPrize || 0).toFixed(2) + " on the Matchday Football Card!",
          "view-fundraising"
        );
      }
    };
  }
})();

// 4-Digit Security PIN & Real WebAuthn Biometric Enrollment
window.saveMemberSecurityPin = async function() {
  var input = document.getElementById("settings-pin-input");
  var val = input ? input.value.trim() : "";
  if (!/^\d{4}$/.test(val)) {
    alert("Please enter an exact 4-digit numeric PIN (e.g. 1973).");
    return;
  }
  var cfg = window.getExtendedSettings();
  cfg.securityPin = val;
  window.saveExtendedSettingsObject(cfg);

  var user = getCurrentUserRecord();
  if (user) {
    user.securityPin = val;
    saveState();
    await window.syncMemberRecordToSupabase(user);
  }

  if (input) input.value = "";
  window.syncSettingsDrawerUI();
  window.renderLoginScreenState();
  alert("✓ 4-Digit Security & Wallet PIN saved and synced to your cloud account!");
};

window.clearMemberSecurityPin = async function() {
  var cfg = window.getExtendedSettings();
  var user = getCurrentUserRecord();
  var activePin = (user && user.securityPin) ? user.securityPin : cfg.securityPin;

  if (activePin) {
    var check = prompt("Enter your current 4-digit PIN to remove it:");
    if (check !== activePin) {
      alert("Incorrect PIN.");
      return;
    }
  }
  cfg.securityPin = "";
  window.saveExtendedSettingsObject(cfg);

  if (user) {
    user.securityPin = "";
    saveState();
    await window.syncMemberRecordToSupabase(user);
  }

  window.syncSettingsDrawerUI();
  window.renderLoginScreenState();
  alert("✓ Security PIN removed.");
};

window.toggleBiometricEnrollment = async function(enabled) {
  var cfg = window.getExtendedSettings();
  var user = getCurrentUserRecord();
  var bioEl = document.getElementById("pref-biometric-unlock");

  if (!enabled) {
    cfg.biometricUnlock = false;
    window.saveExtendedSettingsObject(cfg);
    window.renderLoginScreenState();
    return;
  }

  if (!window.PublicKeyCredential || !navigator.credentials || typeof navigator.credentials.create !== "function") {
    alert("⚠️ Biometric Passkeys (Face ID / Touch ID / Fingerprint) are not available in this browser or embedded preview window. Open your live Netlify HTTPS link directly on your phone or computer browser to enroll hardware biometrics.");
    if (bioEl) bioEl.checked = false;
    return;
  }

  try {
    var challenge = new Uint8Array(32);
    window.crypto.getRandomValues(challenge);

    var userIdBytes = new Uint8Array(16);
    var seedStr = (user && user.memberNo) ? user.memberNo : "COX-084";
    for (var i = 0; i < seedStr.length && i < 16; i++) {
      userIdBytes[i] = seedStr.charCodeAt(i);
    }

    var credential = await navigator.credentials.create({
      publicKey: {
        challenge: challenge,
        rp: {
          name: (appState.clubIdentity && appState.clubIdentity.clubName) ? appState.clubIdentity.clubName : "Coxhoe Branch SAFC"
        },
        user: {
          id: userIdBytes,
          name: (user && user.email) ? user.email : ((user ? user.memberNo : "member") + "@coxhoesafc.co.uk"),
          displayName: user ? user.name : "Branch Member"
        },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },   // ES256
          { type: "public-key", alg: -257 }  // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
          residentKey: "preferred"
        },
        timeout: 60000
      }
    });

    if (credential && credential.rawId) {
      var credIdBase64 = bufferToBase64Url(credential.rawId);
      cfg.biometricUnlock = true;
      cfg.biometricCredId = credIdBase64;
      window.saveExtendedSettingsObject(cfg);

      if (user) {
        user.biometricCredId = credIdBase64;
        saveState();
        await window.syncMemberRecordToSupabase(user);
      }

      window.syncSettingsDrawerUI();
      window.renderLoginScreenState();
      alert("🧬 Hardware Biometric Passkey enrolled! You can now unlock the app with your fingerprint or Face ID on the Sign-In screen.");
    }
  } catch (err) {
    console.warn("WebAuthn biometric enrollment error:", err);
    cfg.biometricUnlock = false;
    window.saveExtendedSettingsObject(cfg);
    if (bioEl) bioEl.checked = false;
    alert("🧬 Biometric enrollment was cancelled or blocked by an embedded preview frame. Note: Hardware fingerprint/Face ID must be enrolled on your live HTTPS URL (not inside an iframe).");
  }
};

// Wallet Spend Protection Hook (Guards Coach Bookings & 40-Team Scratch Card)
window.verifyWalletSpendAuthorization = function(amount, itemDescription) {
  if (!amount || amount <= 0) return true;
  var cfg = window.getExtendedSettings();
  if (cfg.confirmWalletSpend === false) return true;

  if (cfg.securityPin && cfg.securityPin.length === 4) {
    var entered = prompt("🔐 Wallet Spend Protection\nConfirm £" + Number(amount).toFixed(2) + " for " + itemDescription + ".\n\nEnter your 4-digit PIN:");
    if (entered === null) return false;
    if (entered.trim() !== cfg.securityPin) {
      alert("❌ Incorrect PIN. Wallet transaction cancelled.");
      return false;
    }
    return true;
  }

  return confirm("💳 Confirm Wallet Spend\n\nDeduct £" + Number(amount).toFixed(2) + " from your branch wallet for:\n" + itemDescription + "?");
};

// UK GDPR: Right of Data Portability (Export JSON)
window.exportMyPersonalData = function() {
  var user = getCurrentUserRecord();
  var myBookings = (appState.bookings || []).filter(function(b) {
    return (b.name && b.name.indexOf(user.name) !== -1) || b.bookedBy === user.name;
  });
  var myAway = (appState.awayRegistrations || []).filter(function(r) {
    return r.memberName === user.name;
  });
  var myLedger = (appState.masterAuditTrail || []).filter(function(t) {
    return t.actor === user.name || t.target === user.name;
  });
  var myLinks = (appState.friendsAndFamily || []).filter(function(f) {
    return f.owner === user.name || f.targetName === user.name;
  });

  var exportPayload = {
    exportedAt: new Date().toISOString(),
    dataController: "Coxhoe Branch SAFC Supporters Club",
    memberProfile: user,
    preferences: window.getExtendedSettings(),
    friendsAndFamilyLinks: myLinks,
    coachBookings: myBookings,
    awayTicketApplications: myAway,
    financialLedger: myLedger
  };

  var blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: "application/json" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url;
  a.download = "coxhoe-safc-data-" + (user.memberNo || "member").toLowerCase() + ".json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

window.togglePrivacyNoticeBox = function() {
  var box = document.getElementById("gdpr-privacy-notice-box");
  if (box) {
    box.style.display = (box.style.display === "none") ? "block" : "none";
  }
};

// UK GDPR: Right to Erasure Request
window.requestAccountDeletion = function() {
  var user = getCurrentUserRecord();
  if ((user.balance || 0) > 0) {
    alert("⚠️ Active Wallet Balance (£" + user.balance.toFixed(2) + ")\n\nPlease spend or request a committee refund of your remaining £" + user.balance.toFixed(2) + " wallet balance before requesting account erasure.");
    return;
  }
  if (!confirm("🗑️ Request Account Erasure (UK GDPR)\n\nAre you sure you want to submit a formal request to erase your personal profile (" + user.name + ") from the Coxhoe Branch database?")) {
    return;
  }

  appState.helpdeskTickets.unshift({
    id: "GDPR-" + Date.now().toString().slice(-3),
    member: user.name,
    topic: "UK GDPR Account Erasure Request",
    status: "open",
    escalatedToGraham: true,
    created: new Date().toISOString().slice(0, 16).replace("T", " "),
    messages: [{
      id: "m-" + Date.now(),
      sender: user.name,
      time: "Now",
      text: "Formal UK GDPR Right to Erasure request submitted for member #" + user.memberNo + " (Wallet Balance: £0.00)."
    }],
    internalNotes: []
  });

  saveState();
  alert("✓ Your Account Erasure Request has been logged with the Branch Secretary (Committee Helpdesk). You will now be logged out.");
  window.closeSettingsDrawer();
  window.handleLogout();
};

// PWA Force Update & Cache Reset
window.forceRefreshAppCache = async function() {
  if (!confirm("🔄 Refresh App Cache & Check for Updates?\n\nThis will clear cached app files and reload the latest version from the server. Your bookings and member data will be preserved.")) {
    return;
  }
  try {
    if ("serviceWorker" in navigator) {
      var regs = await navigator.serviceWorker.getRegistrations();
      for (var i = 0; i < regs.length; i++) {
        await regs[i].unregister();
      }
    }
    if ("caches" in window) {
      var keys = await caches.keys();
      for (var j = 0; j < keys.length; j++) {
        await caches.delete(keys[j]);
      }
    }
  } catch (e) {}
  window.location.reload(true);
};

// Initialize UI Scale & Accessibility on startup
(function initAppSettingsOnBoot() {
  var savedSize = "medium";
  try {
    savedSize = localStorage.getItem("safc_font_size") || localStorage.getItem("safc_ui_size") || "medium";
  } catch (e) {}
  window.setAppUISize(savedSize, { isInit: true });
  window.syncSettingsDrawerUI();
})();

window.resumePendingRegistrationIfVerified = async function() {
  var rawDraft = null;
  try { rawDraft = localStorage.getItem("safc_pending_reg_draft"); } catch (e) {}
  if (!rawDraft || !sbClient || !sbClient.auth) return;

  try {
    var draft = JSON.parse(rawDraft);
    if (!draft || !draft.email) return;

    var sessionRes = await sbClient.auth.getSession();
    var sessionUser = (sessionRes && sessionRes.data && sessionRes.data.session) ? sessionRes.data.session.user : null;

    if (sessionUser && sessionUser.email && sessionUser.email.toLowerCase() === draft.email.toLowerCase()) {
      window.switchAuthMode("register");

      var setVal = function(id, val) {
        var el = document.getElementById(id);
        if (el && val) el.value = val;
      };
      setVal("reg-first-name", draft.firstName);
      setVal("reg-last-name", draft.lastName);
      setVal("reg-email", draft.email);
      setVal("reg-password", draft.password);
      setVal("reg-password-confirm", draft.password);
      setVal("reg-dob", draft.dob);
      setVal("reg-nickname", draft.nickname);
      setVal("reg-phone", draft.phone);
      setVal("reg-emergency-name", draft.emergencyName);
      setVal("reg-emergency-phone", draft.emergencyPhone);
      setVal("reg-guardian-code", draft.guardianCode);

      if (typeof window.checkRegistrationAge === "function") window.checkRegistrationAge();

      window._pendingEmailVerification = { email: draft.email, verified: true };

      var sendBtn = document.getElementById("btn-send-verify-code");
      if (sendBtn) {
        sendBtn.textContent = "✓ Email Verified";
        sendBtn.style.borderColor = "var(--green)";
        sendBtn.style.color = "var(--green)";
      }
      var verifyBox = document.getElementById("reg-email-verify-box");
      if (verifyBox) verifyBox.style.display = "none";

      alert("✓ Email Verified! Your registration details have been restored. Complete any remaining fields and tap 'Complete Registration & Sign In'.");
    }
  } catch (e) {
    console.warn("Draft resume check:", e);
  }
};

// --- BOOTSTRAP ON LOAD ---
window.onload = function() {
  window.applyClubIdentity();
  window.renderLoginScreenState();
  window.refreshAllViews();
  window.syncLiveSAFCFixtures();
  initSupabaseCloudSync();
  window.resumePendingRegistrationIfVerified();
};

window.togglePasswordVisibility = function(inputId, btn) {
  var el = document.getElementById(inputId);
  if (!el) return;
  var isHidden = (el.type === "password");
  el.type = isHidden ? "text" : "password";
  if (btn) btn.textContent = isHidden ? "🙈" : "👁️";
};
let games = [];
let currentIndex = 0;

const endpoints = {
  NBA: "https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/scoreboard"
};

// Fetch one league
async function fetchLeagueGames(league, url) {
  try {
    const res = await fetch(url);
    const data = await res.json();

    if (!data.events) return [];

    return data.events.map(event => {
      const comp = event.competitions[0];
      const competitors = comp.competitors;

      const away = competitors.find(c => c.homeAway === "away");
      const home = competitors.find(c => c.homeAway === "home");

      return {
        away: away.team.abbreviation,
        home: home.team.abbreviation,
        awayScore: away.score || 0,
        homeScore: home.score || 0,
        awayLogo: away.team.logo,
        homeLogo: home.team.logo,
        status: event.status.type.shortDetail,
        state: event.status.type.state, // pre, in, post
        league: league
      };
    });
  } catch (err) {
    console.error(`Error fetching ${league}:`, err);
    return [];
  }
}

// Fetch all leagues
async function fetchAllGames() {
  let allGames = [];

  for (const [league, url] of Object.entries(endpoints)) {
    const leagueGames = await fetchLeagueGames(league, url);
    allGames = allGames.concat(leagueGames);
  }

  // Sort like real tickers:
  // 1. Live games
  // 2. Upcoming
  // 3. Final
  allGames.sort((a, b) => {
    const order = { in: 0, pre: 1, post: 2 };
    return order[a.state] - order[b.state];
  });

  games = allGames;
  if (currentIndex >= games.length) {
    currentIndex = 0;
  }
}

// Display
function showGame() {
  if (games.length === 0) return;

  const game = games[currentIndex];

  document.getElementById("away-team").innerText = game.away;
  document.getElementById("home-team").innerText = game.home;

  document.getElementById("away-score").innerText = game.awayScore;
  document.getElementById("home-score").innerText = game.homeScore;

  document.getElementById("status").innerText = game.status;

  document.getElementById("away-logo").src = game.awayLogo;
  document.getElementById("home-logo").src = game.homeLogo;

  currentIndex = (currentIndex + 1) % games.length;
}

// Rotate every 10 seconds
setInterval(showGame, 10000);

// Refresh data every 60 seconds
fetchAllGames();
setInterval(fetchAllGames, 30000);

// Initial render
showGame();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js")
      .then(reg => console.log("Service Worker registered.", reg))
      .catch(err => console.log("Service Worker failed:", err));
  });
}
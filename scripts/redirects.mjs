/**
 * Replaces every HTML page in build/ with a redirect to meteostat.net/docs.
 *
 * GitHub Pages has no server-side redirects, so each page becomes a static stub
 * (meta refresh + canonical + JS, which also keeps query and hash). 404.html
 * catches all other URLs. Data files and feeds stay in place, since non-HTML
 * files can't redirect this way.
 *
 * The mapping mirrors src/seo/redirects.ts in meteostat/webapp.
 */
import fs from "node:fs";
import path from "node:path";

const BUILD = path.resolve(import.meta.dirname, "../build");
const SITE = "https://meteostat.net";

/** Pages whose path changed (other paths are kept below /docs) */
const PAGES = {
  "": "/docs",
  "/search": "/docs",
  "/markdown-page": "/docs",
  "/overview": "/docs",
  "/donate": "/donate",
  "/tags": "/docs/cookbook",
  "/cookbook": "/docs/cookbook",
  "/cookbook/python": "/docs/cookbook",
  "/cookbook/data": "/docs/cookbook",
  "/cookbook/python/location-input": "/docs/python/timeseries#location-input",
  "/cookbook/python/merging-time-series": "/docs/python/timeseries#merging",
  "/cookbook/python/dwd-climate-data": "/docs/cookbook/dwd-climate-data",
  "/cookbook/data/germany-tmax-heatmap":
    "/docs/cookbook/germany-temperature-heatmap",
  // VuePress-era paths
  "/guide": "/docs",
  "/sources": "/docs/providers",
  "/bulk": "/docs/data/bulk",
  "/bulk/hourly": "/docs/data/bulk/hourly",
  "/bulk/daily": "/docs/data/bulk/daily",
  "/bulk/monthly": "/docs/data/bulk/monthly",
  "/bulk/normals": "/docs/data/bulk",
  "/bulk/stations": "/docs/data/weather-stations",
  "/python/hourly": "/docs/python/timeseries/hourly",
  "/python/daily": "/docs/python/timeseries/daily",
  "/python/monthly": "/docs/python/timeseries/monthly",
  "/python/point": "/docs/python/points",
  "/python/api/hourly": "/docs/python/api/meteostat.hourly",
  "/python/api/daily": "/docs/python/api/meteostat.daily",
  "/python/api/monthly": "/docs/python/api/meteostat.monthly",
  "/python/api/normals": "/docs/python/api/meteostat.normals",
  "/python/api/point": "/docs/python/api/meteostat.Point",
  "/python/api/units": "/docs/python/api/meteostat.UnitSystem",
  "/python/api/stations": "/docs/python/api/meteostat.stations",
  "/python/api/stations/nearby": "/docs/python/api/meteostat.stations.nearby",
  "/python/api/stations/inventory":
    "/docs/python/api/meteostat.stations.inventory",
  "/python/api/timeseries": "/docs/python/api/meteostat.TimeSeries",
  "/python/api/timeseries/fetch": "/docs/python/api/meteostat.TimeSeries.fetch",
  "/python/api/timeseries/count": "/docs/python/api/meteostat.TimeSeries.count",
  "/python/api/timeseries/interpolate": "/docs/python/api/meteostat.interpolate",
};

const PREFIXES = [
  ["/tags/", "/docs/cookbook"],
  ["/python/api/normals/", "/docs/python/api/meteostat.normals"],
  ["/python/api/stations/", "/docs/python/api/meteostat.stations"],
  ["/python/api/timeseries/", "/docs/python/api/meteostat.TimeSeries"],
];

/** Also inlined into 404.html, so it may only use its arguments */
function resolveTarget(pathname, pages, prefixes) {
  const p = pathname
    .replace(/\/index\.html$/, "")
    .replace(/\.html$/, "")
    .replace(/\/+$/, "");
  if (Object.hasOwn(pages, p)) return pages[p];
  const prefix = prefixes.find(([from]) => p.startsWith(from));
  return prefix ? prefix[1] : `/docs${p}`;
}

function page({ canonical, refresh, script }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Meteostat Developers has moved</title>
<link rel="canonical" href="${canonical}">
<script>${script}</script>
${refresh}
</head>
<body><p>The Meteostat documentation has moved to <a href="${canonical}">${canonical}</a>.</p></body>
</html>
`;
}

// Keep the query; a hash in the target wins over the one in the URL
const GO = `var u=new URL(t);u.search=location.search;if(!u.hash)u.hash=location.hash;location.replace(u.href);`;

function stub(target) {
  const url = SITE + target;
  return page({
    canonical: url,
    refresh: `<meta http-equiv="refresh" content="0; url=${url}">`,
    script: `(function(){var t=${JSON.stringify(url)};${GO}})();`,
  });
}

function notFound() {
  const url = `${SITE}/docs`;
  return page({
    canonical: url,
    // Without JS the requested path is unknown, so fall back to the landing page
    refresh: `<noscript><meta http-equiv="refresh" content="0; url=${url}"></noscript>`,
    script: `${resolveTarget}
(function(){var t=${JSON.stringify(SITE)}+resolveTarget(location.pathname,${JSON.stringify(PAGES)},${JSON.stringify(PREFIXES)});${GO}})();`,
  });
}

const files = fs
  .readdirSync(BUILD, { recursive: true })
  .filter((file) => file.endsWith(".html"))
  .map((file) => `/${file.split(path.sep).join("/")}`);

const sources = new Set(files.filter((file) => file !== "/404.html"));
for (const from of Object.keys(PAGES)) {
  sources.add(from === "" ? "/index.html" : `${from}.html`);
}

for (const file of sources) {
  const out = path.join(BUILD, file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, stub(resolveTarget(file, PAGES, PREFIXES)));
}
fs.writeFileSync(path.join(BUILD, "404.html"), notFound());

console.log(`Wrote ${sources.size} redirects and 404.html`);

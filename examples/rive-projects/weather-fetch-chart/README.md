# weather-fetch-chart

Rive CLI project for the **Script Fetch** story
(`src/components/ScriptFetch.tsx`). Its output is
`public/weather_fetch_chart.riv`.

`main.as` is an AnimaScript layout. It calls `fetch()` to get the next 24
hours of London temperatures from [Open-Meteo](https://open-meteo.com) (free,
no API key), reads them with `parseJson`, and animates them as a bar chart:
grey bars while loading, bars springing up from cool to warm once the data
arrives, red bars if the request fails.

## Iterate

```sh
cd examples/rive-projects/weather-fetch-chart
rive . --allow-net                         # live preview; scripts need --allow-net to fetch
rive . --publish                           # writes build/weather_fetch_chart.riv
cp build/weather_fetch_chart.riv ../../public/
```

On the web, scripts can only fetch once the page allows the host:
`RuntimeLoader.setScriptFetch({ allowedHosts: ['api.open-meteo.com'] })`
(webgl2/webgpu builds only).

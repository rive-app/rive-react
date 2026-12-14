// Fetches the next 24 hours of temperatures for London from Open-Meteo
// (free, no API key, CORS enabled) and animates them as a bar chart:
// breathing grey bars while waiting, then bars spring up one after another,
// coloured cool-to-warm, with a line tracing their tops. Red bars on failure.
// Scripts only reach the network when the host allows it:
//   rive . --allow-net
// On the web: RuntimeLoader.setScriptFetch({ allowedHosts: ["api.open-meteo.com"] })
import { Color } from "rive/color";
import { Dynamic } from "rive/dynamic";
import { Context, Layout } from "rive/host";
import { parseJson } from "rive/json";
import { fetch } from "rive/net";
import { Paint, PaintStyle, StrokeCap, StrokeJoin } from "rive/paint";
import { Path } from "rive/path";
import { Renderer } from "rive/renderer";
import { Vector } from "rive/vector";

const URL =
    "https://api.open-meteo.com/v1/forecast" +
    "?latitude=51.51&longitude=-0.13&hourly=temperature_2m" +
    "&forecast_days=1&timezone=auto";

const BARS: i32 = 24;
const PAD: f64 = 32;
const GAP: f64 = 6;
const STAGGER: f64 = 0.05; // seconds between bars starting to grow
const GROW: f64 = 0.7; // seconds for one bar to grow

const COOL = Color.rgb(77, 163, 255);
const WARM = Color.rgb(255, 138, 61);
const IDLE = Color.rgb(70, 74, 84);
const FAILED = Color.rgb(200, 60, 50);

/** Reads hourly.temperature_2m from an Open-Meteo response, skipping nulls. */
function parseTemps(body: string): Array<f64> {
    let out = new Array<f64>();
    let json = parseJson(body);
    if (!json.ok) return out;
    let hourly = Dynamic.get(json.value, "hourly");
    let items = Dynamic.asArrayOrNull(Dynamic.get(hourly, "temperature_2m"));
    if (items == null) return out;
    for (let i = 0; i < items.length; i++) {
        let v = Dynamic.asNumberOrNull(items[i]);
        if (v != null) out.push(v.value);
    }
    return out;
}

function easeOutBack(t: f64): f64 {
    const c1: f64 = 1.70158;
    const c3: f64 = c1 + 1;
    let u = t - 1;
    return 1 + c3 * u * u * u + c1 * u * u;
}

function clamp01(t: f64): f64 {
    return Math.max(0, Math.min(1, t));
}

function rect(path: Path, x: f64, y: f64, w: f64, h: f64): void {
    path.reset();
    path.moveTo(Vector.xy(<f32>x, <f32>y));
    path.lineTo(Vector.xy(<f32>(x + w), <f32>y));
    path.lineTo(Vector.xy(<f32>(x + w), <f32>(y + h)));
    path.lineTo(Vector.xy(<f32>x, <f32>(y + h)));
    path.close();
}

export class WeatherChart extends Layout {
    temps: Array<f64> = new Array<f64>();
    minT: f64 = 0;
    maxT: f64 = 0;
    state: string = "loading"; // "loading" | "loaded" | "failed"
    clock: f64 = 0; // seconds since init
    shownAt: f64 = 0; // clock when the data arrived
    width: f64 = 0;
    height: f64 = 0;
    barPaths: Array<Path> = new Array<Path>();
    barPaints: Array<Paint> = new Array<Paint>();
    line: Path = new Path();
    linePaint: Paint = new Paint()
        ..style = PaintStyle.stroke
        ..thickness = 2
        ..join = StrokeJoin.round
        ..cap = StrokeCap.round
        ..color = Color.rgba(255, 255, 255, 200);
    baseline: Path = new Path();
    baselinePaint: Paint = new Paint()
        ..style = PaintStyle.stroke
        ..thickness = 1
        ..color = Color.rgb(60, 64, 72);

    override init(context: Context): bool {
        for (let i = 0; i < BARS; i++) {
            this.barPaths.push(new Path());
            this.barPaints.push(new Paint()..color = IDLE);
        }
        this.load();
        return true;
    }

    async load(): Promise<void> {
        let response = await fetch(URL).settled();
        if (!response.ok) {
            console.log("[weather] fetch failed: " + response.error);
            this.state = "failed";
            return;
        }
        let res = response.value;
        let body = await res.text().settled();
        let temps = body.ok && res.ok ? parseTemps(body.value) : new Array<f64>();
        if (temps.length == 0) {
            console.log("[weather] bad response: status " + res.status.toString());
            this.state = "failed";
            return;
        }
        let lo = temps[0];
        let hi = temps[0];
        for (let i = 0; i < temps.length; i++) {
            lo = Math.min(lo, temps[i]);
            hi = Math.max(hi, temps[i]);
        }
        this.temps = temps;
        this.minT = lo;
        this.maxT = hi;
        this.shownAt = this.clock;
        this.state = "loaded";
        console.log(
            "[weather] " + temps.length.toString() + " hourly temps, " +
            lo.toString() + ".." + hi.toString() + " C");
    }

    override resize(width: f64, height: f64, scale: f64): void {
        this.width = width;
        this.height = height;
    }

    override advance(seconds: f64): bool {
        this.clock += seconds;
        return true;
    }

    override draw(renderer: Renderer): void {
        let w = this.width;
        let h = this.height;
        let chartH = h - PAD * 2;
        let base = h - PAD;
        let barW = (w - PAD * 2 - GAP * <f64>(BARS - 1)) / <f64>BARS;

        this.baseline.reset();
        this.baseline.moveTo(Vector.xy(<f32>PAD, <f32>(base + 0.5)));
        this.baseline.lineTo(Vector.xy(<f32>(w - PAD), <f32>(base + 0.5)));
        renderer.drawPath(this.baseline, this.baselinePaint);

        let loaded = this.state == "loaded";
        let since = this.clock - this.shownAt;
        // Pad the range so the coolest hour still has a visible bar.
        let span = Math.max(this.maxT - this.minT, 1);
        let lo = this.minT - span * 0.25;

        this.line.reset();
        for (let i = 0; i < BARS; i++) {
            let fi = <f64>i;
            let x = PAD + fi * (barW + GAP);
            let frac: f64;
            let paint = this.barPaints[i];
            if (loaded && i < this.temps.length) {
                let temp = this.temps[i];
                let t = clamp01((since - fi * STAGGER) / GROW);
                let norm = (temp - lo) / (this.maxT - lo);
                // A small travelling wave once everything has landed.
                let settled = clamp01(since - <f64>BARS * STAGGER - GROW);
                let wave = 0.02 * settled * Math.sin(this.clock * 3 - fi * 0.45);
                frac = norm * easeOutBack(t) + wave;
                paint.color = Color.lerp(COOL, WARM, <f32>((temp - this.minT) / span));
            } else if (this.state == "failed") {
                frac = 0.08;
                paint.color = FAILED;
            } else {
                frac = 0.15 + 0.1 * (0.5 + 0.5 * Math.sin(this.clock * 4 - fi * 0.35));
                paint.color = IDLE;
            }
            let barH = Math.max(frac, 0) * chartH;
            rect(this.barPaths[i], x, base - barH, barW, barH);
            renderer.drawPath(this.barPaths[i], paint);

            if (loaded) {
                let top = Vector.xy(<f32>(x + barW / 2), <f32>(base - barH - 8));
                if (i == 0) this.line.moveTo(top);
                else this.line.lineTo(top);
            }
        }
        if (loaded) renderer.drawPath(this.line, this.linePaint);
    }
}

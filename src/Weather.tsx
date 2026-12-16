import { useEffect, useRef, useState } from "react";
import type { LocationData } from "./local";

const currentFields = ["temperature_2m", "relative_humidity_2m", "precipitation", "wind_speed_10m", "wind_direction_10m"] as const;
const dailyFields = ["temperature_2m_max", "temperature_2m_min", "precipitation_sum", "precipitation_probability_max", "wind_speed_10m_max", "wind_direction_10m_dominant"] as const;
type Current = Record<typeof currentFields[number], number>;
type Daily = Record<typeof dailyFields[number], number[]> & { time: string[] };
type Day = { date: string; max: number; min: number; rain: number; probability: number; wind: number; direction: number; humidity: number | null };
type ResponseData = { timezone: string; current: Current; daily: Daily; hourly: { time: string[]; relative_humidity_2m: (number | null)[] } };
type Forecast = { days: Day[]; current: Current; timezone: string; fetchedAt: number };
export type WeatherState = ReturnType<typeof useWeather>;

const number = (value: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(value);
const dateText = (date: string) => new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

export function assess({ wind, probability }: Pick<Day, "wind" | "probability">) {
  const reasons: string[] = [];
  if (wind > 15) reasons.push("Angin maksimum di atas 15 km/jam");
  if (probability >= 60) reasons.push("Peluang hujan maksimum mencapai 60% atau lebih");
  if (reasons.length) return { label: "Tidak layak", tone: "bg-red-50 text-red-900 border-red-200", reason: `${reasons.join(". ")}.` };
  if (wind >= 10) reasons.push("Angin maksimum antara 10 dan 15 km/jam");
  if (probability >= 30) reasons.push("Peluang hujan maksimum antara 30% dan kurang dari 60%");
  return reasons.length
    ? { label: "Hati-hati", tone: "bg-amber-50 text-amber-900 border-amber-200", reason: `${reasons.join(". ")}.` }
    : { label: "Layak", tone: "bg-green-50 text-green-900 border-green-200", reason: "Angin maksimum di bawah 10 km/jam dan peluang hujan maksimum di bawah 30%." };
}

export function parseForecast(raw: ResponseData): Forecast {
  const { daily, hourly, current, timezone } = raw;
  if (!timezone || daily?.time?.length !== 7 || !Array.isArray(hourly?.time) || currentFields.some(key => !Number.isFinite(current?.[key]))) throw new Error("Data cuaca tidak lengkap.");
  const humidity = new Map<string, { sum: number; count: number }>();
  hourly.time.forEach((time, index) => {
    const value = hourly.relative_humidity_2m?.[index];
    if (typeof value !== "number" || !Number.isFinite(value)) return;
    const date = time.slice(0, 10);
    const stats = humidity.get(date) ?? { sum: 0, count: 0 };
    humidity.set(date, { sum: stats.sum + value, count: stats.count + 1 });
  });
  const days = daily.time.map((date, index) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || dailyFields.some(key => !Number.isFinite(daily[key]?.[index]))) throw new Error("Data prakiraan harian tidak lengkap.");
    const stats = humidity.get(date);
    return { date, max: daily.temperature_2m_max[index], min: daily.temperature_2m_min[index], rain: daily.precipitation_sum[index], probability: daily.precipitation_probability_max[index], wind: daily.wind_speed_10m_max[index], direction: daily.wind_direction_10m_dominant[index], humidity: stats ? stats.sum / stats.count : null };
  });
  return { days, current, timezone, fetchedAt: Date.now() };
}

export function useWeather(location: LocationData | null, activeView: string | null) {
  const [data, setData] = useState<Forecast | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [revision, setRevision] = useState(0);
  const previousView = useRef<string | null>(null);
  const latitude = location?.latitude, longitude = location?.longitude;
  useEffect(() => {
    if (activeView && activeView !== previousView.current) setRevision(value => value + 1);
    previousView.current = activeView;
  }, [activeView]);
  useEffect(() => {
    setData(null); setError("");
    if (latitude === undefined || longitude === undefined) { setLoading(false); return; }
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({
      latitude: String(latitude), longitude: String(longitude),
      current: currentFields.join(","), daily: dailyFields.join(","),
      hourly: "relative_humidity_2m", forecast_days: "7", timezone: "auto",
    });
    fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error("Cuaca tidak dapat dimuat dari Open-Meteo."); return response.json(); })
      .then(parseForecast)
      .then(next => { if (active) setData(next); })
      .catch(err => {
        if (active) setError(err.name === "AbortError" ? "Permintaan cuaca melewati batas waktu." : err instanceof TypeError ? "Tidak dapat terhubung ke Open-Meteo." : err.message || "Gagal memuat cuaca.");
      })
      .finally(() => { clearTimeout(timeout); if (active) setLoading(false); });
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [latitude, longitude, revision]);
  const today = data?.days[0];
  return { data, status: today ? assess(today) : null, error, loading, refresh: () => setRevision(value => value + 1) };
}

function Wind({ direction }: { direction: number }) {
  const compass = ["U", "TL", "T", "TG", "S", "BD", "B", "BL"][Math.round(direction / 45) % 8];
  return <span className="inline-flex flex-wrap items-center gap-1"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" style={{ transform: `rotate(${direction + 180}deg)` }}><path d="M12 21V3m-6 6 6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>Dari {compass} ({number(direction)}°)</span>;
}

function Metrics({ values, direction, dominant = false }: { values: [string, string][]; direction: number; dominant?: boolean }) {
  return <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
    {values.map(([label, value]) => <div key={label}><dt className="text-slate-600">{label}</dt><dd className="font-bold text-slate-900">{value}</dd></div>)}
    <div className="col-span-2"><dt className="text-slate-600">{dominant ? "Arah angin dominan" : "Arah angin"}</dt><dd className="mt-1 font-bold"><Wind direction={direction} /></dd></div>
  </dl>;
}

function DailyCards({ days }: { days: Day[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  function go(step: number) {
    const node = rail.current;
    if (!node) return;
    node.scrollBy({ left: step * node.clientWidth, behavior: "instant" });
  }
  return <section aria-labelledby="daily-forecast">
    <h2 id="daily-forecast" className="text-lg font-bold">Prakiraan 7 hari</h2>
    <p className="mt-1 text-sm text-slate-700">Geser kartu atau gunakan tombol panah. Arah panah angin menunjukkan arah tiupan.</p>
    <div className="my-2 flex items-center justify-between gap-2">
      <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Hari sebelumnya" className="min-h-11 min-w-11 rounded-xl border border-green-800 bg-white text-lg text-green-900 disabled:opacity-50">←</button>
      <p className="text-sm font-semibold text-slate-700" aria-live="polite">{index + 1} dari {days.length} hari</p>
      <button type="button" onClick={() => go(1)} disabled={index === days.length - 1} aria-label="Hari berikutnya" className="min-h-11 min-w-11 rounded-xl border border-green-800 bg-white text-lg text-green-900 disabled:opacity-50">→</button>
    </div>
    <div ref={rail} tabIndex={0} role="region" aria-label="Kartu prakiraan harian" onScroll={event => { const node = event.currentTarget; setIndex(Math.round(node.scrollLeft / node.clientWidth)); }} className="flex w-full snap-x snap-mandatory overflow-x-auto rounded-3xl">
      {days.map((day, i) => {
        const state = assess(day);
        return <article key={day.date} className="w-full shrink-0 snap-start rounded-3xl border border-slate-200 bg-white p-4">
          <h3 className="font-bold">{i === 0 ? "Hari ini · " : ""}{dateText(day.date)}</h3>
          <p className={`mt-3 inline-block rounded-full border px-3 py-1 text-sm font-bold ${state.tone}`}>{state.label}</p>
          <Metrics direction={day.direction} dominant values={[
            ["Suhu maksimum", `${number(day.max)}°C`], ["Suhu minimum", `${number(day.min)}°C`],
            ["Peluang hujan maks.", `${number(day.probability)}%`], ["Total hujan", `${number(day.rain)} mm`],
            ["Angin maksimum", `${number(day.wind)} km/jam`], ["Kelembapan rata-rata", day.humidity === null ? "Tidak tersedia" : `${number(day.humidity)}%`],
          ]} />
          <p className="mt-3 border-t border-slate-200 pt-3 text-sm text-slate-700">{state.reason}</p>
        </article>;
      })}
    </div>
  </section>;
}

const guides = [
  ["Angin", "Angin kencang membawa butiran semprot keluar sasaran. Tunda bila angin terlalu kencang; perhatikan arah angin, orang sekitar, dan area sensitif. Angin sangat tenang juga dapat menandakan inversi."],
  ["Hujan", "Hujan dapat mencuci bahan aktif sebelum terserap. Hindari penyemprotan menjelang hujan dan ikuti interval tahan hujan pada label produk."],
  ["Suhu", "Suhu tinggi mempercepat penguapan tetesan. Utamakan pagi setelah embun mengering atau sore sebelum gelap."],
  ["Kelembapan", "Udara kering mempercepat penguapan dan meningkatkan risiko hanyutan. Pagi atau sore biasanya lebih mendukung, tetapi hindari daun basah."],
];

export function WeatherScreen({ weather, location, education, onBack, onSwitch, onLocation }: { weather: WeatherState; location: LocationData | null; education: boolean; onBack: () => void; onSwitch: () => void; onLocation: () => void }) {
  const { data, loading, error } = weather;
  const current = data?.current;
  const best = data?.days.find(day => assess(day).label === "Layak");
  return <>
    <header className="page-header px-5 pt-4"><div className="relative z-10 flex items-center gap-3 text-white"><button aria-label="Kembali ke Beranda" onClick={onBack} className="min-h-11 min-w-11 rounded-xl border border-white/50 text-xl">←</button><h1 className="text-xl font-bold">{education ? "Edukasi Semprot" : "Cuaca & Waktu Semprot"}</h1></div></header>
    <main className="content form-content space-y-4">
      <div className="flex flex-wrap gap-2"><button onClick={onSwitch} className="min-h-11 rounded-xl border border-green-800 px-4 text-sm font-bold text-green-900">{education ? "Lihat Cuaca 7 Hari" : "Buka Edukasi"}</button><button onClick={weather.refresh} disabled={!location || loading} className="min-h-11 rounded-xl border px-4 text-sm font-bold">Perbarui</button></div>
      <p className="break-words text-sm text-slate-700">{location?.name || "Lokasi belum tersedia"}{data && ` · ${data.timezone}`}</p>
      {!location && <section className="card p-4"><p className="text-sm">Izinkan GPS di Beranda atau tentukan titik di peta untuk mendapatkan cuaca lokasi Anda.</p><button onClick={onLocation} className="mt-3 min-h-11 font-bold text-green-900">Pilih lokasi</button></section>}
      {loading && <p role="status" className="rounded-2xl bg-blue-50 p-4 text-sm text-blue-900">Mengambil cuaca dan prakiraan harian…</p>}
      {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-900">{error} Tekan Perbarui untuk mencoba lagi.</p>}
      {education ? <>
        <section className="rounded-3xl border border-green-200 bg-white p-5">
          <h2 className="text-lg font-bold text-green-900">Rekomendasi 3 hari</h2>
          <p className="mt-2 text-sm text-slate-700">Pilih pagi setelah embun mengering atau sore sebelum gelap, jika kondisi lapangan mendukung.</p>
          {data ? <ul className="mt-4 space-y-3">{data.days.slice(0, 3).map((day, i) => {
            const state = assess(day);
            const advice = state.label === "Tidak layak" ? "Tunda penyemprotan." : state.label === "Hati-hati" ? "Evaluasi kembali cuaca, kondisi lapangan, dan label produk sebelum menyemprot." : "Pertimbangkan pagi atau sore dan periksa kembali kondisi lapangan.";
            return <li key={day.date} className={`rounded-2xl border p-3 text-sm ${state.tone}`}><p className="font-bold">{i === 0 ? "Hari ini · " : ""}{dateText(day.date)} · {state.label}</p><p className="mt-1">{state.reason} {advice}</p></li>;
          })}</ul> : <p className="mt-3 text-sm text-slate-700">Rekomendasi harian akan muncul setelah prakiraan tersedia.</p>}
        </section>
        {guides.map(([title, description], i) => <article key={title} className="rounded-3xl border border-slate-200 bg-white p-5"><p className="text-sm font-bold text-green-800">PANDUAN 0{i + 1}</p><h2 className="mt-1 text-lg font-bold">{title}</h2><p className="mt-2 text-sm leading-relaxed text-slate-700">{description}</p></article>)}
      </> : data && current && <>
        <section className="rounded-3xl border border-green-200 bg-white p-5">
          <h2 className="text-lg font-bold text-green-900">Kondisi saat ini</h2>
          <Metrics direction={current.wind_direction_10m} values={[
            ["Suhu", `${number(current.temperature_2m)}°C`], ["Kelembapan", `${number(current.relative_humidity_2m)}%`],
            ["Hujan", `${number(current.precipitation)} mm`], ["Kecepatan angin", `${number(current.wind_speed_10m)} km/jam`],
          ]} />
        </section>
        <DailyCards days={data.days} />
        <section className="rounded-3xl border border-green-200 bg-green-50 p-5"><h2 className="font-bold text-green-900">Hari terbaik untuk menyemprot dalam 7 hari ke depan</h2><p className="mt-2 text-sm text-slate-800">{best ? `${best === data.days[0] ? "Hari ini · " : ""}${dateText(best.date)} · Layak. Pertimbangkan pagi atau sore jika kondisi lapangan mendukung.` : "Tidak ada hari berstatus Layak dalam prakiraan ini. Periksa kembali sebelum menyemprot."}</p></section>
      </>}
      <footer className="rounded-2xl bg-slate-100 p-4 text-sm leading-relaxed text-slate-700"><p>Aturan sementara: Tidak layak jika angin maksimum &gt;15 km/jam atau peluang hujan maksimum ≥60%. Hati-hati jika angin maksimum 10–15 km/jam atau peluang hujan maksimum 30% hingga di bawah 60%. Selain itu Layak.</p><p className="mt-2">Prakiraan bukan jaminan keamanan. Ikuti label pestisida, gunakan APD, dan cek kondisi lapangan.</p><a className="mt-2 inline-block min-h-11 py-3 font-bold underline" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Sumber: Open-Meteo (CC BY 4.0)</a>{data && <p>Diperbarui {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: data.timezone }).format(data.fetchedAt)} waktu setempat.</p>}</footer>
    </main>
  </>;
}

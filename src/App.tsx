import { FormEvent, ReactNode, useEffect, useState } from "react";
import { Auth, LocationPicker } from "./LocalViews";
import { Account, load, LocationData, store } from "./local";
import { useWeather, WeatherScreen, WeatherState } from "./Weather";
import { PesticideCatalog } from "./Pesticides";
import { NeedDetails, PesticideNeeds } from "./PesticideNeeds";
import { NeedHistory } from "./pesticideMath";
import { OptReports } from "./OptReports";

type Screen =
  | "home"
  | "calculator"
  | "result"
  | "nozzle"
  | "history"
  | "region"
  | "report"
  | "weather"
  | "education"
  | "pesticides"
  | "pesticide-needs"
  | "need-detail"
  | "account";

type CalculatorValues = {
  flow: string;
  speed: string;
  width: string;
  tank: string;
  efficiency: string;
  dose: string;
  area: string;
};

type Calculation = {
  sprayVolume: number;
  theoreticalCapacity: number;
  effectiveCapacity: number;
  tanksPerHa: number;
  pesticidePerTank: number;
  totalSolution: number;
  totalPesticide: number;
  totalTanks: number;
  workingTime: number;
  area: number;
};

type HistoryItem = Calculation & {
  id: number;
  savedAt: string;
  location: LocationData | null;
};
type SavedItem = HistoryItem | NeedHistory;
const isNeed = (item: SavedItem): item is NeedHistory => "kind" in item && item.kind === "pesticide";

const defaultValues: CalculatorValues = {
  flow: "",
  speed: "",
  width: "",
  tank: "",
  efficiency: "70",
  dose: "",
  area: "",
};

const icons: Record<string, ReactNode> = {
  home: <path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M9 20v-6h6v6" />,
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5M12 7v5l3 2" />
    </>
  ),
  calculator: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" />
      <path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2M8 18h2M14 18h2" />
    </>
  ),
  map: (
    <>
      <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z" />
      <path d="M9 3v15M15 6v15" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  gauge: (
    <>
      <path d="M4 17a8 8 0 1 1 16 0" />
      <path d="m12 13 4-4M7 17h10" />
    </>
  ),
  nozzle: (
    <>
      <path d="M5 5h9v5H8l-3-2ZM14 7h4M18 5v4" />
      <path d="M10 13v1M14 13v2M18 13v1" />
    </>
  ),
  bug: (
    <>
      <path d="M8 9h8v7a4 4 0 0 1-8 0ZM9 7a3 3 0 0 1 6 0M12 9v11" />
      <path d="m5 10 3 2M19 10l-3 2M5 17l3-1M19 17l-3-1" />
    </>
  ),
  cloud: <path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6.2 9.3 4.5 4.5 0 0 0 7 18Z" />,
  arrow: <path d="m9 18 6-6-6-6" />,
  back: <path d="m15 18-6-6 6-6" />,
  shield: (
    <>
      <path d="M12 3 5 6v5c0 4.8 2.8 8.1 7 10 4.2-1.9 7-5.2 7-10V6Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  droplet: <path d="M12 3S6 10 6 15a6 6 0 0 0 12 0c0-5-6-12-6-12Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  field: <path d="M3 19c5-6 13-6 18 0M5 15c4-4 10-4 14 0M8 11c2.5-2 5.5-2 8 0" />,
  bell: (
    <>
      <path d="M6 17h12l-1.5-2v-4.5a4.5 4.5 0 0 0-9 0V15ZM10 20h4" />
    </>
  ),
};

function Icon({
  name,
  size = 22,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      {icons[name]}
    </svg>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className={`${compact ? "h-10 w-10" : "h-12 w-12"} logo-mark`}>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path
            d="M12 27c3-10 12-16 25-16-1 12-8 21-20 22"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="4"
          />
          <path
            d="M10 38c5-9 12-14 22-18"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="4"
          />
          <path
            d="M7 18h7M5 13h4M7 23h3"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="3"
          />
        </svg>
      </div>
      <div>
        <p
          className={`${compact ? "text-xl" : "text-2xl"} font-extrabold leading-none tracking-tight text-white`}
        >
          SprayWise
        </p>
        <p className="mt-1 text-[10px] font-semibold tracking-[0.12em] text-white/75">
          SEMPROT TEPAT, HASIL HEBAT
        </p>
      </div>
    </div>
  );
}

function Header({
  title,
  subtitle,
  onBack,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
}) {
  return (
    <header className="page-header">
      <div className="relative z-10 flex items-center gap-3 px-5 pt-5">
        {onBack ? (
          <button className="icon-button" onClick={onBack} aria-label="Kembali">
            <Icon name="back" />
          </button>
        ) : (
          <Brand compact />
        )}
        {onBack && (
          <div>
            <h1 className="text-xl font-bold text-white">{title}</h1>
            {subtitle && <p className="mt-0.5 text-xs text-white/75">{subtitle}</p>}
          </div>
        )}
        <span className="icon-button ml-auto" aria-hidden="true">
          <Icon name="bell" size={20} />
        </span>
      </div>
    </header>
  );
}

function BottomNav({ screen, setScreen }: { screen: Screen; setScreen: (screen: Screen) => void }) {
  const items: { label: string; icon: string; screen: Screen }[] = [
    { label: "Beranda", icon: "home", screen: "home" },
    { label: "Riwayat", icon: "history", screen: "history" },
    { label: "Hitung", icon: "calculator", screen: "calculator" },
    { label: "Wilayah", icon: "map", screen: "region" },
    { label: "Akun", icon: "user", screen: "account" },
  ];

  return (
    <nav className="bottom-nav" aria-label="Navigasi utama">
      {items.map((item, index) => {
        const active =
          screen === item.screen || (screen === "result" && item.screen === "calculator");
        const center = index === 2;
        return (
          <button
            key={item.label}
            className={`nav-item ${active ? "active" : ""} ${center ? "center" : ""}`}
            onClick={() => setScreen(item.screen)}
          >
            <span className={center ? "center-icon" : ""}>
              <Icon name={item.icon} size={center ? 25 : 21} />
            </span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function SectionTitle({
  children,
  action,
  onAction,
}: {
  children: ReactNode;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-[17px] font-bold text-slate-800">{children}</h2>
      {action && (
        <button onClick={onAction} className="text-xs font-bold text-[#0B5D2E]">
          {action}
        </button>
      )}
    </div>
  );
}

function Home({
  navigate,
  history,
  name, location, locationMessage, onLocate, onManual, weather,
}: {
  navigate: (screen: Screen) => void;
  history: SavedItem[];
  name: string;
  location: LocationData | null;
  locationMessage: string;
  onLocate: () => void;
  onManual: () => void;
  weather: WeatherState;
}) {
  const quickActions = [
    {
      title: "Kalibrasi",
      caption: "Hitung kebutuhan",
      icon: "gauge",
      color: "green",
      screen: "calculator" as Screen,
    },
    {
      title: "Cek Nozzle",
      caption: "Uji penyimpangan",
      icon: "nozzle",
      color: "blue",
      screen: "nozzle" as Screen,
    },
    {
      title: "Laporan Hama",
      caption: "Prakiraan & laporan",
      icon: "bug",
      color: "orange",
      screen: "report" as Screen,
    },
    {
      title: "Cuaca",
      caption: "Lihat kondisi",
      icon: "cloud",
      color: "cyan",
      screen: "weather" as Screen,
    },
    {
      title: "Pestisida",
      caption: "Database & sumber",
      icon: "droplet",
      color: "green",
      screen: "pesticides" as Screen,
    },
    { title: "Kebutuhan Pestisida", caption: "Hitung dari dosis produk", icon: "calculator", color: "blue", screen: "pesticide-needs" as Screen },
  ];

  return (
    <>
      <header className="home-header">
        <div className="relative z-10 px-5 pt-5">
          <div className="flex items-center justify-between">
            <Brand compact />
            <span className="icon-button" aria-hidden="true">
              <Icon name="bell" size={20} />
            </span>
          </div>
          <div className="mt-7">
            <p className="text-sm font-medium text-white">Selamat datang,</p>
            <h1 className="mt-0.5 break-words text-2xl font-bold text-white">{name}!</h1>
            <p className="mt-2 break-words text-sm text-white">{location?.name || "Lokasi belum ditentukan"}</p>
            {location && <p className="text-sm text-white">{location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}</p>}
            <button className="min-h-11 text-sm font-bold text-white underline" onClick={onLocate}>Perbarui lokasi</button>
          </div>
        </div>
      </header>

      <main className="content -mt-8">
        <section className="card mb-4 p-4">
          <p role="status" className="text-sm text-slate-700">{locationMessage || "Lokasi disertakan saat perhitungan disimpan."}</p>
          <button className="min-h-11 text-sm font-bold text-[#0B5D2E] underline" onClick={onManual}>Pilih titik manual di peta</button>
        </section>
        <button className="status-card" onClick={() => navigate("weather")}>
          <div className="flex items-center gap-3">
            <span className="status-icon">
              <Icon name="shield" />
            </span>
            <span className="text-left">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Status semprot hari ini · Open-Meteo
              </span>
              <span className="mt-1 block text-lg font-extrabold text-[#0B5D2E]">
                {weather.status?.label || (weather.loading ? "Memuat cuaca…" : "Cuaca belum tersedia")}
              </span>
              <span className="mt-1 block text-sm text-slate-700">{weather.status?.reason || weather.error || "Tentukan lokasi untuk melihat prakiraan."}</span>
            </span>
          </div>
          <Icon name="arrow" className="text-slate-300" />
        </button>
        <button onClick={() => navigate("education")} className="mt-4 min-h-11 w-full rounded-2xl border border-green-800 bg-white p-3 text-sm font-bold text-green-900">Edukasi · Panduan Semprot Tepat →</button>

        <section className="card relative mt-4 p-4">
          <div className="flex min-h-11 w-full items-center gap-3">
            <span className="status-icon"><Icon name="bug" /></span>
            <h2 className="min-w-0 flex-1 text-base font-extrabold text-green-900">Prakiraan OPT MT 2026/2027</h2>
            <Icon name="arrow" className="shrink-0 text-green-900" />
          </div>
          <p className="mt-2 text-sm text-slate-700">Prakiraan BBPOPT untuk Padi dan Jagung</p>
          <button aria-label="Buka Prakiraan OPT MT 2026/2027" onClick={() => navigate("report")} className="absolute inset-0 rounded-[22px]" />
        </section>

        <section className="mt-7">
          <SectionTitle>Menu Cepat</SectionTitle>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((item) => (
              <button key={item.title} className="quick-card" onClick={() => navigate(item.screen)}>
                <span className={`quick-icon ${item.color}`}>
                  <Icon name={item.icon} size={24} />
                </span>
                <span className="block text-sm font-bold text-slate-800">{item.title}</span>
                <span className="mt-1 block text-[11px] text-slate-400">{item.caption}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-7">
          <SectionTitle action="Lihat semua" onAction={() => navigate("history")}>
            Aktivitas Terbaru
          </SectionTitle>
          <div className="card divide-y divide-slate-100">
            {history.length ? (
              history.slice(0, 2).map((item) => (
                <button key={item.id} className="activity-row" onClick={() => navigate("history")}>
                  <span className="activity-icon">
                    <Icon name="droplet" size={19} />
                  </span>
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-sm font-bold text-slate-700">
                      {isNeed(item) ? item.product.name : `Kalibrasi ${formatNumber(item.area)} ha`}
                    </span>
                    <span className="block text-[11px] text-slate-400">
                      {formatDate(item.savedAt)}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-extrabold text-[#0B5D2E]">
                      {isNeed(item) ? item.total : `${formatNumber(item.totalPesticide)} L`}
                    </span>
                    <span className="block text-[10px] text-slate-400">pestisida</span>
                  </span>
                </button>
              ))
            ) : (
              <button className="activity-row" onClick={() => navigate("calculator")}>
                <span className="activity-icon">
                  <Icon name="calculator" size={19} />
                </span>
                <span className="flex-1 text-left">
                  <span className="block text-sm font-bold text-slate-700">
                    Mulai kalibrasi pertama
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    Hasil akan tersimpan di sini
                  </span>
                </span>
                <Icon name="arrow" size={18} className="text-slate-300" />
              </button>
            )}
          </div>
        </section>
      </main>
    </>
  );
}

function Field({
  label,
  unit,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="field-label">
      <span>{label}</span>
      <span className="input-wrap">
        <input
          inputMode="decimal"
          min="0"
          placeholder={placeholder}
          step="any"
          type="number"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <span className="unit">{unit}</span>
      </span>
    </label>
  );
}

function Calculator({
  onResult,
  onBack,
}: {
  onResult: (result: Calculation) => void;
  onBack: () => void;
}) {
  const [values, setValues] = useState(defaultValues);
  const [error, setError] = useState("");

  const setField = (key: keyof CalculatorValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const calculate = (event: FormEvent) => {
    event.preventDefault();
    const parsed = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, Number(value)]),
    ) as Record<keyof CalculatorValues, number>;
    if (Object.values(parsed).some((value) => !Number.isFinite(value) || value <= 0)) {
      setError("Semua kolom wajib diisi dengan angka lebih dari 0.");
      return;
    }
    if (parsed.efficiency > 100) {
      setError("Efisiensi lapang tidak boleh lebih dari 100%.");
      return;
    }

    const sprayVolume = (parsed.flow * 600) / (parsed.speed * parsed.width);
    const theoreticalCapacity = (parsed.width * parsed.speed) / 10;
    const effectiveCapacity = theoreticalCapacity * (parsed.efficiency / 100);
    const tanksPerHa = sprayVolume / parsed.tank;
    onResult({
      sprayVolume,
      theoreticalCapacity,
      effectiveCapacity,
      tanksPerHa,
      pesticidePerTank: parsed.dose / tanksPerHa,
      totalSolution: sprayVolume * parsed.area,
      totalPesticide: parsed.dose * parsed.area,
      totalTanks: (sprayVolume * parsed.area) / parsed.tank,
      workingTime: parsed.area / effectiveCapacity,
      area: parsed.area,
    });
  };

  return (
    <>
      <Header title="Kalkulator Semprot" subtitle="Hitung kebutuhan dengan tepat" onBack={onBack} />
      <main className="content form-content">
        <div className="info-strip">
          <Icon name="droplet" size={20} />
          <span>Masukkan data alat dan lahan Anda.</span>
        </div>
        <form onSubmit={calculate} className="mt-5 space-y-5" noValidate>
          <section className="card p-4">
            <h2 className="form-section-title">
              <span>01</span>Data Alat
            </h2>
            <div className="mt-4 space-y-4">
              <Field
                label="Debit nozzle"
                unit="L/menit"
                value={values.flow}
                onChange={(value) => setField("flow", value)}
                placeholder="contoh: 0,8"
              />
              <Field
                label="Kecepatan jalan"
                unit="km/jam"
                value={values.speed}
                onChange={(value) => setField("speed", value)}
                placeholder="contoh: 3"
              />
              <Field
                label="Lebar semprot"
                unit="meter"
                value={values.width}
                onChange={(value) => setField("width", value)}
                placeholder="contoh: 2"
              />
              <Field
                label="Volume tangki"
                unit="liter"
                value={values.tank}
                onChange={(value) => setField("tank", value)}
                placeholder="contoh: 16"
              />
              <Field
                label="Efisiensi lapang"
                unit="%"
                value={values.efficiency}
                onChange={(value) => setField("efficiency", value)}
                placeholder="70"
              />
            </div>
          </section>
          <section className="card p-4">
            <h2 className="form-section-title">
              <span>02</span>Data Lahan
            </h2>
            <div className="mt-4 space-y-4">
              <Field
                label="Dosis pestisida"
                unit="L/ha"
                value={values.dose}
                onChange={(value) => setField("dose", value)}
                placeholder="contoh: 2"
              />
              <Field
                label="Luas lahan"
                unit="hektare"
                value={values.area}
                onChange={(value) => setField("area", value)}
                placeholder="contoh: 0,5"
              />
            </div>
          </section>
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="primary-button">
            <Icon name="calculator" size={20} />
            Hitung Kebutuhan
          </button>
        </form>
      </main>
    </>
  );
}

function Result({
  result,
  onSave,
  onBack,
}: {
  result: Calculation;
  onSave: () => void;
  onBack: () => void;
}) {
  const details = [
    ["Volume semprot", result.sprayVolume, "L/ha", "droplet"],
    ["Kapasitas teoritis", result.theoreticalCapacity, "ha/jam", "field"],
    ["Kapasitas efektif", result.effectiveCapacity, "ha/jam", "gauge"],
    ["Tangki per hektare", result.tanksPerHa, "tangki/ha", "nozzle"],
    ["Pestisida per tangki", result.pesticidePerTank, "L", "droplet"],
    ["Total larutan", result.totalSolution, "L", "droplet"],
    ["Total tangki", result.totalTanks, "tangki", "nozzle"],
    ["Waktu kerja", result.workingTime, "jam", "clock"],
  ] as const;

  return (
    <>
      <Header
        title="Hasil Perhitungan"
        subtitle={`${formatNumber(result.area)} hektare lahan`}
        onBack={onBack}
      />
      <main className="content form-content">
        <section className="result-hero">
          <span className="result-check">
            <Icon name="check" size={23} />
          </span>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/70">
            Total Pestisida
          </p>
          <p className="mt-1 text-5xl font-extrabold tracking-tight text-white">
            {formatNumber(result.totalPesticide)} <span className="text-2xl">L</span>
          </p>
          <p className="mt-2 text-xs text-white/75">
            Untuk lahan seluas {formatNumber(result.area)} hektare
          </p>
        </section>
        <section className="mt-6">
          <SectionTitle>Rincian Perhitungan</SectionTitle>
          <div className="card divide-y divide-slate-100">
            {details.map(([label, value, unit, icon]) => (
              <div className="detail-row" key={label}>
                <span className="detail-icon">
                  <Icon name={icon} size={18} />
                </span>
                <span className="flex-1 text-sm text-slate-500">{label}</span>
                <span className="text-sm font-extrabold text-slate-800">
                  {formatNumber(value)}{" "}
                  <small className="font-semibold text-slate-400">{unit}</small>
                </span>
              </div>
            ))}
          </div>
        </section>
        <button onClick={onSave} className="primary-button mt-6">
          <Icon name="history" size={20} />
          Lihat Riwayat · Tersimpan otomatis
        </button>
      </main>
    </>
  );
}

function NozzleCheck({ onBack }: { onBack: () => void }) {
  const [measured, setMeasured] = useState("");
  const [standard, setStandard] = useState("");
  const [error, setError] = useState("");
  const [deviation, setDeviation] = useState<number | null>(null);

  const check = (event: FormEvent) => {
    event.preventDefault();
    const measuredValue = Number(measured);
    const standardValue = Number(standard);
    if (!measuredValue || !standardValue || measuredValue <= 0 || standardValue <= 0) {
      setError("Isi kedua debit dengan angka lebih dari 0.");
      setDeviation(null);
      return;
    }
    setError("");
    setDeviation((Math.abs(measuredValue - standardValue) / standardValue) * 100);
  };
  const state =
    deviation === null
      ? null
      : deviation <= 10
        ? { label: "Terkalibrasi", className: "safe", caption: "Nozzle masih bekerja dengan baik." }
        : deviation <= 15
          ? {
              label: "Perlu dicek",
              className: "warning",
              caption: "Bersihkan dan periksa kembali nozzle.",
            }
          : {
              label: "Ganti nozzle",
              className: "danger",
              caption: "Penyimpangan terlalu tinggi untuk digunakan.",
            };

  return (
    <>
      <Header title="Cek Nozzle" subtitle="Uji keseragaman debit" onBack={onBack} />
      <main className="content form-content">
        <div className="info-strip">
          <Icon name="nozzle" size={21} />
          <span>Batas penyimpangan aman maksimal 10%.</span>
        </div>
        <form onSubmit={check} className="card mt-5 space-y-5 p-4">
          <Field
            label="Debit hasil ukur"
            unit="L/menit"
            value={measured}
            onChange={(value) => {
              setMeasured(value);
              setDeviation(null);
            }}
            placeholder="contoh: 0,8"
          />
          <Field
            label="Debit standar"
            unit="L/menit"
            value={standard}
            onChange={(value) => {
              setStandard(value);
              setDeviation(null);
            }}
            placeholder="contoh: 0,75"
          />
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          <button className="primary-button" type="submit">
            <Icon name="gauge" size={20} />
            Periksa Nozzle
          </button>
        </form>
        {state && deviation !== null && (
          <section className={`nozzle-result ${state.className}`}>
            <span className="result-check">
              <Icon name={state.className === "danger" ? "nozzle" : "check"} size={22} />
            </span>
            <p className="mt-3 text-sm font-semibold opacity-75">Penyimpangan debit</p>
            <p className="mt-1 text-4xl font-extrabold">{formatNumber(deviation)}%</p>
            <p className="mt-2 text-xl font-extrabold">{state.label}</p>
            <p className="mt-1 text-xs opacity-75">{state.caption}</p>
          </section>
        )}
      </main>
    </>
  );
}

function History({
  items,
  onBack,
  onNew,
  onOpen, onDelete,
}: {
  items: SavedItem[];
  onBack: () => void;
  onNew: () => void;
  onOpen: (item: SavedItem) => void;
  onDelete: (id: number) => void;
}) {
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("all");
  const [pending, setPending] = useState<number | null>(null);
  const filtered = items.filter(item => {
    const date = new Date(item.savedAt);
    const now = new Date();
    const dateMatch = period === "all" || (period === "today" ? date.toDateString() === now.toDateString() : date.getTime() >= now.getTime() - 7 * 86400000);
    return dateMatch && `${isNeed(item) ? `kebutuhan pestisida ${item.product.name} ${item.product.doseType}` : `kalibrasi ${formatNumber(item.area)}`} ${item.location?.name || "Lokasi belum tersedia"} ${item.location?.latitude ?? ""} ${item.location?.longitude ?? ""} ${formatDate(item.savedAt)}`.toLowerCase().includes(query.toLowerCase());
  });
  return (
    <>
      <Header
        title="Riwayat Perhitungan"
        subtitle={`${items.length} perhitungan tersimpan`}
        onBack={onBack}
      />
      <main className="content form-content">
        <div className="card mb-4 space-y-4 p-4">
          <label className="field-label">Cari riwayat<span className="input-wrap"><input type="search" placeholder="Lokasi, tanggal, atau luas" value={query} onChange={e => setQuery(e.target.value)} /></span></label>
          <label className="field-label">Filter tanggal<select className="mt-2 min-h-11 w-full rounded-xl border p-2 text-sm" value={period} onChange={e => setPeriod(e.target.value)}><option value="all">Semua waktu</option><option value="today">Hari ini</option><option value="week">7 hari terakhir</option></select></label>
          <p className="text-sm text-slate-600">{filtered.length} hasil · Kalibrasi & kebutuhan pestisida</p>
        </div>
        {filtered.length ? (
          <div className="space-y-3">
            {filtered.map((item) => (
              <article className="card p-4" key={item.id}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="activity-icon">
                      <Icon name="droplet" size={19} />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-slate-800">
                        {isNeed(item) ? `Kebutuhan · ${item.product.name}` : `Lahan ${formatNumber(item.area)} ha`}
                      </h2>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {formatDate(item.savedAt)}
                      </p>
                    </div>
                  </div>
                  <span className="safe-badge">Tersimpan</span>
                </div>
                <p className="mt-3 break-words text-sm text-slate-600">{item.location?.name || "Lokasi belum tersedia"}</p>
                {isNeed(item) ? <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm font-bold text-green-900">Total produk: {item.total}</p> : <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3 text-center">
                  <div>
                    <strong>{formatNumber(item.totalPesticide)} L</strong>
                    <span>Pestisida</span>
                  </div>
                  <div>
                    <strong>{formatNumber(item.totalTanks)}</strong>
                    <span>Tangki</span>
                  </div>
                  <div>
                    <strong>{formatNumber(item.workingTime)} j</strong>
                    <span>Waktu</span>
                  </div>
                </div>}
                <div className="mt-3 flex flex-wrap gap-3">
                  <button className="min-h-11 font-bold text-[#0B5D2E]" onClick={() => onOpen(item)}>Buka detail</button>
                  <button className="min-h-11 font-bold text-red-800" onClick={() => setPending(item.id)}>Hapus</button>
                </div>
                {pending === item.id && <div className="mt-2 rounded-xl bg-red-50 p-3"><p className="text-sm">Hapus riwayat ini secara permanen?</p><button autoFocus className="min-h-11 pr-5 font-bold text-red-800" onClick={() => { onDelete(item.id); setPending(null); }}>Ya, hapus</button><button className="min-h-11" onClick={() => setPending(null)}>Batal</button></div>}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">
              <Icon name="history" size={32} />
            </span>
            <h2>{items.length ? "Tidak ada hasil yang cocok" : "Belum ada riwayat"}</h2>
            <p>Kalibrasi tersimpan otomatis. Simpan hasil kebutuhan pestisida melalui tombol Simpan ke Riwayat.</p>
            <button onClick={onNew} className="primary-button mt-5">
              Mulai Menghitung
            </button>
          </div>
        )}
      </main>
    </>
  );
}

function ReportForm({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="mt-4">
        <section className="simple-hero">
          <span>
            <Icon name="bug" size={36} />
          </span>
          <h2>Laporan cepat</h2>
          <p>Dokumentasikan jenis hama dan lokasi agar penanganan lebih tepat.</p>
        </section>
          <div className="card mt-5 p-4">
            <label className="field-label">
              <span>Jenis hama</span>
              <span className="input-wrap">
                <input placeholder="Contoh: Wereng cokelat" />
              </span>
            </label>
            <label className="field-label mt-4">
              <span>Catatan</span>
              <span className="input-wrap">
                <input placeholder="Tuliskan kondisi lahan" />
              </span>
            </label>
          </div>
        <button className="primary-button mt-6" onClick={onCreate}>
          Buat Laporan
          <Icon name="arrow" size={18} />
        </button>
    </div>
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value),
  );
}

export default function App() {
  const [account, setAccount] = useState<Account | null>(() => {
    const id = load<string | null>("spraywise-session", null);
    return load<Account[]>("spraywise-accounts", []).find(item => item.id === id) || null;
  });
  return <div className="app-shell"><div className="phone-frame">{account
    ? <UserApp key={account.id} account={account} onLogout={() => { localStorage.removeItem("spraywise-session"); setAccount(null); }} />
    : <Auth onLogin={setAccount} />}</div></div>;
}

function UserApp({ account, onLogout }: { account: Account; onLogout: () => void }) {
  const [screen, setScreen] = useState<Screen>("home");
  const [result, setResult] = useState<HistoryItem | null>(null);
  const [history, setHistory] = useState<SavedItem[]>(() => load(`spraywise-history:${account.id}`, []));
  const [needDetail, setNeedDetail] = useState<NeedHistory | null>(null);
  const [location, setLocation] = useState<LocationData | null>(() => load(`spraywise-location:${account.id}`, null));
  const [locationMessage, setLocationMessage] = useState("");
  const [storageError, setStorageError] = useState("");
  const [manual, setManual] = useState(false);
  const weather = useWeather(location, !manual && (screen === "weather" || screen === "education") ? screen : null);
  useEffect(() => {
    let active = true;
    if (screen !== "home") return;
    locate();
    return () => { active = false; };
    function locate() {
      setLocationMessage("Mencari lokasi GPS…");
      if (!navigator.geolocation) { setLocationMessage("GPS tidak didukung. Pilih titik manual di peta."); return; }
      navigator.geolocation.getCurrentPosition(position => {
        if (!active) return;
        const { latitude, longitude } = position.coords;
        const next = { latitude, longitude, name: `Lokasi GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})` };
        saveLocation(next);
        // Reverse geocoding is optional; coordinates remain usable offline.
        fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=id`, { signal: AbortSignal.timeout(8000) })
          .then(response => { if (!response.ok) throw new Error(); return response.json(); })
          .then(data => { if (active && data.display_name) saveLocation({ ...next, name: data.display_name }); })
          .catch(() => { if (active) setLocationMessage("Koordinat GPS tersimpan. Nama tempat tidak dapat dimuat; Anda dapat menamainya melalui peta."); });
      }, error => { if (active) setLocationMessage(error.code === 1 ? "Izin lokasi ditolak. Pilih titik manual di peta." : "Lokasi GPS gagal diperoleh. Coba lagi atau pilih titik manual di peta."); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
    }
  }, [screen, account.id]);
  function saveLocation(next: LocationData) {
    setLocation(next);
    setLocationMessage("Lokasi diperbarui. Hasil berikutnya akan menggunakan lokasi ini.");
    try { store(`spraywise-location:${account.id}`, next); } catch { setStorageError("Lokasi hanya tersedia selama sesi ini karena penyimpanan browser penuh atau diblokir."); }
  }
  function updateHistory(next: SavedItem[]) {
    setHistory(next);
    try { store(`spraywise-history:${account.id}`, next); setStorageError(""); }
    catch { setStorageError("Riwayat hanya tersedia selama sesi ini. Penyimpanan browser penuh atau diblokir."); }
  }
  function refreshLocation() {
    setLocationMessage("Mencari lokasi GPS…");
    if (!navigator.geolocation) { setLocationMessage("GPS tidak tersedia. Pilih lokasi manual."); return; }
    navigator.geolocation.getCurrentPosition(p => saveLocation({ latitude: p.coords.latitude, longitude: p.coords.longitude, name: `Lokasi GPS (${p.coords.latitude.toFixed(4)}, ${p.coords.longitude.toFixed(4)})` }), () => setLocationMessage("GPS ditolak atau gagal. Pilih titik manual di peta."), { timeout: 12000, enableHighAccuracy: true });
  }
  const home = <Home navigate={setScreen} history={history} name={account.name} location={location} locationMessage={locationMessage} onLocate={refreshLocation} onManual={() => setManual(true)} weather={weather} />;
  function renderView() {
    if (manual) return <LocationPicker location={location} onBack={() => setManual(false)} onSave={next => { saveLocation(next); setManual(false); }} />;
    if (screen === "home") return home;
    if (screen === "pesticides") return <PesticideCatalog onBack={() => setScreen("home")} />;
    if (screen === "pesticide-needs") return <PesticideNeeds onBack={() => setScreen("home")} latest={history.find((item): item is HistoryItem => !isNeed(item))} onSave={next => updateHistory([{ ...next, kind: "pesticide", id: Date.now(), savedAt: new Date().toISOString(), location: location ? { ...location } : null }, ...history])} />;
    if (screen === "need-detail" && needDetail) return <><Header title="Detail Kebutuhan Pestisida" onBack={() => setScreen("history")} /><main className="content form-content space-y-4"><p className="text-sm text-slate-700">{formatDate(needDetail.savedAt)}</p><p className="break-words text-sm text-slate-700">{needDetail.location?.name || "Lokasi belum tersedia saat hasil disimpan"}</p>{needDetail.location && <p className="text-sm">{needDetail.location.latitude.toFixed(5)}, {needDetail.location.longitude.toFixed(5)}</p>}<NeedDetails result={needDetail} /></main></>;
    if (screen === "weather" || screen === "education")
      return <WeatherScreen weather={weather} location={location} education={screen === "education"} onBack={() => setScreen("home")} onSwitch={() => setScreen(screen === "education" ? "weather" : "education")} onLocation={() => setManual(true)} />;
    if (screen === "calculator")
      return (
        <Calculator
          onBack={() => setScreen("home")}
          onResult={(next) => {
            const saved: HistoryItem = { ...next, id: Date.now(), savedAt: new Date().toISOString(), location: location ? { ...location } : null };
            updateHistory([saved, ...history]);
            setResult(saved);
            setScreen("result");
          }}
        />
      );
    if (screen === "result" && result)
      return (<>
        <div className="px-5 pt-4 text-sm text-slate-700"><p>{formatDate(result.savedAt)}</p><p className="break-words">{result.location?.name || "Lokasi tidak tersedia saat perhitungan dibuat"}</p>{result.location && <p>{result.location.latitude.toFixed(5)}, {result.location.longitude.toFixed(5)}</p>}</div>
        <Result
          result={result}
          onBack={() => setScreen("calculator")}
          onSave={() => {
            setScreen("history");
          }}
        /></>
      );
    if (screen === "nozzle") return <NozzleCheck onBack={() => setScreen("home")} />;
    if (screen === "history")
      return (
        <History
          items={history}
          onBack={() => setScreen("home")}
          onNew={() => setScreen("calculator")}
          onOpen={item => { if (isNeed(item)) { setNeedDetail(item); setScreen("need-detail"); } else { setResult(item); setScreen("result"); } }}
          onDelete={id => updateHistory(history.filter(item => item.id !== id))}
        />
      );
    if (screen === "account") return <><Header title="Akun Saya" onBack={() => setScreen("home")} /><main className="content form-content"><section className="card space-y-3 p-5"><h1 className="break-words text-xl font-bold">{account.name}</h1><p className="break-words text-sm">{account.email}</p><p className="text-sm">{account.phone || "Nomor HP belum diisi"}</p><p className="text-sm text-slate-600">Akun lokal · Data tersimpan hanya di browser ini. Bukan autentikasi server dan tidak tersinkron antarperangkat.</p><p className="text-sm">{history.length} perhitungan tersimpan</p><button className="primary-button" onClick={onLogout}>Keluar</button></section></main></>;
    if (screen === "report" || screen === "region")
      return <OptReports key={screen} header={<Header title="Laporan Hama" onBack={() => setScreen("home")} />} report={<ReportForm onCreate={() => setScreen("home")} />} />;
    return home;
  }

  return (
    <>
        {storageError && <p role="alert" className="error-message m-4">{storageError}</p>}
        {renderView()}
        {!manual && <BottomNav screen={screen} setScreen={setScreen} />}
    </>
  );
}

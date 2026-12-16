import { FormEvent, useState } from "react";
import { pesticides, sources } from "./pesticides";
import { calculateNeed, NeedInputs, NeedResult } from "./pesticideMath";

export function NeedDetails({ result }: { result: NeedResult }) {
  return <div className="space-y-4">
    {result.product.doseType === "ACUAN_PENELITIAN" && <p className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm font-bold text-red-900">Dosis ini acuan penelitian, bukan rekomendasi label.</p>}
    <section className="rounded-3xl border border-green-200 bg-white p-5 text-sm">
      <h2 className="break-words text-lg font-bold text-green-900">{result.product.name}</h2>
      <p className="mt-2 text-slate-700">{result.product.doseType} · {result.product.dose}</p>
      {result.product.note && <p className="mt-2 text-slate-700">{result.product.note}</p>}
      <dl className="mt-4 space-y-3">{result.rows.map(([label, value]) => <div key={label} className="border-t border-slate-200 pt-3"><dt className="text-slate-600">{label}</dt><dd className="mt-1 break-words font-bold text-slate-900">{value}</dd></div>)}</dl>
      <p className="mt-4 text-slate-700">Sumber: {result.product.source} · {sources[result.product.source]}</p>
    </section>
    <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">Periksa label produk dan status izin terbaru di SIMPES Kementan.</p>
  </div>;
}
export function PesticideNeeds({ onBack, onSave, latest }: { onBack: () => void; onSave: (result: NeedResult) => void; latest: { area: number; sprayVolume: number; tanksPerHa: number } | undefined }) {
  const [id, setId] = useState("");
  const [inputs, setInputs] = useState<NeedInputs>({ area: "", areaUnit: "ha", tank: "", spray: "", holes: "" });
  const [result, setResult] = useState<NeedResult | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState(false);
  const product = pesticides.find(item => item.id === Number(id));
  function change(key: keyof NeedInputs, value: string) {
    setInputs(current => ({ ...current, [key]: value })); setResult(null); setSaved(false); setError(""); setNotice("");
  }
  function submit(event: FormEvent) {
    event.preventDefault(); setError(""); setResult(null); setSaved(false);
    try {
      if (!product) throw new Error("Pilih produk dari database terlebih dahulu.");
      setResult(calculateNeed(product, inputs));
    } catch (err) { setError(err instanceof Error ? err.message : "Perhitungan gagal."); }
  }
  function field(key: keyof NeedInputs, label: string) {
    return <label className="block text-sm font-semibold text-slate-700">{label}<input inputMode="decimal" value={inputs[key]} onChange={e => change(key, e.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900" /></label>;
  }
  return <>
    <header className="page-header px-5 pt-4"><div className="relative z-10 flex items-center gap-3 text-white"><button aria-label="Kembali ke Beranda" onClick={onBack} className="min-h-11 min-w-11 rounded-xl border border-white/50">←</button><h1 className="text-lg font-bold">Kebutuhan Pestisida</h1></div></header>
    <main className="content form-content space-y-4">
      <p className="text-sm text-slate-700">Hitung kebutuhan produk dari dosis database. Fitur ini terpisah dari kalibrasi alat.</p>
      <form onSubmit={submit} noValidate className="space-y-4 rounded-3xl border border-green-200 bg-white p-4">
        <label className="block text-sm font-semibold text-slate-700">Pilih produk<select value={id} onChange={e => { setId(e.target.value); setResult(null); setError(""); setSaved(false); setNotice(""); }} className="mt-2 min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-2 text-sm"><option value="">Pilih dari 10 produk</option>{pesticides.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        {product && <>
          <section className="rounded-2xl bg-green-50 p-3 text-sm text-green-950"><p className="font-bold">{product.doseType} · {product.dose}</p><p className="mt-1">{product.crop} · {product.target}</p>{product.note && <p className="mt-2">{product.note}</p>}</section>
          {product.doseType === "ACUAN_PENELITIAN" && <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-900">Dosis ini acuan penelitian, bukan rekomendasi label.</p>}
          {product.doseType !== "PER_LUBANG" && <>{field("area", "Luas lahan")}<label className="block text-sm font-semibold text-slate-700">Satuan luas<select value={inputs.areaUnit} onChange={e => change("areaUnit", e.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 p-2 text-sm"><option>ha</option><option>m²</option></select></label></>}
          {product.doseType === "KONSENTRASI" && <>
            <button type="button" className="min-h-11 w-full rounded-xl border border-green-800 p-3 text-sm font-bold text-green-900" onClick={() => {
              if (!latest) { setNotice("Belum ada hasil kalibrasi untuk akun ini. Isi manual atau lakukan kalibrasi terlebih dahulu."); return; }
              setInputs(current => ({ ...current, area: String(latest.area), areaUnit: "ha", tank: String(latest.sprayVolume / latest.tanksPerHa), spray: String(latest.sprayVolume) }));
              setResult(null); setSaved(false); setError(""); setNotice("Luas, volume tangki, dan volume semprot diambil dari kalibrasi terakhir akun ini. Tetap dapat diubah manual.");
            }}>Ambil dari hasil kalibrasi terakhir</button>
            {notice && <p role="status" className="text-sm text-slate-700">{notice}</p>}
            {field("tank", "Volume tangki (L)")}{field("spray", "Volume semprot (L/ha)")}
          </>}
          {product.doseType === "PER_LUBANG" && <>{field("holes", "Jumlah lubang tanam")}<p className="text-sm text-slate-700">Larutan per lubang: 0,2 L. Perhitungan bukan per hektare.</p></>}
        </>}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-900">{error}</p>}
        <button type="submit" className="primary-button">Hitung Kebutuhan Pestisida</button>
      </form>
      {result && <section aria-label="Hasil kebutuhan pestisida" className="space-y-4"><h2 className="text-lg font-bold">Hasil kebutuhan</h2><NeedDetails result={result} /><button disabled={saved} onClick={() => { onSave(result); setSaved(true); }} className="primary-button">{saved ? "Sudah ditambahkan ke Riwayat" : "Simpan ke Riwayat"}</button></section>}
      {!result && <p className="text-sm text-slate-700">Periksa label produk dan status izin terbaru di SIMPES Kementan.</p>}
    </main>
  </>;
}

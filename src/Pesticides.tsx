import { useEffect, useRef, useState } from "react";
import { Pesticide, pesticides, sources } from "./pesticides";

const disclaimer = "Data kompilasi sekunder. Periksa label produk dan status izin terbaru di SIMPES Kementan sebelum digunakan.";
function ResearchBadge({ product }: { product: Pesticide }) {
  return product.doseType === "ACUAN_PENELITIAN" ? <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-bold text-red-900">Acuan penelitian, bukan rekomendasi lapangan</p> : null;
}
function PageHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return <header className="page-header px-5 pt-4"><div className="relative z-10 flex items-center gap-3 text-white"><button className="min-h-11 min-w-11 rounded-xl border border-white/50 text-xl" aria-label="Kembali" onClick={onBack}>←</button><h1 className="text-xl font-bold">{title}</h1></div></header>;
}
export function PesticideCatalog({ onBack, initialProductId }: { onBack: () => void; initialProductId?: number }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [crop, setCrop] = useState("");
  const [target, setTarget] = useState("");
  const [selected, setSelected] = useState<Pesticide | null>(() => pesticides.find(product => product.id === initialProductId) ?? null);
  const [about, setAbout] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastProduct = useRef<number | null>(null);
  const restore = useRef(false);
  useEffect(() => {
    if (selected || about) heading.current?.focus();
    else if (restore.current && lastProduct.current !== null) {
      document.getElementById(`pesticide-${lastProduct.current}`)?.focus();
      restore.current = false;
    }
  }, [selected, about]);
  function back() {
    if (about) setAbout(false);
    else if (initialProductId !== undefined) onBack();
    else if (selected) { restore.current = true; setSelected(null); }
    else onBack();
  }
  const filtered = pesticides.filter(product =>
    (!type || product.type === type) && (!crop || product.crop === crop) && (!target || product.target === target) &&
    [product.name, product.active, product.content, product.crop, product.target, product.type, product.dose, product.note, sources[product.source]].join(" ").toLocaleLowerCase("id").includes(query.trim().toLocaleLowerCase("id"))
  );
  const filters = [
    { label: "Jenis", key: "type" as const, value: type, change: setType },
    { label: "Tanaman", key: "crop" as const, value: crop, change: setCrop },
    { label: "OPT", key: "target" as const, value: target, change: setTarget },
  ];
  return <>
    <PageHeader title={about ? "Tentang" : selected ? "Detail Pestisida" : "Database Pestisida"} onBack={back} />
    <main className="content form-content space-y-4 text-sm">
      {about ? <>
        <section className="rounded-3xl border border-green-200 bg-white p-5">
          <h2 ref={heading} tabIndex={-1} className="text-xl font-bold text-green-900">Tentang database</h2>
          <p className="mt-3 leading-relaxed text-slate-700">Katalog referensi berisi tepat 10 data kompilasi yang diberikan. Data statis tersedia di aplikasi, bukan daftar izin terkini atau rekomendasi penggunaan. Satuan dan tipe dosis tidak dikonversi.</p>
          <p className="mt-3 leading-relaxed text-slate-700">{disclaimer}</p>
        </section>
        <h2 className="text-lg font-bold">Daftar sumber</h2>
        {Object.entries(sources).map(([id, title]) => <article key={id} className="rounded-3xl border border-slate-200 bg-white p-5"><p className="font-bold text-green-900">{id}</p><h3 className="mt-2 leading-relaxed text-slate-800">{title}</h3></article>)}
      </> : selected ? <>
        <section className="rounded-3xl border border-green-200 bg-white p-5">
          <p className="font-semibold text-green-900">{selected.type}</p>
          <h2 ref={heading} tabIndex={-1} className="mt-2 break-words text-xl font-extrabold text-slate-900">{selected.name}</h2>
          <ResearchBadge product={selected} />
          <dl className="mt-5 space-y-4">
            {[["Bahan aktif", selected.active], ["Kadar / formulasi", selected.content], ["Tanaman / lahan", selected.crop], ["OPT", selected.target], ["Tipe dosis", selected.doseType], ["Dosis", selected.dose], ["Catatan", selected.note || "Tidak ada catatan tambahan pada data yang diberikan."], ["Sumber", `${selected.source} · ${sources[selected.source]}`]].map(([label, value]) => <div key={label} className="border-t border-slate-100 pt-3"><dt className="text-slate-600">{label}</dt><dd className="mt-1 break-words font-semibold leading-relaxed text-slate-900">{value}</dd></div>)}
          </dl>
        </section>
        <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 leading-relaxed text-amber-950">{disclaimer}</p>
        <button onClick={() => setAbout(true)} className="min-h-11 w-full rounded-2xl border border-green-800 p-3 font-bold text-green-900">Tentang & daftar sumber</button>
      </> : <>
        <section className="rounded-3xl border border-green-200 bg-white p-4">
          <h2 className="text-lg font-bold text-green-900">Referensi pestisida</h2>
          <p className="mt-2 leading-relaxed text-slate-700">10 data kompilasi · Telusuri produk, bahan aktif, tanaman, atau organisme pengganggu tanaman (OPT).</p>
          <label className="mt-4 block font-semibold text-slate-700">Cari pestisida<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Nama produk atau bahan aktif" className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 placeholder:text-slate-600" /></label>
          <div className="mt-4 space-y-3">{filters.map(filter => <label key={filter.key} className="block font-semibold text-slate-700">{filter.label}<select value={filter.value} onChange={e => filter.change(e.target.value)} className="mt-2 min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-2 text-sm text-slate-900"><option value="">Semua {filter.label.toLowerCase()}</option>{[...new Set(pesticides.map(product => product[filter.key]))].map(value => <option key={value} value={value}>{value}</option>)}</select></label>)}</div>
          <button onClick={() => { setQuery(""); setType(""); setCrop(""); setTarget(""); }} className="mt-3 min-h-11 font-bold text-green-900 underline">Reset pencarian & filter</button>
        </section>
        <div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="font-semibold text-slate-700">{filtered.length} dari 10 produk</p><button onClick={() => setAbout(true)} className="min-h-11 font-bold text-green-900 underline">Tentang & sumber</button></div>
        {filtered.map(product => <button id={`pesticide-${product.id}`} key={product.id} onClick={() => { lastProduct.current = product.id; setSelected(product); }} className="block w-full rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm">
          <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-900">{product.type}</span>
          <h2 className="mt-3 break-words text-lg font-bold text-slate-900">{product.name}</h2>
          <p className="mt-2 leading-relaxed text-slate-700">{product.crop}</p>
          <p className="mt-1 leading-relaxed text-slate-700">{product.target}</p>
          <p className="mt-3 font-bold text-green-900">{product.doseType} · {product.dose}</p>
          {product.note && <p className="mt-1 text-slate-700">{product.note}</p>}
          <ResearchBadge product={product} />
          <span className="mt-4 block font-bold text-green-900">Lihat detail · {product.source} →</span>
        </button>)}
        {!filtered.length && <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-6 text-center"><h2 className="font-bold">Produk tidak ditemukan</h2><p className="mt-2 text-slate-700">Coba kata kunci lain atau reset filter di atas.</p></section>}
      </>}
    </main>
  </>;
}

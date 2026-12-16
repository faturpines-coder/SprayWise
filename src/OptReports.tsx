import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { PesticideCatalog } from "./Pesticides";
import { commodities, forecastNotice, forecastTitle, hectares, nationalTotal } from "./optForecast";
import type { Opt } from "./optForecast";

function Tabs({ id, label, items, index, onChange, columns }: { id: string; label: string; items: string[]; index: number; onChange: (index: number) => void; columns: string }) {
  return <div role="tablist" aria-label={label} className={`grid ${columns} gap-1 rounded-2xl border border-green-100 bg-green-50 p-1`}>
    {items.map((item, i) => <button key={item} role="tab" id={`${id}-tab-${i}`} aria-selected={i === index} aria-controls={`${id}-panel-${i}`} tabIndex={i === index ? 0 : -1} onClick={() => onChange(i)} onKeyDown={event => {
      const next = event.key === "ArrowRight" ? (i + 1) % items.length : event.key === "ArrowLeft" ? (i + items.length - 1) % items.length : event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : null;
      if (next !== null) { event.preventDefault(); onChange(next); document.getElementById(`${id}-tab-${next}`)?.focus(); }
    }} className={`min-h-11 rounded-xl px-2 py-2 text-sm font-bold ${i === index ? "bg-[#0B5D2E] text-white" : "text-green-950"}`}>{item}</button>)}
  </div>;
}

export function OptReports({ report, header }: { report: ReactNode; header: ReactNode }) {
  const [tab, setTab] = useState(0);
  const [crop, setCrop] = useState(0);
  const [detail, setDetail] = useState<Opt | null>(null);
  const [productId, setProductId] = useState<number | null>(null);
  const mainId = useId();
  const cropId = useId();
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<string | null>(null);
  const commodity = commodities[crop];
  useEffect(() => {
    if (detail && !productId) detailHeading.current?.focus();
    else if (!detail && trigger.current) {
      document.getElementById(trigger.current)?.focus();
      trigger.current = null;
    }
  }, [detail, productId]);
  function open(opt: Opt, id: string) { trigger.current = id; setDetail(opt); }

  return <>
    <div hidden={productId !== null}>
      {header}
      <main className="content form-content">
        <Tabs id={mainId} label="Laporan hama" items={["Prakiraan OPT", "Laporan Saya"]} index={tab} onChange={setTab} columns="grid-cols-2" />
        <section role="tabpanel" id={`${mainId}-panel-1`} aria-labelledby={`${mainId}-tab-1`} hidden={tab !== 1}>{report}</section>
        <section role="tabpanel" id={`${mainId}-panel-0`} aria-labelledby={`${mainId}-tab-0`} hidden={tab !== 0}>
          {detail ? <article className="card mt-4 p-5 text-sm">
            <button className="min-h-11 font-bold text-green-900 underline" onClick={() => setDetail(null)}>← Kembali ke prakiraan</button>
            <p className="mt-3 font-bold text-green-900">{commodity.name} · MT 2026/2027</p>
            <h2 ref={detailHeading} tabIndex={-1} className="mt-1 text-xl font-extrabold">{detail.name}</h2>
            <p className="mt-4 text-3xl font-extrabold text-green-900">{hectares(detail.area)}</p>
            <p className="mt-1 font-semibold text-slate-700">Luas prakiraan nasional</p>
            <h3 className="mt-5 font-bold">Catatan interpretasi</h3>
            <p className="mt-2 leading-relaxed text-slate-700">{forecastNotice} Gunakan angka ini sebagai gambaran musim tanam, bukan konfirmasi kondisi di lahan tertentu.</p>
            {detail.productId && <button className="primary-button mt-4" onClick={() => setProductId(detail.productId!)}>Lihat produk terkait</button>}
            <p className="mt-4 rounded-xl bg-amber-50 p-3 text-amber-950">Periksa label produk dan status izin di SIMPES sebelum digunakan.</p>
          </article> : <div className="mt-4 space-y-5">
            <div>
              <h2 className="text-2xl font-extrabold leading-tight text-slate-900">{forecastTitle}</h2>
              <p className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">{forecastNotice}</p>
            </div>
            <section className="rounded-3xl bg-linear-to-br from-[#0B5D2E] to-[#10648E] p-5 text-white shadow-md">
              <h3 className="text-sm font-bold">Total nasional</h3>
              <p className="mt-2 text-4xl font-extrabold tabular-nums">{hectares(nationalTotal)}</p>
              <p className="mt-2 text-sm">Tabel di bawah hanya mencakup Padi dan Jagung, bukan seluruh total nasional.</p>
            </section>
            <section className="card space-y-4 p-4">
              <h3 className="text-lg font-extrabold">Luas prakiraan per OPT</h3>
              <Tabs id={cropId} label="Komoditas" items={commodities.map(item => item.name)} index={crop} onChange={setCrop} columns="grid-cols-2" />
              {commodities.map((item, i) => <div key={item.name} role="tabpanel" id={`${cropId}-panel-${i}`} aria-labelledby={`${cropId}-tab-${i}`} hidden={i !== crop}>
                {i === crop && (
                  <table className="w-full text-sm">
                    <caption className="mb-2 text-left font-bold text-slate-900">Tabel prakiraan · {item.name}</caption>
                    <thead className="bg-green-50 text-green-900"><tr><th scope="col" className="p-2 text-left">OPT</th><th scope="col" className="p-2 text-right">Luas (ha)</th></tr></thead>
                    <tbody>{item.entries.map((opt, index) => {
                      const id = `${cropId}-row-${index}`;
                      return <tr key={opt.name} className="border-b border-slate-100"><th scope="row" className="text-left"><button id={id} onClick={() => open(opt, id)} className="min-h-11 p-2 text-left font-semibold text-green-900 underline">{opt.name}</button></th><td className="whitespace-nowrap p-2 text-right tabular-nums">{opt.area.toLocaleString("id-ID")}</td></tr>;
                    })}</tbody>
                    <tfoot className="bg-green-50 font-bold text-green-950"><tr><th scope="row" className="p-2 text-left">TOTAL</th><td className="p-2 text-right tabular-nums">{item.total.toLocaleString("id-ID")}</td></tr></tfoot>
                  </table>
                )}
              </div>)}
            </section>
            <footer className="rounded-2xl bg-slate-100 p-4 text-sm leading-relaxed text-slate-700">
              <p><strong>Sumber:</strong> BBPOPT, Kementan, 2026.</p>
            </footer>
          </div>}
        </section>
      </main>
    </div>
    {productId !== null && <PesticideCatalog initialProductId={productId} onBack={() => setProductId(null)} />}
  </>;
}

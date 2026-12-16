import type { Pesticide } from "./pesticides";
import type { LocationData } from "./local";

export type NeedInputs = { area: string; areaUnit: string; tank: string; spray: string; holes: string };
export type NeedResult = { product: Pesticide; inputs: NeedInputs; rows: [string, string][]; total: string };
export type NeedHistory = NeedResult & { kind: "pesticide"; id: number; savedAt: string; location: LocationData | null };
const fmt = (value: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 6 }).format(value);
export function calculateNeed(product: Pesticide, inputs: NeedInputs): NeedResult {
  function positive(key: keyof NeedInputs) {
    const value = Number(inputs[key].trim().replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) throw new Error("Semua input wajib diisi dengan angka lebih dari 0.");
    return value;
  }
  const match = product.dose.match(/^([\d,]+)(?:-([\d,]+))?\s+(ml|L|kg|g)/);
  if (!match) throw new Error("Format dosis tidak didukung.");
  const min = Number(match[1].replace(",", "."));
  const max = match[2] ? Number(match[2].replace(",", ".")) : min;
  const unit = match[3];
  const quantity = (factor: number) => {
    if (![min * factor, max * factor].every(Number.isFinite)) throw new Error("Hasil terlalu besar. Periksa input.");
    return min === max ? `${fmt(min * factor)} ${unit}` : `${fmt(min * factor)}–${fmt(max * factor)} ${unit} (minimum–maksimum)`;
  };
  const rows: [string, string][] = [];
  let total: string;
  if (product.doseType === "PER_LUBANG") {
    const holes = positive("holes");
    if (!Number.isInteger(holes)) throw new Error("Jumlah lubang tanam harus bilangan bulat.");
    const solution = 0.2 * holes;
    total = quantity(solution);
    rows.push(["Jumlah lubang tanam", fmt(holes)], ["Larutan per lubang", "0,2 L"], ["Total larutan", `${fmt(solution)} L`]);
  } else {
    const area = positive("area") / (inputs.areaUnit === "m²" ? 10000 : 1);
    if (area <= 0) throw new Error("Luas lahan terlalu kecil.");
    rows.push(["Luas lahan", `${fmt(area)} ha`]);
    if (product.doseType === "KONSENTRASI") {
      const tank = positive("tank"), spray = positive("spray");
      const solution = spray * area;
      total = quantity(solution);
      if (!Number.isFinite(solution / tank)) throw new Error("Hasil terlalu besar. Periksa input.");
      rows.push(["Volume tangki", `${fmt(tank)} L`], ["Volume semprot", `${fmt(spray)} L/ha`], ["Produk per tangki", quantity(tank)], ["Total larutan", `${fmt(solution)} L`], ["Total tangki", `${fmt(solution / tank)} tangki`]);
    } else {
      total = quantity(area);
    }
  }
  rows.push(["Total produk", total]);
  return { product: { ...product }, inputs: { ...inputs }, rows, total };
}

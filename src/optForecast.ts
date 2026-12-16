export const forecastTitle = "Prakiraan Serangan OPT MT 2026/2027";
export const forecastNotice = "Hasil prakiraan BBPOPT, bukan catatan serangan aktual.";
export const nationalTotal = 198454;
export type Opt = { name: string; area: number; productId?: 6 | 8 };
export const commodities: { name: string; total: number; entries: Opt[] }[] = [
  { name: "Padi", total: 158457, entries: [
    { name: "Penggerek batang padi", area: 47899, productId: 6 }, { name: "Wereng batang cokelat", area: 15136 },
    { name: "Tikus", area: 45428 }, { name: "Blas", area: 19483 }, { name: "Hawar daun bakteri", area: 26498 },
    { name: "Tungro", area: 3801 }, { name: "Kerdil", area: 212 },
  ] },
  { name: "Jagung", total: 38201, entries: [
    { name: "Bulai", area: 1925 }, { name: "Lalat bibit", area: 446 }, { name: "Penggerek batang", area: 1331 },
    { name: "Penggerek tongkol", area: 1500 }, { name: "Tikus", area: 5796 },
    { name: "Ulat grayak S. litura", area: 6431 }, { name: "Ulat grayak S. frugiperda", area: 20772, productId: 8 },
  ] },
];

export const hectares = (area: number) => `${area.toLocaleString("id-ID")} ha`;

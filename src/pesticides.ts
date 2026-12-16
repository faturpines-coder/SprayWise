export const sources = {
  S1: "Kepmentan 777/KPTS/SR.330/M/12/2020",
  S2: "BPP SDMP Kementan 2025 (6 Tepat Pestisida)",
  S3: "BRMP Babel 2024 (SNI 7313:2008 PHT cabai)",
  S4: "BBPP Kupang 2023 (ulat tentara jagung)",
  S5: "Jurnal Teknologi Industri Pertanian (pestisida pada tanah gambut)",
} as const;

export type Pesticide = {
  id: number; name: string; type: string; active: string; content: string;
  crop: string; target: string; doseType: string; dose: string; note: string;
  source: keyof typeof sources;
};
export const pesticides: Pesticide[] = [
  { id: 1, name: "Profenofos (produk tidak disebutkan)", type: "Insektisida", active: "Profenofos", content: "kadar tidak dicantumkan", crop: "tanaman tidak spesifik", target: "Ulat grayak (Spodoptera exigua)", doseType: "PER_HA", dose: "0,8 L/ha", note: "info: 2 ml/L, volume semprot 400 L/ha", source: "S2" },
  { id: 2, name: "Sidamin 865 SL", type: "Herbisida", active: "2,4-D dimetil amina", content: "2,4-D dimetil amina 865 g/L", crop: "Kakao menghasilkan", target: "Gulma daun lebar (Ageratum conyzoides, Hyptis capitata)", doseType: "PER_HA", dose: "2-3 L/ha", note: "volume tinggi", source: "S1" },
  { id: 3, name: "Karbofuran (produk tidak disebutkan)", type: "Nematisida", active: "Karbofuran", content: "kadar tidak dicantumkan", crop: "lahan, komoditas tidak dirinci", target: "Nematoda tanah", doseType: "PER_HA", dose: "60 kg/ha", note: "perlakuan tanah saat populasi nematoda ditemukan", source: "S3" },
  { id: 4, name: "Fipronil 0,3 G", type: "Insektisida", active: "Fipronil", content: "Fipronil 0,3% granula", crop: "lahan, komoditas tidak dirinci", target: "Uret dan orong-orong", doseType: "PER_HA", dose: "15 kg/ha", note: "", source: "S3" },
  { id: 5, name: "Paraquat diklorida (produk tidak disebutkan)", type: "Herbisida", active: "Paraquat diklorida", content: "kadar tidak dicantumkan", crop: "Tanah gambut (penelitian)", target: "Gulma umum", doseType: "ACUAN_PENELITIAN", dose: "4 L/ha", note: "", source: "S5" },
  { id: 6, name: "Emacel 30 EC", type: "Insektisida", active: "Emamektin benzoat", content: "Emamektin benzoat 30 g/L", crop: "Padi sawah", target: "Penggerek batang padi kuning (Scirpophaga incertulas)", doseType: "KONSENTRASI", dose: "2 ml/L", note: "dosis per ha tidak dinyatakan", source: "S1" },
  { id: 7, name: "Marshal 200 EC", type: "Insektisida/akarisida", active: "Karbosulfan", content: "Karbosulfan 200 g/L", crop: "Cabai merah", target: "Tungau (Tetranychus sp.)", doseType: "KONSENTRASI", dose: "1,5-3 ml/L", note: "dosis per ha tidak dinyatakan", source: "S1" },
  { id: 8, name: "Emamektin benzoat (produk tidak disebutkan)", type: "Insektisida", active: "Emamektin benzoat", content: "kadar tidak disebutkan", crop: "Jagung", target: "Ulat grayak jagung (Spodoptera frugiperda)", doseType: "PER_HA", dose: "225 g produk/ha", note: "info: 0,75 g/L", source: "S4" },
  { id: 9, name: "Oksitetrasiklin (produk tidak disebutkan)", type: "Bakterisida", active: "Oksitetrasiklin", content: "kadar tidak disebutkan", crop: "lahan endemis layu, komoditas tidak dirinci", target: "Layu bakteri", doseType: "PER_LUBANG", dose: "1 ml/L, 200 ml larutan per lubang tanam", note: "bukan per ha", source: "S3" },
  { id: 10, name: "BPMC (produk tidak disebutkan)", type: "Insektisida", active: "BPMC", content: "kadar tidak dicantumkan", crop: "Tanah gambut (penelitian)", target: "OPT tidak disebutkan", doseType: "ACUAN_PENELITIAN", dose: "1 L/ha", note: "", source: "S5" },
];

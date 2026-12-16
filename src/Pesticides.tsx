import { useEffect, useRef, useState } from "react";

interface PestRecommendation {
  id: string;
  name: string;
  scientificName: string;
  hostCrop: string;
  symptoms: string;
  activeIngredients: string;
  chemicalNotes: string;
  naturalAlternative: string;
  naturalComponents: string;
  naturalNotes: string;
  ipmActions: string;
}

const pestDataset: PestRecommendation[] = [
  {
    id: "H001",
    name: "Wereng batang cokelat",
    scientificName: "Nilaparvata lugens",
    hostCrop: "Padi",
    symptoms: "Mengisap cairan tanaman; dapat menyebabkan hopperburn dan berperan sebagai vektor virus.",
    activeIngredients: "Pymetrozine; dinotefuran; triflumezopyrim",
    chemicalNotes: "Insektisida; pilih hanya produk yang labelnya mencantumkan padi dan wereng batang cokelat.",
    naturalAlternative: "Ekstrak mimba (Azadirachta indica)",
    naturalComponents: "Azadirachtin dan senyawa limonoid",
    naturalNotes: "Berpotensi sebagai penghambat makan dan pertumbuhan; efektivitas lapangan perlu diuji.",
    ipmActions: "Tanam serempak; pemupukan berimbang; pantau populasi; konservasi laba-laba dan predator; hindari insektisida spektrum luas yang memicu resurjensi."
  },
  {
    id: "H002",
    name: "Penggerek batang padi",
    scientificName: "Scirpophaga incertulas",
    hostCrop: "Padi",
    symptoms: "Larva menggerek batang; gejala sundep pada fase vegetatif dan beluk pada fase generatif.",
    activeIngredients: "Klorantraniliprol; dimehipo; spinetoram",
    chemicalNotes: "Insektisida; periksa sasaran, stadia hama, waktu aplikasi, dan pembatasan label.",
    naturalAlternative: "Ekstrak mimba",
    naturalComponents: "Azadirachtin dan limonoid",
    naturalNotes: "Potensi mengganggu makan/perkembangan; tidak menggantikan pemantauan dan pengelolaan jerami/tunggul.",
    ipmActions: "Pengamatan kelompok telur; pengumpulan kelompok telur; pengelolaan tunggul/jerami sesuai rekomendasi lokal; parasitoid telur seperti Trichogramma spp. bila tersedia dan sesuai."
  },
  {
    id: "H003",
    name: "Tikus sawah",
    scientificName: "Rattus argentiventer",
    hostCrop: "Padi",
    symptoms: "Memotong anakan dan malai; kerusakan dapat terjadi sejak persemaian hingga menjelang panen.",
    activeIngredients: "Rodentisida terdaftar bila diperlukan",
    chemicalNotes: "Bukan insektisida. Utamakan pengendalian tikus terpadu; penggunaan umpan beracun harus mengikuti label dan prosedur keselamatan.",
    naturalAlternative: "Tidak ada bahan nabati yang dapat dianggap pengendali utama yang andal",
    naturalComponents: "—",
    naturalNotes: "Gunakan TBS, sanitasi habitat, gropyokan terkoordinasi, dan pengelolaan waktu tanam; bahan penolak perlu bukti uji.",
    ipmActions: "Tanam serempak; sanitasi habitat; TBS (Trap Barrier System); pengemposan lubang aktif sesuai panduan; pengendalian bersama satu hamparan."
  },
  {
    id: "H004",
    name: "Ulat grayak frugiperda",
    scientificName: "Spodoptera frugiperda",
    hostCrop: "Jagung",
    symptoms: "Larva merusak daun, titik tumbuh, dan bagian tongkol.",
    activeIngredients: "Klorantraniliprol; emamektin benzoat; spinetoram",
    chemicalNotes: "Insektisida; rotasi kelompok cara kerja (IRAC) dan hindari aplikasi berulang dengan kelompok sama.",
    naturalAlternative: "Mimba; formulasi Bt yang sesuai",
    naturalComponents: "Azadirachtin; toksin Bacillus thuringiensis",
    naturalNotes: "Mimba berpotensi sebagai antifeedant; Bt merupakan agen mikroba, bukan ekstrak tanaman. Pastikan strain/produk sesuai sasaran.",
    ipmActions: "Pengamatan rutin titik tumbuh; musnahkan kelompok telur/larva pada serangan terbatas; konservasi musuh alami; gunakan varietas dan praktik budidaya sesuai rekomendasi setempat."
  },
  {
    id: "H005",
    name: "Penggerek batang jagung",
    scientificName: "Ostrinia furnacalis",
    hostCrop: "Jagung",
    symptoms: "Larva menggerek batang atau tongkol dan dapat menyebabkan tanaman mudah patah.",
    activeIngredients: "Klorantraniliprol; emamektin benzoat",
    chemicalNotes: "Pastikan produk terdaftar untuk jagung dan penggerek batang; efektivitas dipengaruhi larva yang sudah masuk batang.",
    naturalAlternative: "Mimba; agen hayati yang terdaftar/teruji",
    naturalComponents: "Azadirachtin; bergantung pada agen hayati",
    naturalNotes: "Efektivitas bahan semprot terbatas setelah larva masuk ke dalam batang.",
    ipmActions: "Pengelolaan sisa tanaman; pemantauan gejala; tanam serempak; manfaatkan parasitoid telur bila sesuai dan tersedia."
  },
  {
    id: "H006",
    name: "Lalat buah",
    scientificName: "Bactrocera spp.",
    hostCrop: "Beragam buah dan sayuran buah",
    symptoms: "Larva berkembang di dalam buah sehingga buah busuk atau gugur.",
    activeIngredients: "Spinosad atau insektisida lain yang terdaftar untuk komoditas/sasaran",
    chemicalNotes: "Utamakan perangkap, sanitasi, dan umpan beracun terdaftar; jangan menyemprot buah tanpa dasar label.",
    naturalAlternative: "Perangkap metil eugenol untuk spesies jantan yang responsif; umpan protein",
    naturalComponents: "Metil eugenol / senyawa atraktan; bukan pestisida nabati",
    naturalNotes: "Gunakan bersama sanitasi buah terserang dan pembungkusan buah. Atraktan harus disesuaikan dengan spesies.",
    ipmActions: "Sanitasi dan pemusnahan buah terserang; pembungkusan buah; perangkap atraktan sesuai spesies; panen tepat waktu."
  },
  {
    id: "H007",
    name: "Kutu kebul",
    scientificName: "Bemisia tabaci",
    hostCrop: "Cabai, tomat, kedelai, dan tanaman lain",
    symptoms: "Nimfa dan imago mengisap cairan; beberapa populasi menularkan virus tanaman.",
    activeIngredients: "Buprofezin; asetamiprid; imidakloprid",
    chemicalNotes: "Periksa registrasi untuk tanaman dan sasaran; perhatikan risiko resistensi dan dampak terhadap musuh alami.",
    naturalAlternative: "Ekstrak mimba; sabun insektisida yang sesuai",
    naturalComponents: "Azadirachtin; garam kalium asam lemak pada sabun insektisida",
    naturalNotes: "Uji pada sebagian kecil tanaman; hindari fitotoksisitas dan dampak pada organisme non-target.",
    ipmActions: "Gunakan bibit sehat; pasang perangkap kuning untuk pemantauan; kendalikan gulma inang; konservasi parasitoid Encarsia/Eretmocerus dan predator."
  },
  {
    id: "H008",
    name: "Penggerek buah kopi",
    scientificName: "Hypothenemus hampei",
    hostCrop: "Kopi",
    symptoms: "Betina membuat lubang pada buah dan berkembang biak di dalam biji kopi.",
    activeIngredients: "Tidak menjadikan insektisida sebagai pilihan utama",
    chemicalNotes: "Utamakan petik buah terserang, sanitasi, pemangkasan sesuai rekomendasi, dan agen hayati yang sesuai.",
    naturalAlternative: "Beauveria bassiana",
    naturalComponents: "Konidia jamur entomopatogen",
    naturalNotes: "Agen hayati; gunakan formulasi dan cara aplikasi yang terdaftar/teruji, disertai sanitasi buah.",
    ipmActions: "Petik buah terserang dan buah sisa; sanitasi kebun; panen sering dan tuntas; pemangkasan untuk memperbaiki kondisi kebun; pertimbangkan Beauveria bassiana."
  },
  {
    id: "H009",
    name: "Ulat grayak",
    scientificName: "Spodoptera litura",
    hostCrop: "Kedelai, sayuran, dan tanaman lain",
    symptoms: "Larva memakan daun dan dapat menyebabkan defoliasi.",
    activeIngredients: "Indoksakarb; emamektin benzoat; spinosad/spinetoram",
    chemicalNotes: "Pilih produk terdaftar untuk tanaman sasaran; aplikasi ditujukan pada stadia larva rentan sesuai label.",
    naturalAlternative: "Mimba; Bacillus thuringiensis; Beauveria bassiana",
    naturalComponents: "Azadirachtin; toksin Bt; konidia jamur",
    naturalNotes: "Pilih produk/strain yang sesuai; efektivitas dipengaruhi stadia larva, kelembapan, sinar UV, dan cara aplikasi.",
    ipmActions: "Pemantauan telur dan larva muda; pengumpulan kelompok telur; konservasi parasitoid dan predator; rotasi tanaman dan sanitasi sisa tanaman."
  },
  {
    id: "H010",
    name: "Keong mas",
    scientificName: "Pomacea canaliculata",
    hostCrop: "Padi",
    symptoms: "Memakan bibit dan tanaman padi muda, terutama pada lahan tergenang.",
    activeIngredients: "Niklosamida atau moluskisida terdaftar lainnya",
    chemicalNotes: "Gunakan hanya produk yang labelnya mencantumkan padi dan keong mas; perhatikan organisme air non-target.",
    naturalAlternative: "Pengumpulan telur/keong; pemanfaatan bebek secara terkelola",
    naturalComponents: "—",
    naturalNotes: "Bahan tumbuhan seperti ekstrak pepaya belum dapat dianggap rekomendasi baku tanpa data dosis, keamanan, dan uji lapangan.",
    ipmActions: "Kumpulkan kelompok telur dan keong; gunakan saringan pada saluran masuk; atur air; tanam bibit cukup umur; bebek dapat dimanfaatkan secara terkelola."
  }
];

const referenceSources = [
  { code: "Kementan PSP", title: "Direktorat Jenderal Prasarana dan Sarana Pertanian (Registrasi & Informasi Pestisida) — psp.pertanian.go.id" },
  { code: "Ditjenbun", title: "Direktorat Jenderal Perkebunan (Pengendalian OPT Perkebunan) — ditjenbun.pertanian.go.id" },
  { code: "Pustaka Kementan", title: "Pustaka Kementerian Pertanian (Teknologi & Pengendalian OPT) — pustaka.bppsdmp.pertanian.go.id" },
  { code: "IRAC", title: "Insecticide Resistance Action Committee (Klasifikasi Kelompok Cara Kerja) — irac-online.org" },
  { code: "FAO IPM", title: "Food and Agriculture Organization (Integrated Pest Management) — fao.org" }
];

const disclaimer = "Kerangka awal basis pengetahuan PHT. Dosis produk tidak ditentukan hanya dari bahan aktif karena bergantung pada kadar dan formulasi kemasan. Periksa label terdaftar Kementan serta rekomendasi POPT/penyuluh setempat.";

function PageHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="page-header px-5 pt-4">
      <div className="relative z-10 flex items-center gap-3 text-white">
        <button className="min-h-11 min-w-11 rounded-xl border border-white/50 text-xl" aria-label="Kembali" onClick={onBack}>←</button>
        <h1 className="text-xl font-bold">{title}</h1>
      </div>
    </header>
  );
}

export function PesticideCatalog({ onBack, initialProductId }: { onBack: () => void; initialProductId?: number }) {
  const [query, setQuery] = useState("");
  const [crop, setCrop] = useState("");
  const [selected, setSelected] = useState<PestRecommendation | null>(null);
  const [about, setAbout] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastPest = useRef<string | null>(null);
  const restore = useRef(false);

  useEffect(() => {
    if (selected || about) heading.current?.focus();
    else if (restore.current && lastPest.current !== null) {
      document.getElementById(`pest-${lastPest.current}`)?.focus();
      restore.current = false;
    }
  }, [selected, about]);

  function back() {
    if (about) setAbout(false);
    else if (selected) { restore.current = true; setSelected(null); }
    else onBack();
  }

  const filtered = pestDataset.filter(pest =>
    (!crop || pest.hostCrop === crop) &&
    [
      pest.id,
      pest.name,
      pest.scientificName,
      pest.hostCrop,
      pest.symptoms,
      pest.activeIngredients,
      pest.naturalAlternative,
      pest.naturalComponents
    ].join(" ").toLocaleLowerCase("id").includes(query.trim().toLocaleLowerCase("id"))
  );

  return (
    <>
      <PageHeader title={about ? "Tentang & Rujukan" : selected ? "Rekomendasi Pengendalian" : "Hama & Bahan Aktif"} onBack={back} />
      <main className="content form-content space-y-4 text-sm">
        {about ? (
          <>
            <section className="rounded-3xl border border-green-200 bg-white p-5">
              <h2 ref={heading} tabIndex={-1} className="text-xl font-bold text-green-900">Tentang Basis Pengetahuan PHT</h2>
              <p className="mt-3 leading-relaxed text-slate-700">
                Memuat 10 contoh hama penting pertanian di Indonesia beserta kandidat bahan aktif pestisida, pilihan bahan alami/nabati, dan tindakan pengendalian nonkimia.
              </p>
              <p className="mt-3 leading-relaxed text-slate-700">
                <strong>Mengapa dosis

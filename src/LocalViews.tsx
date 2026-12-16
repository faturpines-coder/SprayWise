import { FormEvent, useState } from "react";
import { Account, load, LocationData, passwordHash, store } from "./local";

export function Auth({ onLogin }: { onLogin: (account: Account) => void }) {
  const [register, setRegister] = useState(() => load<Account[]>("spraywise-accounts", []).length === 0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim().toLowerCase();
    const password = String(data.get("password"));
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Isi alamat email yang valid, misalnya nama@email.com.");
      return;
    }
    if (!password || (register && password.length < 8)) {
      setError(register ? "Kata sandi untuk akun baru minimal 8 karakter." : "Isi kata sandi Anda terlebih dahulu.");
      return;
    }
    setBusy(true); setError("");
    try {
      const accounts = load<Account[]>("spraywise-accounts", []);
      let account = accounts.find(item => item.email === email);
      if (register) {
        if (account) throw new Error("Email sudah terdaftar. Silakan masuk.");
        const name = String(data.get("name")).trim();
        if (!name) throw new Error("Nama wajib diisi.");
        const salt = crypto.randomUUID();
        account = { id: crypto.randomUUID(), email, name, phone: String(data.get("phone") || "").trim(), salt, hash: await passwordHash(password, salt) };
        store("spraywise-accounts", [...accounts, account]);
      } else if (!account) {
        throw new Error("Email ini belum terdaftar di browser ini. Pilih “Belum punya akun? Daftar” di bawah.");
      } else if (await passwordHash(password, account.salt) !== account.hash) {
        throw new Error("Email atau kata sandi tidak sesuai.");
      }
      store("spraywise-session", account!.id);
      onLogin(account!);
    } catch (err) {
      setError(err instanceof DOMException && (err.name === "QuotaExceededError" || err.name === "SecurityError")
        ? "Browser memblokir penyimpanan akun. Izinkan penyimpanan situs atau buka aplikasi di tab browser biasa."
        : err instanceof Error ? err.message : "Tidak dapat menyimpan akun di perangkat ini.");
    }
    finally { setBusy(false); }
  }
  return <>
    <header className="page-header px-6 pt-7"><h1 className="relative z-10 text-2xl font-extrabold text-white">SprayWise</h1></header>
    <main className="content form-content">
      <section className="card p-5">
        <p className="font-bold text-[#0B5D2E]">Semprot Tepat, Hasil Hebat</p>
        <h2 className="my-3 text-2xl font-bold">{register ? "Daftar SprayWise" : "Selamat datang kembali"}</h2>
        <p className="mb-3 text-sm text-slate-700">{register ? "Pertama kali di sini? Isi data berikut untuk membuat akun dan langsung masuk ke Beranda." : "Masuk dengan akun yang sudah didaftarkan di browser ini. Jika belum punya akun, pilih Daftar di bawah."}</p>
        <p className="mb-5 text-sm text-slate-600">Prototipe lokal: akun dan data hanya tersedia di browser ini. Bukan login server; jangan gunakan kata sandi penting. Menghapus data browser akan menghapus akun dan riwayat.</p>
        <form onSubmit={submit} className="space-y-4" noValidate>
          {register && <label className="field-label">Nama<span className="input-wrap"><input name="name" autoComplete="name" required maxLength={80} /></span></label>}
          <label className="field-label">Email<span className="input-wrap"><input name="email" type="email" autoComplete="email" required /></span></label>
          <label className="field-label">{register ? "Kata sandi (minimal 8 karakter)" : "Kata sandi"}<span className="input-wrap"><input name="password" type="password" minLength={register ? 8 : undefined} autoComplete={register ? "new-password" : "current-password"} required /></span></label>
          {register && <label className="field-label">Nomor HP (opsional)<span className="input-wrap"><input name="phone" type="tel" autoComplete="tel" maxLength={25} /></span></label>}
          {error && <p role="alert" className="error-message">{error}</p>}
          <button type="submit" className="primary-button" disabled={busy}>{busy ? "Memproses…" : register ? "Daftar dan Masuk" : "Masuk"}</button>
        </form>
        <button className="mt-3 min-h-11 w-full text-sm font-bold text-[#0B5D2E]" onClick={() => { setRegister(!register); setError(""); }}>{register ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}</button>
      </section>
    </main>
  </>;
}

export function LocationPicker({ location, onSave, onBack }: { location: LocationData | null; onSave: (location: LocationData) => void; onBack: () => void }) {
  const [lat, setLat] = useState(location?.latitude ?? -6.3);
  const [lon, setLon] = useState(location?.longitude ?? 107.3);
  const [name, setName] = useState(location?.name ?? "");
  const [zoom, setZoom] = useState(location ? 14 : 9);
  const [failed, setFailed] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState("");

  function detectGps() {
    if (!("geolocation" in navigator)) {
      setGpsMessage("Perangkat ini tidak mendukung deteksi GPS otomatis.");
      return;
    }
    setGpsLoading(true);
    setGpsMessage("Meminta izin akses lokasi HP...");
    navigator.geolocation.getCurrentPosition(
      pos => {
        const nextLat = Number(pos.coords.latitude.toFixed(6));
        const nextLon = Number(pos.coords.longitude.toFixed(6));
        setLat(nextLat);
        setLon(nextLon);
        setZoom(15);
        if (!name.trim()) {
          setName(`Lokasi GPS (${nextLat.toFixed(4)}, ${nextLon.toFixed(4)})`);
        }
        setGpsLoading(false);
        setGpsMessage(`Lokasi ditemukan (akurasi sekitar ${Math.round(pos.coords.accuracy)} meter). Tekan Simpan Lokasi di bawah.`);
      },
      err => {
        setGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsMessage("Izin lokasi ditolak. Aktifkan izin Lokasi untuk aplikasi SprayWise di Pengaturan HP Anda.");
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setGpsMessage("Sinyal GPS tidak tersedia. Pastikan GPS/Lokasi di HP sudah menyala.");
        } else {
          setGpsMessage("Waktu pencarian GPS habis. Coba lagi di area terbuka atau pilih titik di peta.");
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }

  const scale = 256 * 2 ** zoom;
  const x = (lon + 180) / 360 * scale;
  const y = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * scale;
  function select(px: number, py: number) {
    setLon(Math.max(-180, Math.min(180, (x + px) / scale * 360 - 180)));
    setLat(Math.max(-85, Math.min(85, Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + py) / scale))) * 180 / Math.PI)));
  }
  return <main className="content pt-6">
    <button className="min-h-11 font-bold text-[#0B5D2E]" onClick={onBack}>← Kembali</button>
    <h1 className="my-3 text-xl font-bold">Pilih lokasi</h1>
    <p className="mb-3 text-sm text-slate-600">Gunakan GPS HP untuk lokasi lahan saat ini, atau ketuk peta untuk memilih titik secara manual.</p>
    <button type="button" onClick={detectGps} disabled={gpsLoading} className="mb-3 min-h-12 w-full rounded-xl border-2 border-[#0B5D2E] bg-green-50 px-4 font-bold text-[#0B5D2E] disabled:opacity-60">
      {gpsLoading ? "Mencari koordinat GPS..." : "📍 Gunakan Lokasi GPS Saat Ini"}
    </button>
    {gpsMessage && <p role="status" className="mb-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-800">{gpsMessage}</p>}
    <div role="group" aria-label="Peta OpenStreetMap, gunakan input koordinat sebagai alternatif" className="relative h-64 overflow-hidden rounded-2xl bg-slate-200" onClick={event => { const rect = event.currentTarget.getBoundingClientRect(); select(event.clientX - rect.left - rect.width / 2, event.clientY - rect.top - rect.height / 2); }}>
      {[-1,0,1].flatMap(dx => [-1,0,1].map(dy => {
        const tx = Math.floor(x / 256) + dx, ty = Math.floor(y / 256) + dy;
        return <img key={`${zoom}-${tx}-${ty}`} alt="" draggable={false} onError={() => setFailed(true)} src={`https://tile.openstreetmap.org/${zoom}/${((tx % 2 ** zoom) + 2 ** zoom) % 2 ** zoom}/${ty}.png`} className="pointer-events-none absolute h-64 w-64 max-w-none" style={{ left: `calc(50% + ${tx * 256 - x}px)`, top: `calc(50% + ${ty * 256 - y}px)` }} />;
      }))}
      <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-[#0B5D2E] p-2 shadow-lg" />
    </div>
    <a className="block min-h-11 py-3 text-sm underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
    {failed && <p role="status" className="text-sm text-slate-700">Peta tidak dapat dimuat. Gunakan koordinat di bawah.</p>}
    <div className="mb-4 flex gap-3">{[["Perbesar", 1], ["Perkecil", -1]].map(([label, step]) => <button key={label} type="button" className="min-h-11 rounded-xl border px-4 text-sm" onClick={() => setZoom(Math.max(2, Math.min(17, zoom + Number(step))))}>{label}</button>)}</div>
    <form className="space-y-4" onSubmit={event => { event.preventDefault(); onSave({ latitude: lat, longitude: lon, name: name.trim() || `Titik manual (${lat.toFixed(4)}, ${lon.toFixed(4)})` }); }}>
      <label className="field-label">Latitude<span className="input-wrap"><input type="number" required min={-85} max={85} step="any" value={lat} onChange={e => setLat(Number(e.target.value))} /></span></label>
      <label className="field-label">Longitude<span className="input-wrap"><input type="number" required min={-180} max={180} step="any" value={lon} onChange={e => setLon(Number(e.target.value))} /></span></label>
      <label className="field-label">Nama lokasi<span className="input-wrap"><input value={name} maxLength={150} placeholder="Contoh: Sawah Desa Sukamaju" onChange={e => setName(e.target.value)} /></span></label>
      <button className="primary-button">Simpan Lokasi</button>
    </form>
  </main>;
}

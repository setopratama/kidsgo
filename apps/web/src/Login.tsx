import { Dispatch, FormEvent, SetStateAction, useEffect, useRef, useState } from 'react';

export type Bar = { label: string; count: number };
export type Kinds = { animal: number; scramble: number; math: number };
export const NO_KINDS: Kinds = { animal: 0, scramble: 0, math: 0 };
type Saved = { nickname: string; stars: number; days: Bar[]; weeks: Bar[]; kinds: Kinds };

const post = (url: string, body?: object) =>
  fetch(url, {
    method: 'POST',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body && JSON.stringify(body),
  });

// Sesi ada di cookie HttpOnly; user undefined = belum dicek, null = belum login.
export function useScoreSync(
  stars: number,
  setStars: Dispatch<SetStateAction<number>>,
  kinds: Kinds,
  setKinds: Dispatch<SetStateAction<Kinds>>,
) {
  const [user, setUser] = useState<string | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState<Saved | null>(null);

  useEffect(() => {
    if (user === null) return;
    let stale = false;
    fetch(`${import.meta.env.BASE_URL}api/score`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stars, ...kinds }) })
      .then(async (res) => {
        if (stale) return;
        if (res.status === 401) return setUser(null);
        if (!res.ok) throw new Error(String(res.status));
        const saved: Saved = await res.json();
        setProgress(saved);
        setUser(saved.nickname);
        setStars((s) => Math.max(s, saved.stars));
        // objek lama dipertahankan kalau tidak berubah, supaya efek ini tidak berulang terus
        setKinds((k) => {
          const names = Object.keys(NO_KINDS) as (keyof Kinds)[];
          if (!names.some((n) => saved.kinds[n] > k[n])) return k;
          return Object.fromEntries(names.map((n) => [n, Math.max(k[n], saved.kinds[n])])) as Kinds;
        });
        setFailed(false);
      })
      .catch(() => !stale && setFailed(true));
    return () => { stale = true; };
  }, [user, stars, setStars, kinds, setKinds]);

  async function logout() {
    const res = await post(`${import.meta.env.BASE_URL}api/auth/player/logout`).catch(() => null);
    if (!res?.ok) return alert('Belum bisa keluar. Coba lagi.');
    setUser(null);
    setProgress(null);
    setKinds(NO_KINDS);
    setStars(0); // supaya bintang tidak terbawa ke anak berikutnya
  }

  return { user, failed, progress, setUser, logout };
}

export function Login({ user, setUser, logout }: ReturnType<typeof useScoreSync>) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [step, setStep] = useState<'name' | 'pin'>('name');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    if (step === 'name') return setStep('pin');
    const isNew = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'register';
    const body = { nickname: name.trim(), pin, ...(isNew && { avatar: '🦊', grade: 'SD_1' }) };
    try {
      const res = await post(`${import.meta.env.BASE_URL}api/auth/player/${isNew ? 'register' : 'login'}`, body);
      const json = await res.json();
      if (!res.ok) return setError(json.message);
      setUser(json.player.nickname);
      dialog.current?.close();
    } catch {
      setError('Tidak bisa tersambung. Coba lagi.');
    }
  }

  if (user) return <button className="login" onClick={logout}>Keluar</button>;
  return (
    <>
      <button className="login" onClick={() => { setError(''); setName(''); setPin(''); setStep('name'); dialog.current?.showModal(); }}>Login</button>
      <dialog ref={dialog} aria-label="Login">
        <form onSubmit={submit}>
          {step === 'name' ? (
            <>
              <label>Masukkan nama<input key="name" autoFocus value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={10} autoComplete="username" /></label>
              <button className="login">Lanjut</button>
            </>
          ) : (
            <>
              <label>Halo {name}! Masukkan PIN
                {/* satu input asli (transparan) di atas 4 kotak, supaya keyboard dan hapus tetap normal */}
                <span className="pin">
                  <input key="pin" autoFocus value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} type="password" required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="current-password" />
                  {[0, 1, 2, 3].map((i) => <i key={i} className={i === Math.min(pin.length, 3) ? 'now' : ''} aria-hidden="true">{i < pin.length ? '●' : ''}</i>)}
                </span>
              </label>
              {error && <p role="alert">{error}</p>}
              <button className="login" value="login">Masuk</button>
              <button className="login" value="register">Buat Akun Baru</button>
              <button type="button" className="cancel" onClick={() => { setError(''); setPin(''); setStep('name'); }}>← Ganti nama</button>
            </>
          )}
          <button type="button" className="cancel" onClick={() => dialog.current?.close()}>Batal</button>
        </form>
      </dialog>
    </>
  );
}

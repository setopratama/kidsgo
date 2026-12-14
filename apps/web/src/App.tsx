import { CSSProperties, useEffect, useMemo, useRef, useState } from 'react';
import { Word, WORDS } from './words';
import { Bar, Kinds, Login, NO_KINDS, useScoreSync } from './Login';
import { ANIMALS, Animal } from './animals';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const shuffle = <T,>(a: T[]): T[] => [...a].sort(() => Math.random() - 0.5);

type Item = Animal | Word;
type Round = { item: Item; blanks: boolean[]; tiles: string[] };

// Tebak hewan: huruf pertama terlihat, maksimal 4 huruf lain kosong, pilihan diberi pengecoh.
// Susun kata: semua huruf kosong, pilihan hanya huruf kata itu dalam urutan acak.
function makeRound(item: Item): Round {
  const letters = [...item.word];
  const scramble = 'indo' in item;
  const all = letters.map((_, i) => i);
  const hidden = scramble ? all : shuffle(all.slice(1)).slice(0, 4);
  const blanks = all.map((i) => hidden.includes(i));
  let tiles = hidden.map((i) => letters[i]);
  if (!scramble) tiles.push(...shuffle([...ALPHABET].filter((c) => !item.word.includes(c))).slice(0, 8 - tiles.length));
  do tiles = shuffle(tiles);
  while (scramble && tiles.join('') === item.word); // jangan sampai sudah tersusun
  return { item, blanks, tiles };
}

export default function App() {
  const [playing, setPlaying] = useState<Item[] | 'math' | null>(null);
  const [stars, setStars] = useState(0);
  const [kinds, setKinds] = useState<Kinds>(NO_KINDS);
  const sync = useScoreSync(stars, setStars, kinds, setKinds);
  const solve = (k: keyof Kinds) => {
    setStars((s) => s + 1);
    setKinds((v) => ({ ...v, [k]: v[k] + 1 }));
  };
  const back = () => setPlaying(null);
  if (playing === 'math') return <MathGame stars={stars} onSolved={() => solve('math')} onBack={back} />;
  if (playing) return <Game items={playing} stars={stars} onSolved={solve} onBack={back} />;
  return (
    <main className="frame">
      <header className="top"><b>🐾 KidsGo!</b><div className="right">
          <span aria-label={`${stars} bintang`}>⭐ {stars}</span>
          <Login {...sync} />
        </div>
      </header>
      {sync.user && <p className="hello">Halo, {sync.user}! {sync.failed ? '⚠ Skor belum tersimpan' : ''}</p>}
      <h1 className="grade">Kelas 1</h1>
      <button className="card" lang="en" onClick={() => setPlaying(ANIMALS)}>
        <svg viewBox="0 0 100 100" aria-hidden="true" fill="#20242C">{ANIMALS[0].shape}</svg>
        <span><b>Guess the Animal</b><em className="tag">🐾 Animals</em><small>Look at the picture, spell the word!</small></span>
      </button>
      <button className="card" lang="en" onClick={() => setPlaying(WORDS.filter((w) => w.theme === 'animal'))}>
        <span className="icon" aria-hidden="true">🐾</span>
        <span><b>Word Scramble</b><em className="tag">🐾 Hewan</em><small>Read Indonesian, spell it in English!</small></span>
      </button>
      <button className="card" lang="en" onClick={() => setPlaying(WORDS.filter((w) => w.theme === 'school'))}>
        <span className="icon" aria-hidden="true">🏫</span>
        <span><b>Word Scramble</b><em className="tag">🏫 Sekolah</em><small>Read Indonesian, spell it in English!</small></span>
      </button>
      <button className="card" onClick={() => setPlaying('math')}>
        <span className="icon" aria-hidden="true">✖️</span>
        <span><b>Perkalian</b><em className="tag">🔢 Matematika</em><small>Hitung, lalu isi kotaknya!</small></span>
      </button>
      {sync.user && sync.progress && (
        <>
          <Chart title="Progres Minggu Ini" bars={sync.progress.days} />
          <Chart title="Progres per Minggu" bars={sync.progress.weeks} />
          <Pie kinds={sync.progress.kinds} />
        </>
      )}
      {sync.user === null && <p>Login untuk melihat progres belajarmu 📊</p>}
    </main>
  );
}

function Chart({ title, bars }: { title: string; bars: Bar[] }) {
  const max = Math.max(1, ...bars.map((b) => b.count));
  return (
    <section className="chart">
      <h2>{title}</h2>
      <ul>
        {bars.map((b) => (
          <li key={b.label}>
            <b>{b.count}</b>
            <i style={{ height: `${(b.count / max) * 80}px` }} aria-hidden="true" />
            <small>{b.label}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Pie({ kinds }: { kinds: Kinds }) {
  const total = kinds.animal + kinds.scramble + kinds.math;
  let end = 0;
  const slices = [
    { label: 'Tebak Hewan', count: kinds.animal, color: '#34BFA3' },
    { label: 'Susun Kata', count: kinds.scramble, color: '#F5C451' },
    { label: 'Perkalian', count: kinds.math, color: '#38BDF8' },
  ].map((s) => {
    const share = total ? (s.count / total) * 100 : 0;
    return { ...s, percent: Math.round(share), from: end, to: (end += share) };
  });
  return (
    <section className="chart">
      <h2>Soal yang Kamu Suka</h2>
      {total === 0 ? <p>Belum ada soal yang selesai.</p> : (
        <div className="pie">
          <i style={{ background: `conic-gradient(${slices.map((s) => `${s.color} ${s.from}% ${s.to}%`).join()})` }} aria-hidden="true" />
          <ul>
            {slices.map((s) => (
              <li key={s.label}><em style={{ background: s.color }} />{s.label}: <b>{s.count}</b> ({s.percent}%)</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function Countdown({ onDone }: { onDone: () => void }) {
  const [left, setLeft] = useState(5);
  useEffect(() => {
    const t = setTimeout(() => (left > 1 ? setLeft(left - 1) : onDone()), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return <span className="count" role="timer" aria-label={`Lanjut dalam ${left} detik`}>{left}</span>;
}

// onNext diisi saat soal sudah terjawab
function GameHeader({ stars, onBack, onNext }: { stars: number; onBack: () => void; onNext?: () => void }) {
  return <div className="bar"><header className="top"><button className="back" onClick={onBack} aria-label="Kembali ke menu">←</button><b>🐾 KidsGo!</b><div className="right"><span aria-label={`${stars} bintang`}>⭐ {stars}</span></div></header>{onNext && <Countdown onDone={onNext} />}</div>;
}

// Perkalian 1-5; soal berikutnya tidak pernah sama persis dengan yang barusan.
function makeSum(previous?: [number, number]): [number, number] {
  const roll = () => 1 + Math.floor(Math.random() * 5);
  let sum: [number, number];
  do sum = [roll(), roll()];
  while (previous && sum[0] === previous[0] && sum[1] === previous[1]);
  return sum;
}

function MathGame({ stars, onSolved, onBack }: { stars: number; onSolved: () => void; onBack: () => void }) {
  const [sum, setSum] = useState(() => makeSum());
  const [typed, setTyped] = useState('');
  const [wrong, setWrong] = useState(false);
  const answer = String(sum[0] * sum[1]);
  const solved = typed === answer;
  const input = useRef<HTMLInputElement>(null);

  function next() {
    setSum(makeSum(sum));
    setTyped('');
    input.current?.focus();
  }

  // jawaban dicek begitu jumlah angkanya sama dengan jawaban
  function type(input: HTMLInputElement) {
    if (solved || wrong) return;
    const value = input.value.replace(/\D/g, '').slice(0, answer.length);
    setTyped(value);
    if (value === answer) {
      onSolved();
    } else if (value.length === answer.length) {
      setWrong(true);
      setTimeout(() => { setWrong(false); setTyped(''); }, 600);
    }
  }

  return (
    <main className="frame">
      <GameHeader stars={stars} onBack={onBack} onNext={solved ? next : undefined} />
      <p className="sum">
        {sum[0]} × {sum[1]} =
        <input ref={input} autoFocus onKeyDown={(e) => e.key === 'Enter' && solved && next()} className={`box${wrong ? ' shake' : ''}`} value={typed} onChange={(e) => type(e.target)} inputMode="numeric" enterKeyHint="done" autoComplete="off" aria-label="Jawaban" />
      </p>
      <p className="sr" aria-live="polite">{wrong ? 'Coba lagi' : ''}</p>
      {/* bungkus tetap ada supaya jarak vertikal tidak melompat saat jawaban benar */}
      <div className="done">
        {solved && (<><p>Hebat! {sum[0]} × {sum[1]} = {answer} 🎉</p><button className="next" onClick={next}>Lanjut</button></>)}
      </div>
    </main>
  );
}

function Game({ items, stars, onSolved, onBack }: { items: Item[]; stars: number; onSolved: (kind: keyof Kinds) => void; onBack: () => void }) {
  const [deck, setDeck] = useState(() => shuffle(items));
  const [index, setIndex] = useState(0);
  const round = useMemo(() => makeRound(deck[index]), [deck, index]);
  const [filled, setFilled] = useState<number>(0); // jumlah kotak kosong yang sudah terisi
  const [used, setUsed] = useState<number[]>([]); // indeks tile yang sudah dipakai
  const [wrong, setWrong] = useState<number | null>(null);

  const { item, blanks, tiles } = round;
  const blankPositions = blanks.flatMap((b, i) => (b ? [i] : []));
  const solved = filled === blankPositions.length;

  function pick(tileIdx: number) {
    if (solved || used.includes(tileIdx)) return;
    if (tiles[tileIdx] === item.word[blankPositions[filled]]) {
      setUsed([...used, tileIdx]);
      setFilled(filled + 1);
      if (filled + 1 === blankPositions.length) {
        onSolved('indo' in item ? 'scramble' : 'animal');
      }
    } else {
      setWrong(tileIdx);
      setTimeout(() => setWrong(null), 400);
    }
  }

  function next() {
    setFilled(0); setUsed([]);
    if (index + 1 < deck.length) setIndex(index + 1);
    else { setDeck(shuffle(items)); setIndex(0); }
  }

  return (
    <main className="frame">
      <GameHeader stars={stars} onBack={onBack} onNext={solved ? next : undefined} />
      {'indo' in item ? (
        <>
          <p className="hint">Susun kata ini dalam bahasa Inggris!</p>
          <p className="indo"><em className="tag">{item.theme === 'animal' ? '🐾 Tema: Hewan' : '🏫 Tema: Sekolah'}</em><br />{item.indo}</p>
        </>
      ) : (
        <>
          <p className="hint">Hewan apa ini? Lengkapi hurufnya!</p>
          <em className="tag">🐾 Tema: Hewan</em>
          <svg className="art" viewBox="0 0 100 100" role="img" aria-label={solved ? item.word : 'Siluet hewan'} fill={solved ? item.color : '#20242C'} color={solved ? item.color : '#20242C'}>
            {/* geser viewBox ke kotak batas gambar supaya tiap hewan pas di tengah */}
            <g key={item.word} ref={(g) => {
              if (!g) return;
              const b = g.getBBox(), size = Math.max(b.width, b.height) + 8;
              g.ownerSVGElement!.setAttribute('viewBox', `${b.x + (b.width - size) / 2} ${b.y + (b.height - size) / 2} ${size} ${size}`);
            }}>{item.shape}</g>
          </svg>
        </>
      )}

      <div className="word" aria-live="polite" style={{ '--n': item.word.length } as CSSProperties}>
        {item.word.split('').map((ch, i) => {
          const pos = blankPositions.indexOf(i);
          const show = !blanks[i] || (pos >= 0 && pos < filled);
          return <span key={i} className={show ? 'slot' : 'slot empty'}>{show ? ch : ''}</span>;
        })}
      </div>

      {solved ? (
        <div className="done"><p>Hebat! Itu {item.word} 🎉</p><button className="next" onClick={next}>Lanjut</button></div>
      ) : (
        <div className="tiles">
          {tiles.map((t, i) => (
            <button key={i} className={`tile${wrong === i ? ' shake' : ''}`} disabled={used.includes(i)} onClick={() => pick(i)}>{t}</button>
          ))}
        </div>
      )}
    </main>
  );
}

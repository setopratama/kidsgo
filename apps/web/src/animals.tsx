import type { ReactNode } from 'react';

export type Animal = { word: string; color: string; shape: ReactNode };

// Siluet sederhana dari bentuk dasar SVG (viewBox 0 0 100 100); warna diberi oleh <svg fill>.
export const ANIMALS: Animal[] = [
  {
    word: 'CAT', color: '#F28B72',
    shape: (<>
      <ellipse cx="45" cy="68" rx="26" ry="20" />
      <circle cx="68" cy="42" r="15" />
      <polygon points="56,32 59,14 68,30" /><polygon points="68,30 77,14 82,33" />
      <path d="M22 70 C5 66 8 40 18 36 C12 48 20 56 28 60 Z" />
      <rect x="28" y="80" width="8" height="14" rx="3" /><rect x="52" y="80" width="8" height="14" rx="3" />
    </>),
  },
  {
    word: 'DOG', color: '#A96008',
    shape: (<>
      <ellipse cx="45" cy="60" rx="30" ry="17" />
      <circle cx="76" cy="40" r="13" /><rect x="80" y="40" width="16" height="10" rx="5" />
      <ellipse cx="66" cy="38" rx="6" ry="13" transform="rotate(20 66 38)" />
      <path d="M16 56 L6 36 L20 48 Z" />
      <rect x="22" y="70" width="9" height="22" rx="3" /><rect x="58" y="70" width="9" height="22" rx="3" />
    </>),
  },
  {
    word: 'PIG', color: '#F2A0B5',
    shape: (<>
      <ellipse cx="48" cy="58" rx="34" ry="24" />
      <ellipse cx="86" cy="58" rx="8" ry="10" />
      <polygon points="60,44 70,20 80,48" />
      <path d="M14 52 C2 46 6 34 14 38 C10 42 16 44 18 46 Z" />
      <rect x="24" y="76" width="10" height="16" rx="3" /><rect x="58" y="76" width="10" height="16" rx="3" />
    </>),
  },
  {
    word: 'COW', color: '#657080',
    shape: (<>
      <rect x="16" y="36" width="58" height="34" rx="12" />
      <rect x="66" y="26" width="24" height="26" rx="9" />
      <polygon points="68,28 66,14 74,26" /><polygon points="84,26 90,14 88,30" />
      <path d="M16 42 L8 66 L14 66 L20 48 Z" />
      <rect x="22" y="68" width="8" height="24" rx="3" /><rect x="58" y="68" width="8" height="24" rx="3" />
    </>),
  },
  {
    word: 'FISH', color: '#38BDF8',
    shape: (<>
      <ellipse cx="44" cy="50" rx="34" ry="22" />
      <polygon points="70,50 96,28 96,72" />
      <polygon points="36,30 52,30 44,14" />
    </>),
  },
  {
    word: 'DUCK', color: '#F5C451',
    shape: (<>
      <ellipse cx="46" cy="68" rx="32" ry="20" />
      <circle cx="68" cy="36" r="14" />
      <rect x="40" y="38" width="22" height="30" rx="10" />
      <polygon points="78,34 96,40 78,46" />
      <polygon points="14,62 2,54 16,76" />
    </>),
  },
  {
    word: 'FROG', color: '#34BFA3',
    shape: (<>
      <ellipse cx="50" cy="62" rx="30" ry="20" />
      <circle cx="34" cy="38" r="10" /><circle cx="66" cy="38" r="10" />
      <ellipse cx="20" cy="82" rx="14" ry="8" /><ellipse cx="80" cy="82" rx="14" ry="8" />
    </>),
  },
  {
    word: 'BIRD', color: '#2563EB',
    shape: (<>
      <ellipse cx="48" cy="56" rx="28" ry="20" />
      <circle cx="74" cy="38" r="12" />
      <polygon points="84,34 98,40 84,44" />
      <polygon points="22,52 2,40 6,66" />
      <rect x="42" y="74" width="4" height="18" /><rect x="56" y="74" width="4" height="18" />
    </>),
  },
  {
    word: 'KANGAROO', color: '#C77D3A',
    shape: (<>
      <ellipse cx="44" cy="58" rx="18" ry="26" transform="rotate(35 44 58)" />
      <ellipse cx="66" cy="24" rx="12" ry="10" /><ellipse cx="77" cy="28" rx="8" ry="6" />
      <polygon points="56,24 56,2 66,18" /><polygon points="66,16 74,2 74,20" />
      <polygon points="54,30 68,28 62,52 48,44" />
      <path d="M32 66 C22 82 12 88 2 90 C14 96 30 92 40 80 Z" />
      <ellipse cx="44" cy="74" rx="15" ry="13" /><rect x="42" y="84" width="34" height="9" rx="4" />
      <path d="M58 48 L74 56 L72 62 L54 56 Z" />
    </>),
  },
  {
    word: 'MOSQUITO', color: '#657080',
    shape: (<>
      <ellipse cx="34" cy="58" rx="24" ry="8" transform="rotate(-20 34 58)" />
      <circle cx="58" cy="46" r="11" /><circle cx="72" cy="42" r="8" />
      <path d="M77 46 L96 70 L93 72 L73 49 Z" />
      <ellipse cx="44" cy="28" rx="9" ry="22" transform="rotate(-40 44 28)" />
      <ellipse cx="62" cy="24" rx="8" ry="20" transform="rotate(-8 62 24)" />
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M52 52 L36 70 L30 92" /><path d="M58 54 L54 74 L60 92" /><path d="M64 52 L76 70 L80 90" />
      </g>
    </>),
  },
  {
    word: 'ELEPHANT', color: '#8792A0',
    shape: (<>
      <ellipse cx="42" cy="52" rx="32" ry="24" />
      <circle cx="70" cy="40" r="19" />
      <path d="M82 40 C96 46 94 66 92 76 C91 84 98 84 98 78 L100 84 C96 94 82 90 83 78 C84 66 82 58 74 56 Z" />
      <rect x="16" y="64" width="13" height="28" rx="4" /><rect x="52" y="64" width="13" height="28" rx="4" />
      <path d="M12 46 L2 66 L7 68 L16 54 Z" />
    </>),
  },
  {
    word: 'GIRAFFE', color: '#D99A1E',
    shape: (<>
      <ellipse cx="38" cy="62" rx="24" ry="14" />
      <polygon points="46,58 66,14 77,18 62,66" />
      <ellipse cx="78" cy="17" rx="14" ry="8" transform="rotate(20 78 17)" />
      <rect x="68" y="2" width="3" height="12" rx="1.5" /><rect x="76" y="3" width="3" height="12" rx="1.5" />
      <rect x="18" y="68" width="6" height="30" rx="2" /><rect x="28" y="70" width="6" height="28" rx="2" />
      <rect x="46" y="70" width="6" height="28" rx="2" /><rect x="56" y="68" width="6" height="30" rx="2" />
      <path d="M16 58 L6 80 L10 82 L20 64 Z" />
    </>),
  },
  {
    word: 'BUTTERFLY', color: '#A259D9',
    shape: (<>
      <ellipse cx="28" cy="36" rx="23" ry="20" transform="rotate(25 28 36)" />
      <ellipse cx="72" cy="36" rx="23" ry="20" transform="rotate(-25 72 36)" />
      <ellipse cx="32" cy="70" rx="17" ry="15" /><ellipse cx="68" cy="70" rx="17" ry="15" />
      <rect x="46" y="28" width="8" height="58" rx="4" /><circle cx="50" cy="26" r="7" />
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="M48 22 L38 6" /><path d="M52 22 L62 6" />
      </g>
    </>),
  },
  {
    word: 'CROCODILE', color: '#2F8F5B',
    shape: (<>
      <ellipse cx="46" cy="58" rx="26" ry="13" />
      <path d="M26 52 C14 54 6 46 2 36 C2 60 14 70 28 68 Z" />
      <rect x="62" y="46" width="20" height="20" rx="8" /><rect x="74" y="54" width="26" height="10" rx="4" />
      <circle cx="70" cy="46" r="7" />
      <polygon points="24,52 30,40 36,48 42,37 48,46 54,37 60,50" />
      <rect x="28" y="64" width="9" height="18" rx="3" /><rect x="56" y="64" width="9" height="18" rx="3" />
    </>),
  },
];

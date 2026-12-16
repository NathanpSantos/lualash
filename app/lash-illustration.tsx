const standardEye = 'M 16 62 C 50 36, 82 37, 125 59 C 90 79, 49 84, 16 62 Z';
const standardLid = 'M 16 62 C 50 36, 82 37, 125 59';
const designs = {
  rose: {
    eye: standardEye, lid: standardLid, iris: [70, 57],
    label: 'Comprimentos alternados',
    strokes: [
      'M 25 56 Q 20 51, 19 46', 'M 34 51 Q 26 42, 24 32',
      'M 43 47 Q 40 42, 40 36', 'M 52 44 Q 46 33, 48 24',
      'M 61 43 Q 59 38, 61 33', 'M 70 43 Q 69 31, 74 21',
      'M 79 44 Q 81 37, 83 34', 'M 88 46 Q 93 33, 99 27',
      'M 98 48 Q 102 45, 104 39', 'M 108 51 Q 119 41, 122 34',
      'M 116 55 Q 122 52, 128 48',
    ],
  },
  peach: {
    eye: standardEye, lid: standardLid, iris: [70, 57],
    label: 'Efeito mais preenchido',
    strokes: [
      'M 29 53 Q 23 47, 23 41 M 29 53 Q 20 48, 18 44',
      'M 40 48 Q 34 42, 33 35 M 40 48 Q 31 44, 29 38',
      'M 51 45 Q 46 38, 46 32 M 51 45 Q 44 41, 41 35',
      'M 62 43 Q 61 35, 63 28 M 62 43 Q 56 36, 56 30',
      'M 73 43 Q 75 35, 78 30 M 73 43 Q 72 35, 73 29',
      'M 84 45 Q 90 38, 93 32 M 84 45 Q 85 36, 89 31',
      'M 95 47 Q 103 43, 106 36 M 95 47 Q 99 40, 100 35',
      'M 106 51 Q 115 46, 118 41 M 106 51 Q 111 44, 112 39',
      'M 117 55 Q 126 51, 129 46 M 117 55 Q 122 48, 123 45',
    ],
  },
  berry: {
    eye: 'M 16 66 C 46 48, 74 43, 127 48 C 94 69, 55 83, 16 66 Z',
    lid: 'M 16 66 C 46 48, 74 43, 127 48', iris: [69, 57],
    label: 'Destaque no canto externo',
    strokes: [
      'M 27 60 Q 24 56, 24 52', 'M 36 56 Q 35 51, 35 47',
      'M 45 53 Q 45 48, 47 44', 'M 54 50 Q 57 44, 59 41',
      'M 64 48 Q 69 43, 72 37', 'M 74 46 Q 81 41, 84 34',
      'M 84 46 Q 93 39, 98 31', 'M 94 46 Q 106 38, 113 29',
      'M 104 46 Q 117 38, 126 28', 'M 114 47 Q 128 38, 139 27',
      'M 124 48 Q 139 39, 150 31',
    ],
  },
  sand: {
    eye: standardEye, lid: standardLid, iris: [70, 57],
    label: 'Acabamento mais discreto',
    strokes: [
      'M 27 54 Q 24 50, 24 46', 'M 37 49 Q 33 46, 33 41',
      'M 47 46 Q 44 40, 45 36', 'M 57 43 Q 55 38, 56 33',
      'M 67 43 Q 67 37, 69 32', 'M 77 43 Q 79 38, 81 34',
      'M 87 45 Q 90 40, 93 36', 'M 97 48 Q 101 44, 103 40',
      'M 107 51 Q 111 48, 115 44', 'M 117 55 Q 121 52, 124 49',
    ],
  },
} as const;

export function LashIllustration({ accent }: { accent: keyof typeof designs }) {
  const { eye, lid, iris, label, strokes } = designs[accent];
  return (
    <div className="lash-visual">
      <svg viewBox="0 0 166 93" aria-hidden="true" focusable="false" className="lash-drawing" data-style-drawing={accent}>
        <ellipse cx="83" cy="52" rx="69" ry="31" fill="currentColor" opacity=".075" />
        <path d={eye} fill="#fffaf6" stroke="currentColor" strokeWidth="1.2" strokeOpacity=".62" />
        <circle cx={iris[0]} cy={iris[1]} r="11.2" fill="currentColor" opacity=".23" />
        <circle cx={iris[0]} cy={iris[1]} r="5.1" fill="currentColor" opacity=".75" />
        <circle cx={iris[0] + 2} cy={iris[1] - 2} r="1.5" fill="#fffaf6" />
        <g fill="none" stroke="currentColor" strokeLinecap="round">
          {strokes.map((stroke) => <path key={stroke} d={stroke} strokeWidth={accent === 'sand' ? 1.38 : 1.65} />)}
          <path d={lid} strokeWidth={accent === 'berry' ? 2.4 : 1.9} />
        </g>
      </svg>
      <span className="lash-visual-caption">{label}</span>
    </div>
  );
}

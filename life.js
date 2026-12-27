// Original schematic drawings, deliberately without scale.
const designs = {
  cell: [
    'Célula eucariótica|Eukaryotic cell',
    `<path d="M48 84Q29 51 67 29T142 22Q185 36 158 72T96 99Q60 109 48 84Z"/>
 <circle cx="95" cy="54" r="23"/><circle cx="89" cy="50" r="7"/>
 <path d="M92 28q34-1 32 32M86 83q29 3 37-17M61 51q-14 9 4 23t3-15Z M139 35q20-8 11 12t-18 0Z M112 92q1-13 21-13t2 10Z"/>
 <path d="m59 60 5 1-4 4 7 1-3 3m73-25 5-1-3-4 9 1m-27 46 4-5 4 6 6-7" fill="none"/>`,
  ],
  trilobite: [
    'Trilobite|Trilobite',
    `<path d="M57 54Q61 9 100 9T143 54L126 45Q128 99 100 109Q72 99 74 45Z"/>
 <path d="M74 45Q100 34 126 45M89 40Q81 15 100 15T111 40M90 40L96 104M110 40L104 104"/>
 <ellipse cx="78" cy="31" rx="4" ry="6"/><ellipse cx="122" cy="31" rx="4" ry="6"/>
 ${Array.from({ length: 10 }, (_, i) => '<path d="M' + (74 + i * i * 0.13) + ' ' + (49 + i * 6) + 'Q100 ' + (41 + i * 6) + ' ' + (126 - i * i * 0.13) + ' ' + (49 + i * 6) + '" fill="none"/>').join('')}
 <path d="M87 13Q80 3 60 6M113 13Q120 3 140 6" fill="none"/>`,
  ],
  plant: [
    'Disposição de folhas|Leaf arrangement',
    `<path d="M79 111Q98 52 122 12" fill="none"/>
 ${Array.from({ length: 8 }, (_, i) => '<g transform="translate(' + (85 + i * 4.7) + ' ' + (94 - i * 10) + ') rotate(23) scale(' + (1.2 - i * 0.095) + ')"><path d="M0 0Q-25 5-39-17Q-17-21 0 0Q17-21 39-17Q25 5 0 0Z"/><path d="M-31-14L0 0L31-14" fill="none"/></g>').join('')}`,
  ],
  dinosaur: [
    'Dinossauro terópode|Theropod dinosaur',
    `<path d="M9 48Q42 54 71 42Q94 31 122 40Q132 44 143 30L151 17Q159 12 172 18L190 27L188 34L162 31L181 39Q169 42 156 37Q151 55 132 59L144 72L156 73L150 77L137 75L120 62L100 67L109 78L90 96L105 104L81 104L83 92L89 81L73 63Q60 55 42 56Q18 55 9 48Z"/>
 <path d="M97 52Q92 43 82 49T73 63M106 66L125 80L120 98L133 103H113L114 85L96 73M144 30L156 37" fill="none"/><circle cx="161" cy="23" r="2"/>`,
  ],
  fish: [
    'Vertebrado aquático|Aquatic vertebrate',
    `<path d="M16 42Q25 52 47 54Q75 37 120 42Q152 42 181 63L156 64L175 70Q131 86 91 74T46 67L16 80L28 61Z"/>
 <path d="M92 45L60 21Q94 21 117 42M136 46Q122 59 137 78M125 65Q98 62 84 87Q106 89 125 65Z M67 71L52 86L89 75M48 58Q80 51 121 55" />
 <circle cx="151" cy="57" r="4"/>`,
  ],
}
export function illustration(t, tr) {
  const key = {
    1800: 'cell',
    530: 'trilobite',
    375: 'fish',
    310: 'plant',
    230: 'dinosaur',
    150: 'dinosaur',
  }[t]
  if (!key) return ''
  const [name, drawing] = designs[key]
  return (
    '<figure><svg viewBox="0 0 200 120" stroke="#88eacf" stroke-width="1.4" stroke-linejoin="round" fill="#6bdfce24">' +
    drawing +
    '</svg><figcaption>' +
    tr(name) +
    ' · ' +
    tr('esquema sem escala|schematic, not to scale') +
    '</figcaption></figure>'
  )
}

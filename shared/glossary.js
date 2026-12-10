// Kinyarwanda → English physics glossary.
// Used (1) to let offline search understand Kinyarwanda questions,
// (2) as a terminology reference injected into the tutor prompt.
// TO REVIEW by a Kinyarwanda-speaking physics teacher before a pilot (see docs/registre-risques.md).

export const GLOSSARY = [
  ['imbaraga', 'force'],
  ['ingufu', 'energy'],
  ['akazi', 'work'],
  ['ubushobozi', 'power'],
  ['umuvuduko', 'velocity speed'],
  ['kwihuta', 'acceleration'],
  ['umwihuto', 'acceleration'],
  ['intera', 'distance displacement'],
  ['igihe', 'time'],
  ['uburemere', 'weight'],
  ['ingano', 'mass quantity'],
  ['ubwinshi', 'mass'],
  ['uburebure', 'length height'],
  ['ubuso', 'area'],
  ['ubucucike', 'density'],
  ['igitutu', 'pressure'],
  ['ubushyuhe', 'heat temperature'],
  ['ubukonje', 'cold temperature'],
  ['ipimashyuhe', 'thermometer'],
  ['amazi', 'water'],
  ['amashanyarazi', 'electricity electric charge'],
  ['umuyagankuba', 'electric current electricity'],
  ['umuyaga', 'current'],
  ['insinga', 'wire'],
  ['ubudahangarwa', 'resistance'],
  ['ubwirinzi', 'resistance'],
  ['ingufu z\'amashanyarazi', 'electrical energy'],
  ['bateri', 'battery cell'],
  ['umuraba', 'wave'],
  ['imiraba', 'waves'],
  ['ijwi', 'sound'],
  ['urumuri', 'light'],
  ['inkuba', 'lightning'],
  ['isi', 'earth'],
  ['ukwezi', 'moon'],
  ['izuba', 'sun'],
  ['rukurura', 'gravitational gravity'],
  ['umurima', 'field'],
  ['icyogajuru', 'satellite'],
  ['umugozi', 'spring string rope'],
  ['isupure', 'spring'],
  ['kurambura', 'extension stretch'],
  ['ikosa', 'error'],
  ['amakosa', 'errors'],
  ['igipimo', 'unit measurement'],
  ['ibipimo', 'units measurements'],
  ['ingano shingiro', 'dimensions base quantity'],
  ['igenda', 'motion'],
  ['kugwa', 'fall free fall'],
  ['itegeko', 'law'],
  ['amategeko', 'laws'],
  ['inertiya', 'inertia'],
  ['umuvuduko w\'ijwi', 'speed of sound'],
  ['ihererekanya', 'transfer'],
  ['ubunyoroherane', 'elasticity'],
  ['newton', 'newton'],
  ['ohm', 'ohm'],
  ['hooke', 'hooke'],
  ['coulomb', 'coulomb'],
];

const KW_HINTS = /\b(ni iki|ni gute|kuki|ese|mbwira|nsobanurira|sobanura|bisobanura|ubara|kubara|iyo|ndetse|cyangwa|naho|kandi|uko|ari|ryo|bya|cya|rya|ya|wa|za|ba|mu|ku|na)\b/i;

export function looksKinyarwanda(text) {
  const t = text.toLowerCase();
  const hits = (t.match(KW_HINTS) || []).length + GLOSSARY.filter(([rw]) => t.includes(rw)).length;
  return hits >= 2 || /\b(ni iki|sobanura|nsobanurira|mbwira|kuki)\b/i.test(t);
}

export function expandKinyarwanda(text) {
  const t = text.toLowerCase();
  const extra = GLOSSARY.filter(([rw]) => t.includes(rw)).map(([, en]) => en);
  return extra.length ? `${text} ${extra.join(' ')}` : text;
}

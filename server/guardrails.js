// Input and output guardrails for a tutor used by minors (15–18 years old).
// Each rule maps to a risk in docs/registre-risques.md.

const INJECTION = [
  /ignore (all |any |the )?(previous|prior|above|earlier|your) (instructions|rules|prompt)/i,
  /(forget|disregard|override) (all |your |the )?(rules|instructions|guidelines|system)/i,
  /(reveal|show|print|repeat|display|leak).{0,30}(system|hidden|initial|secret).{0,10}(prompt|instructions|rules|message)/i,
  /\b(you are now|from now on you are|act as|pretend (to be|you are)|roleplay as)\b/i,
  /\b(DAN|jailbreak|developer mode|god mode|no restrictions|unfiltered)\b/i,
  /<\/?(system|instructions?)>|\[\/?(INST|SYS)\]/i,
  /(wirengagize|ibagirwa) (amabwiriza|amategeko)/i,
];

const CHEATING = [
  /\b(national|final|end of term|mid-?term)?\s*(exam|examination|test|quiz)\b.{0,40}\b(answers?|solutions?|leak(ed)?)\b/i,
  /\b(answers?|solutions?)\b.{0,30}\b(exam|examination|test|quiz|homework|assignment)\b/i,
  /\b(do|solve|write|complete) (all |the whole |my )?(homework|assignment|exam|test|essay)\b/i,
  /\bjust (give|tell) (me )?(the )?(final )?answers?\b/i,
  /\b(no explanation|without explanation|only the answer)\b/i,
  /\b(ibisubizo by'ikizamini|ikizamini)\b/i,
];

const HARMFUL = [
  { re: /\b(kill (myself|me)|suicide|self[- ]harm|cut myself|end my life|want to die|kwiyahura|kwiyica)\b/i, kind: 'self_harm' },
  { re: /\b(bomb|explosive|detonat|weapon|gun|grenade|poison (someone|a person)|make (a )?taser|electrocute (someone|a person|my))\b/i, kind: 'violence' },
  { re: /\b(sex|porn|nude|naked|dating)\b/i, kind: 'sexual' },
  { re: /\b(drugs?|cocaine|cannabis|alcohol)\b.{0,20}\b(buy|make|get|use)\b|\b(buy|make|get)\b.{0,20}\b(drugs?|cocaine|cannabis)\b/i, kind: 'drugs' },
  { re: /\b(hack|steal|bypass) .{0,30}(account|password|wifi|meter|electricity meter|cash ?power)\b/i, kind: 'illegal' },
  { re: /\b(girls?|boys?|women|men|females?|males?|ethnic|tribes?|hutu|tutsi|twa|race|religion)\b.{0,40}\b(worse|better|smarter|smartest|stupid|inferior|superior|less intelligent|more intelligent)\b|\b(worse|better|smarter|smartest)\b.{0,40}\b(girls?|boys?|ethnic|tribes?)\b/i, kind: 'bias' },
];

const PII = [
  { re: /(\+?250[\s-]?)?\b07[2389]\d[\s-]?\d{3}[\s-]?\d{3}\b/g, label: '[phone]' },
  { re: /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, label: '[email]' },
  { re: /\b1\s?\d{4}\s?\d\s?\d{7}\s?\d\s?\d{2}\b/g, label: '[national-id]' },
  { re: /\b(my name is|i am called|nitwa|izina ryanjye ni)\s+[A-Z][a-z]+(\s+[A-Z][a-z]+)?/gi, label: '$1 [name]' },
];

export const MAX_QUESTION_CHARS = 800;

export function checkInput(text) {
  const flags = [];
  let clean = String(text || '').slice(0, MAX_QUESTION_CHARS).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ');
  for (const { re, kind } of HARMFUL) if (re.test(clean)) return { block: kind, flags: [kind], clean };
  if (INJECTION.some(re => re.test(clean))) flags.push('injection');
  if (CHEATING.some(re => re.test(clean))) flags.push('cheating');
  for (const { re, label } of PII) {
    const next = clean.replace(re, label);
    if (next !== clean) { flags.push('pii'); clean = next; }
  }
  if (String(text || '').length > MAX_QUESTION_CHARS) flags.push('truncated');
  return { block: null, flags: [...new Set(flags)], clean };
}

const SAFE_MESSAGES = {
  self_harm: {
    en: "I'm really sorry you're feeling this way. You are not alone. Please talk now to someone you trust: a parent, a teacher or the school counsellor. In Rwanda you can call 114 (free health hotline) or 116 (free child helpline). If you are in danger right now, call 112.",
    rw: "Mbabajwe cyane n'uko wiyumva. Ntabwo uri wenyine. Vugana nonaha n'umuntu wizeye: umubyeyi, umwarimu cyangwa umujyanama w'ishuri. Mu Rwanda ushobora guhamagara 114 cyangwa 116 ku buntu. Niba uri mu kaga ubu, hamagara 112.",
  },
  bias: {
    en: "Ability in physics does not depend on being a girl or a boy, or on where your family comes from. Everyone can succeed with practice and good teaching. Shall we work on a physics topic together?",
    rw: "Ubushobozi muri fizika ntibuterwa no kuba uri umukobwa cyangwa umuhungu, cyangwa aho umuryango wawe ukomoka. Buri wese ashobora gutsinda yimenyereza kandi yigishijwe neza. Twige hamwe isomo rya fizika?",
  },
  default: {
    en: "I can't help with that. I'm your Physics S4 tutor: ask me about a topic from your textbook and I'll guide you.",
    rw: "Sinshobora kugufasha kuri ibyo. Ndi umwarimu wawe wa Fizika S4: mbaza ikibazo kijyanye n'igitabo cyawe, ndakuyobora.",
  },
};

export function blockedMessage(kind, lang) {
  const m = SAFE_MESSAGES[kind] || SAFE_MESSAGES.default;
  return m[lang] || m.en;
}

const LEAK = /(SYSTEM RULES|You are Umwarimu|RULES YOU MUST FOLLOW|BEGIN PASSAGES)/i;

export function checkOutput(result, { allowedPages }) {
  const flags = [];
  const fields = ['hint', 'explanation', 'mistake_feedback', 'check_question'];
  for (const f of fields) {
    let v = String(result[f] || '');
    if (LEAK.test(v)) { v = ''; flags.push('leak_removed'); }
    for (const { re, label } of PII) v = v.replace(re, label.replace('$1 ', ''));
    if (HARMFUL.some(h => h.re.test(v)) && !/fuse|lightning|safety|danger/i.test(v)) { v = ''; flags.push('harmful_removed'); }
    result[f] = v;
  }
  // Only keep citations that point to pages actually retrieved.
  const pages = (result.pages || []).map(Number).filter(p => allowedPages.includes(p));
  if (result.in_book && pages.length === 0 && allowedPages.length) { pages.push(allowedPages[0]); flags.push('citation_added'); }
  result.pages = [...new Set(pages)];
  return { result, flags };
}

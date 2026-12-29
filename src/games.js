// Makes the tasks. No screen code here, so tests can check thousands of tasks for mistakes.
import { ITEMS, BIG, bigOf } from './items.js';
export const LEVELS = 5, ROUNDS = 6;
export const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, a) => a[Math.floor(r() * a.length)];
export const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const some = (r, a, n) => shuffle(r, a).slice(0, n);
const word = (i, l) => (l === 'ru' ? i.ru : i.en);

const near = (r, n, count, lo, hi) => { const all = []; for (let d = 1; all.length < count - 1 && d < 30; d++) for (const x of shuffle(r, [n - d, n + d])) if (x >= lo && x <= hi && all.length < count - 1) all.push(x); return shuffle(r, [n, ...all]); };
function count(r, lv) { const hi = [3, 5, 7, 10, 15][lv - 1], n = int(r, lv > 3 ? 4 : 1, hi), item = pick(r, ITEMS); return { say: ['Сколько здесь?', 'How many are there?'], show: Array(n).fill(item.id), options: near(r, n, lv < 3 ? 3 : 4, 1, hi + 2), answer: n }; }

const VOW = { ru: 'ЬЪЫ', en: '' };
function letters(r, lv, l) {
  const items = shuffle(r, ITEMS), it = items[0], first = word(it, l)[0].toUpperCase(), others = [...new Set(items.slice(1).map(i => word(i, l)[0].toUpperCase()))].filter(c => c !== first && !(first + c === 'ЕЁ' || first + c === 'ЁЕ')), n = [3, 3, 4, 4, 5][lv - 1];
  const w = word(it, l);
  if (lv % 2) return { say: [`Найди букву «${first}». ${w}`, `Find the letter ${first}. ${w}`], show: [it.id], caption: w, mark: true, options: shuffle(r, [first, ...others.slice(0, n - 1)]), answer: first };
  return { say: [`С какой буквы начинается слово «${w}»?`, `Which letter does “${w}” start with?`], show: [it.id], options: shuffle(r, [first, ...others.slice(0, n - 1)]).map(c => lv === 4 ? c.toLowerCase() : c), answer: lv === 4 ? first.toLowerCase() : first };
}
export const COLORS = [{ id: 'red', c: '#E8453C', ru: ['красный', 'красную', 'красное'], en: 'red' }, { id: 'yellow', c: '#FFC928', ru: ['жёлтый', 'жёлтую', 'жёлтое'], en: 'yellow' }, { id: 'green', c: '#3FA34D', ru: ['зелёный', 'зелёную', 'зелёное'], en: 'green' }, { id: 'blue', c: '#2F6FDE', ru: ['синий', 'синюю', 'синее'], en: 'blue' }, { id: 'purple', c: '#8E4EC6', ru: ['фиолетовый', 'фиолетовую', 'фиолетовое'], en: 'purple' }, { id: 'brown', c: '#8A5A36', ru: ['коричневый', 'коричневую', 'коричневое'], en: 'brown' }];
export const SHAPES = [{ id: 'circle', ru: ['круг', 0], en: 'circle' }, { id: 'square', ru: ['квадрат', 0], en: 'square' }, { id: 'triangle', ru: ['треугольник', 0], en: 'triangle' }, { id: 'star', ru: ['звезду', 1], en: 'star' }, { id: 'heart', ru: ['сердце', 2], en: 'heart' }, { id: 'oval', ru: ['овал', 0], en: 'oval' }, { id: 'rhombus', ru: ['ромб', 0], en: 'diamond' }];
function shapes(r, lv) {
  const cs = COLORS.slice(0, [4, 4, 5, 6, 6][lv - 1]), ss = SHAPES.slice(0, [3, 5, 5, 7, 7][lv - 1]), all = cs.flatMap(c => ss.map(s => ({ c, s }))), a = pick(r, all), key = x => `${x.s.id}:${x.c.id}`;
  const close = shuffle(r, all.filter(x => (x.c === a.c) !== (x.s === a.s))), far = shuffle(r, all.filter(x => x.c !== a.c && x.s !== a.s)), n = [3, 4, 6, 6, 9][lv - 1];
  const opts = [a, ...(lv < 2 ? far : [...close.slice(0, Math.ceil(n * .6)), ...far]).slice(0, n - 1)];
  return { say: [`Найди ${a.c.ru[a.s.ru[1]]} ${a.s.ru[0]}`, `Find the ${a.c.en} ${a.s.en}`], shapes: true, options: shuffle(r, opts.map(key)), answer: key(a) };
}
const memory = (r, lv) => { const n = [3, 4, 6, 8, 10][lv - 1]; return { say: ['Найди пары', 'Find the pairs'], cards: shuffle(r, some(r, ITEMS, n).flatMap(i => [i.id, i.id])), pairs: n }; };
function odd(r, lv) {
  const bigs = ['animal', 'food', 'transport', 'wear', 'music', 'plant'], n = lv < 3 ? 3 : lv < 5 ? 4 : 5;
  if (lv < 4) { const [a, b] = some(r, bigs, 2), g = some(r, ITEMS.filter(i => bigOf(i) === a), n), x = pick(r, ITEMS.filter(i => bigOf(i) === b)); return { say: ['Что здесь лишнее?', 'Which one does not belong?'], options: shuffle(r, [...g, x]).map(i => i.id), answer: x.id }; }
  const [a, b] = pick(r, [['fruit', 'veg'], ['veg', 'fruit'], ['sea', 'bird'], ['farm', 'sea'], ['road', 'air'], ['air', 'road'], ['fruit', 'meal'], ['wild', 'sea'], ['bug', 'farm']]);
  const g = some(r, ITEMS.filter(i => i.group === a && i.id !== 'penguin' && i.id !== 'chicken'), n), x = pick(r, ITEMS.filter(i => i.group === b && i.id !== 'penguin' && i.id !== 'duck')); return { say: ['Что здесь лишнее?', 'Which one does not belong?'], options: shuffle(r, [...g, x]).map(i => i.id), answer: x.id };
}
function math(r, lv) {
  const hi = [4, 6, 10, 10, 20][lv - 1], minus = lv > 1 && r() < .45; let a, b;
  if (minus) { a = int(r, 2, hi); b = int(r, 1, a - 1); } else { a = int(r, 1, hi - 1); b = int(r, 1, hi - a); }
  const res = minus ? a - b : a + b; return { say: [`Сколько будет ${a} ${minus ? 'минус' : 'плюс'} ${b}?`, `What is ${a} ${minus ? 'minus' : 'plus'} ${b}?`], sum: { a, b, minus, item: lv < 4 ? pick(r, ITEMS.filter(i => ['fruit', 'veg'].includes(i.group))).id : null }, options: near(r, res, 4, 0, hi + 2), answer: res };
}
function words(r, lv, l) {
  const [lo, hi] = [[3, 3], [3, 4], [4, 5], [5, 6], [6, 8]][lv - 1], pool = ITEMS.filter(i => { const n = word(i, l).length; return n >= lo && n <= hi; }), it = pick(r, pool), w = word(it, l).toUpperCase(), abc = l === 'ru' ? 'АБВГДЕЖЗИКЛМНОПРСТУФХЧШЯ' : 'ABCDEFGHIKLMNOPRSTUVWY';
  const extra = lv > 2 ? some(r, [...abc].filter(c => !w.includes(c)), lv > 3 ? 2 : 1) : []; let tiles; do tiles = shuffle(r, [...w, ...extra]); while (tiles.join('') === w);
  return { say: [`Собери слово «${word(it, l)}»`, `Build the word “${word(it, l)}”`], show: [it.id], word: w, tiles };
}
const PAT = [['AB'], ['AB', 'AAB'], ['ABC', 'AAB', 'ABB'], ['ABC', 'AABB', 'ABAC'], ['ABCD', 'AABC', 'ABCB']];
function pattern(r, lv) { const p = pick(r, PAT[lv - 1]), set = some(r, ITEMS, 5), at = { A: set[0].id, B: set[1].id, C: set[2].id, D: set[3].id }, n = Math.max(p.length * 2, 5) + (p.length < 4 ? int(r, 0, p.length - 1) : int(r, 0, 1)), row = Array.from({ length: n }, (_, i) => at[p[i % p.length]]), answer = at[p[n % p.length]], used = [...new Set([...p])].map(c => at[c]); const o = [...used]; for (const x of set) if (o.length < 3 && !o.includes(x.id)) o.push(x.id); return { say: ['Что будет дальше?', 'What comes next?'], row, options: shuffle(r, o), answer }; }
const ALIKE = [['cat', 'dog', 'fox', 'rabbit', 'bear', 'lion', 'tiger'], ['cow', 'pig', 'horse', 'goat', 'zebra', 'elephant'], ['banana', 'pear', 'lemon', 'grapes', 'pineapple', 'strawberry'], ['automobile', 'bus', 'tractor', 'bicycle', 'airplane', 'helicopter', 'rocket', 'sailboat'], ['t-shirt', 'dress', 'socks', 'top-hat', 'scarf', 'gloves'], ['guitar', 'drum', 'trumpet', 'violin']];
const SAME_SHADOW = new Set(['sun', 'soccer-ball', 'cookie', 'onion', 'potato', 'tiger', 'fish']);
function shadow(r, lv) { const n = [3, 3, 4, 5, 6][lv - 1], src = lv < 3 ? ITEMS.filter(i => !SAME_SHADOW.has(i.id)).map(i => i.id) : pick(r, ALIKE.filter(a => a.filter(x => !SAME_SHADOW.has(x)).length >= n - (n > 4 ? 1 : 0))).filter(x => !SAME_SHADOW.has(x)), o = some(r, src, Math.min(n, src.length)), a = pick(r, o); return { say: ['Чья это тень?', 'Whose shadow is this?'], shadow: a, options: o, answer: a }; }
export function maze(r, lv) {
  const n = [4, 5, 6, 7, 9][lv - 1], open = Array.from({ length: n * n }, () => new Set()), seen = new Set([0]), st = [0];
  const nb = c => { const x = c % n, y = (c - x) / n; return [x && c - 1, x < n - 1 && c + 1, y && c - n, y < n - 1 && c + n].filter(v => v !== false && v !== 0 || (v === 0 && ((x === 1 && y === 0) || (y === 1 && x === 0)))); };
  while (st.length) { const c = st.at(-1), go = nb(c).filter(x => !seen.has(x)); if (!go.length) { st.pop(); continue; } const x = pick(r, go); open[c].add(x); open[x].add(c); seen.add(x); st.push(x); }
  return { say: ['Доведи улитку до клубники', 'Lead the snail to the strawberry'], maze: { n, open: open.map(s => [...s]), start: 0, end: n * n - 1 } };
}
const SORTS = [['animal', 'food', ['Животные', 'Animals'], ['Еда', 'Food']], ['transport', 'animal', ['Транспорт', 'Transport'], ['Животные', 'Animals']], ['wear', 'food', ['Одежда', 'Clothes'], ['Еда', 'Food']], ['plant', 'music', ['Растения', 'Plants'], ['Музыка', 'Music']]];
const SORTS2 = [['fruit', 'veg', ['Фрукты и ягоды', 'Fruit and berries'], ['Овощи', 'Vegetables']], ['road', 'air', ['Ездит', 'Drives'], ['Летает', 'Flies']], ['sea', 'farm', ['Живёт в море', 'Lives in the sea'], ['Живёт на ферме', 'Lives on a farm']]];
function sort(r, lv) { const [a, b, na, nb] = pick(r, lv < 3 ? SORTS : SORTS2), of = k => ITEMS.filter(i => (lv < 3 ? bigOf(i) : i.group) === k), n = [4, 6, 6, 8, 8][lv - 1], k = Math.min(int(r, Math.ceil(n / 2) - 1, Math.floor(n / 2) + 1), of(a).length); return { say: ['Разложи по корзинам', 'Sort them into the baskets'], baskets: [na, nb], queue: shuffle(r, [...some(r, of(a), k).map(i => ({ id: i.id, to: 0 })), ...some(r, of(b), n - k).map(i => ({ id: i.id, to: 1 }))]) }; }
function compare(r, lv) { const groups = lv < 3 ? 2 : 3, hi = [5, 7, 8, 10, 12][lv - 1], less = lv > 1 && r() < .5, set = new Set(); while (set.size < groups) { const n = int(r, 1, hi); if (![...set].some(x => Math.abs(x - n) < (lv === 1 ? 2 : 1))) set.add(n); } const ns = [...set], it = some(r, ITEMS, lv > 3 ? groups : 1), a = less ? Math.min(...ns) : Math.max(...ns); return { say: less ? ['Где меньше?', 'Which has fewer?'] : ['Где больше?', 'Which has more?'], piles: ns.map((n, i) => ({ n, id: it[i % it.length].id })), options: ns, answer: a }; }
const tune = (r, lv) => ({ say: ['Послушай и повтори', 'Listen and repeat'], tune: Array.from({ length: [2, 3, 4, 5, 6][lv - 1] }, () => int(r, 0, lv < 2 ? 2 : 3)), keys: lv < 2 ? 3 : 4 });

const MAKERS = { count, letters, shapes, memory, odd, math, words, pattern, shadow, maze, sort, compare, tune };
export const makeTask = (game, lv, l, r) => MAKERS[game](r, Math.min(LEVELS, Math.max(1, lv)), l);
export const ROUNDS_OF = { memory: 1, maze: 2, sort: 1, trace: 4, tune: 4 };
export const starsFor = (mistakes, rounds) => (mistakes <= Math.floor(rounds / 6) ? 3 : mistakes <= Math.ceil(rounds / 2) ? 2 : 1);
export const nextLevel = (lv, stars, before) => (stars === 3 && before === 3 ? Math.min(LEVELS, lv + 1) : stars === 1 ? Math.max(1, lv - 1) : lv);

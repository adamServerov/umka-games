// The personal test version ("Ultra"): everything is open, and the grown-up can see how children really play.
// Used only when __ULTRA__ is on; the store editions do not contain these screens.
import { useState } from 'preact/hooks';
import { S, update, useStore, L, today, sound } from './store.js';
export const PICS = ['fox', 'rabbit', 'bear', 'cat', 'dog', 'owl', 'lion', 'penguin', 'turtle', 'unicorn'];
const first = () => ({ id: 'k1', name: L('Ребёнок 1', 'Child 1'), pic: PICS[0] });
export const U = () => ({ level: 0, skip: false, log: [], kids: [first()], kid: 'k1', box: {}, ...S.ultra });
const put = p => update(s => ({ ultra: { ...U(), ...(typeof p === 'function' ? p(U(), s) : p) } }));
export const kidNow = () => { const u = U(); return u.kids.find(k => k.id === u.kid) || u.kids[0]; };
/** Each child has separate progress: the current one lives in the usual place, the others wait in the box. */
export function pickKid(id) { const u = U(); if (id === u.kid) return; update(s => { const { games, stickers, room } = s, next = u.box[id] || {}; return { games: next.games || {}, stickers: next.stickers || [], ...(room !== undefined ? { room: next.room || {} } : {}), ultra: { ...u, kid: id, box: { ...u.box, [u.kid]: { games, stickers, room }, [id]: undefined } } }; }); }
export const addKid = name => { const u = U(), id = 'k' + Date.now(); put({ kids: [...u.kids, { id, name, pic: PICS[u.kids.length % PICS.length] }] }); pickKid(id); };
/** One line per game: finished with stars, or left early and at which task. */
export const note = x => put(u => ({ log: [...u.log, { at: new Date().toISOString(), day: today(), kid: kidNow().name, ...x }].slice(-3000) }));
export const levelFor = lv => U().level || lv;
const mins = s => (s < 60 ? `${s} ${L('с', 's')}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
export function summary(games, log) {
  return games.map(g => { const x = log.filter(e => e.game === g.id), done = x.filter(e => e.stars), avg = f => done.length ? done.reduce((a, e) => a + e[f], 0) / done.length : 0; return { g, n: x.length, left: x.length - done.length, sec: Math.round(avg('sec')), stars: avg('stars'), wrong: avg('wrong'), kids: new Set(x.map(e => e.kid)).size }; }).filter(x => x.n).sort((a, b) => b.n - a.n);
}
export function report(games, log, app) {
  const name = id => { const g = games.find(x => x.id === id); return g ? L(g.ru, g.en) : id; };
  return [`${app} Ultra, ${today()}`, '', L('Игра;запусков;бросили;среднее время, с;звёзды;ошибки;детей', 'Game;started;left early;average time, s;stars;mistakes;children'), ...summary(games, log).map(x => [L(x.g.ru, x.g.en), x.n, x.left, x.sec, x.stars.toFixed(1), x.wrong.toFixed(1), x.kids].join(';')), '',
    L('Когда;ребёнок;игра;уровень;итог;ошибки;время, с', 'When;child;game;level;result;mistakes;time, s'), ...log.map(e => [e.at.slice(0, 16).replace('T', ' '), e.kid, name(e.game), e.level, e.stars ? L(`звёзд ${e.stars}`, `${e.stars} stars`) : L(`вышел на задании ${e.task}`, `left at task ${e.task}`), e.wrong, e.sec].join(';'))].join('\n');
}
async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.style.userSelect = 'text'; t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } }
export function KidsBar({ Art }) { useStore(); const u = U(); return u.kids.length < 2 ? null : <div class="kids">{u.kids.map(k => <button type="button" key={k.id} class={k.id === u.kid ? 'on' : ''} aria-pressed={k.id === u.kid} onClick={() => { sound('tap'); pickKid(k.id); }}><Art id={k.pic} />{k.name}</button>)}</div>; }
export function Panel({ games, Art, Pills, levels, app, all }) {
  useStore(); const u = U(), [name, setName] = useState(''), [msg, setMsg] = useState(''), [sure, setSure] = useState(false), rows = summary(games, u.log);
  return <><section class="ultra"><h2>Ultra</h2><p class="hint">{L('Личная версия для проверки: всё открыто, ничего не продаётся.', 'Your own test version: everything is open and nothing is sold.')}</p>
    <h3>{L('Кто играет', 'Who is playing')}</h3><div class="kids">{u.kids.map(k => <button type="button" key={k.id} class={k.id === u.kid ? 'on' : ''} aria-pressed={k.id === u.kid} onClick={() => pickKid(k.id)}><Art id={k.pic} />{k.name}</button>)}</div>
    <form class="addkid" onSubmit={e => { e.preventDefault(); if (name.trim()) { addKid(name.trim().slice(0, 20)); setName(''); } }}><input value={name} maxLength={20} aria-label={L('Имя ребёнка', 'Child’s name')} placeholder={L('Имя или прозвище', 'Name or nickname')} onInput={e => setName(e.target.value)} /><button class="big" disabled={!name.trim()}>{L('Добавить', 'Add')}</button></form>
    <h3>{L('Уровень во всех играх', 'Level in every game')}</h3><Pills value={u.level} onPick={v => put({ level: v })} list={[[0, L('Сам растёт', 'Automatic')], ...Array.from({ length: levels }, (_, i) => [i + 1, String(i + 1)])]} />
    <button type="button" class="sw" role="switch" aria-checked={u.skip} onClick={() => put({ skip: !u.skip })}><span>{L('Кнопка «Пропустить» в играх', 'A Skip button in games')}</span><i class={u.skip ? 'on' : ''} /></button><button type="button" class="link" onClick={() => { all(); setMsg(L('Все награды открыты.', 'All rewards are open.')); }}>{L('Открыть все награды', 'Open all rewards')}</button></section>
    <section class="ultra"><h2>{L('Что нравится детям', 'What children like')}</h2>{rows.length ? <div class="tab"><table><thead><tr><th>{L('Игра', 'Game')}</th><th>{L('Играли', 'Played')}</th><th>{L('Бросили', 'Left')}</th><th>{L('Время', 'Time')}</th><th>★</th></tr></thead><tbody>{rows.map(x => <tr key={x.g.id}><td>{L(x.g.ru, x.g.en)}</td><td>{x.n}</td><td>{x.left}</td><td>{x.sec ? mins(x.sec) : '—'}</td><td>{x.stars ? x.stars.toFixed(1) : '—'}</td></tr>)}</tbody></table></div> : <p class="hint">{L('После первой игры здесь будет видно, что дети выбирают, где ошибаются и какие игры бросают.', 'After the first game this shows what children choose, where they make mistakes and which games they leave.')}</p>}
      {u.log.length > 0 && <><button type="button" class="big wide" onClick={async () => setMsg(await copy(report(games, u.log, app)) ? L('Отчёт скопирован. Вставьте его в сообщение или таблицу.', 'Report copied. Paste it into a message or a spreadsheet.') : L('Не удалось скопировать.', 'Could not copy.'))}>{L('Скопировать отчёт', 'Copy the report')}</button>{sure ? <div class="two"><button type="button" class="big soft" onClick={() => setSure(false)}>{L('Оставить', 'Keep')}</button><button type="button" class="big red" onClick={() => { put({ log: [] }); setSure(false); }}>{L('Стереть', 'Erase')}</button></div> : <button type="button" class="link" onClick={() => setSure(true)}>{L('Стереть журнал', 'Erase the log')}</button>}</>}{msg && <p class="hint" role="status">{msg}</p>}</section></>;
}

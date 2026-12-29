(function () {
if (window.interfaceLampa) return;
window.interfaceLampa = true;
var CL = 200;
var PTD = Lampa.Utils.parseToDate;
var TM = Lampa.TMDB, LT = Lampa.Listener;
var MO = null, A = false, NET = new Lampa.Reguest();
var IF = {}, SC = {};
var MS = [
':root{--fm-top:0px;--fm-bg:#262829;--fm-blur:none}',
'body.black--style{--fm-bg:#000}',
'body.glass--style{--fm-bg:rgba(0,0,0,.3);--fm-blur:blur(.8em)}',
'body.glass--style-opacity--medium{--fm-bg:rgba(20,20,20,.6);--fm-blur:blur(.5em)}',
'body.glass--style-opacity--blacked{--fm-bg:rgba(20,20,20,.9);--fm-blur:blur(.3em)}',
'body.iface .wrap__left{position:fixed!important;margin-left:0!important;padding-top:0!important;height:auto!important;top:var(--fm-top)!important;left:1em!important;width:auto!important;min-width:15em!important;max-width:32em!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;transform:translate3d(calc(-100% - 2em),0,0)!important;overflow:hidden!important;contain:layout style!important;will-change:transform!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',
'body.iface .wrap__left>.scroll{height:auto!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;overflow:hidden!important}',
'body.iface .wrap__left .scroll--mask{-webkit-mask-image:none!important;mask-image:none!important}',
'body.iface .wrap__left .scroll--mask .scroll__content{padding:0!important}',
'body.iface .wrap__left .menu__list{padding-left:0!important}',
'body.iface .wrap__left .menu__text{white-space:nowrap!important;padding-right:.6em!important}',
'body.iface.menu--open .wrap__left{transform:translate3d(0,0,0)!important}',
'body.iface.menu--open .wrap__content{transform:translate3d(0,0,0)!important}',
'body.iface .wrap__left--hidden{visibility:visible!important}',
'body.iface .settings__content,body.iface .selectbox__content{top:.5em!important;bottom:.5em!important;height:auto!important;max-height:calc(100vh - 1em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',
'body.iface.settings--open .settings__content,body.iface.selectbox--open .selectbox__content{transform:translate3d(calc(-100% - .5em),0,0)!important}',
'body.iface .settings__head,body.iface .selectbox__head{flex-shrink:0!important}',
'body.iface .settings__body,body.iface .selectbox__body{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important}',
'body.iface .settings__content .scroll,body.iface .selectbox__content .scroll{flex:1 1 auto!important;min-height:0!important;height:auto!important}',
'body.iface .settings__content .scroll--mask .scroll__content,body.iface .selectbox__content .scroll--mask .scroll__content{padding-bottom:.5em!important}',
'body.iface .modal__content{border:2px solid rgba(255,255,255,.25)!important;border-radius:1em!important}',
'body.iface.black--style .modal__content{background:#000!important}'
].join('');
var CS = [
'body.iface .card[data-list-card]{height:auto!important}',
'body.iface .card[data-list-card] .card__view{margin-bottom:0!important;background:#1a1a1a;border-radius:1em}',
'body.iface .card[data-list-card] .card__title,body.iface .card[data-list-card] .card__age,body.iface .card[data-list-card] .card__promo,body.iface .card[data-list-card] .card-watched,body.iface .card[data-list-card] .card__marker{display:none!important}',
'body.iface .card[data-list-card] .card__icons{top:.5em!important;left:auto!important;right:.5em!important;justify-content:flex-end!important}',
'body.iface .card[data-list-card] .card__icons-inner{background:none!important;border-radius:0!important;flex-direction:column!important}',
'body.iface .card[data-list-card] .card__icons-inner>.card__icon{margin-bottom:.2em}',
'body.iface .card[data-list-card] .card__icon{filter:drop-shadow(0 1px 4px rgba(0,0,0,1)) drop-shadow(0 0 8px rgba(0,0,0,.9))!important}',
'body.iface .card__overlay{position:absolute;left:0;right:0;bottom:0;padding:.3em .3em .15em .3em;background:rgb(40,40,40);border-radius:.5em .5em 1em 1em;box-shadow:0 .1em .2em rgba(0,0,0,.4);z-index:1;pointer-events:none;display:flex;flex-direction:column}',
'body.iface .card__overlay-title{font-size:1.3em;font-weight:600;line-height:1.2;color:#fff;overflow:hidden;margin-bottom:.1em;display:-webkit-box;-webkit-line-clamp:2;line-clamp:2;-webkit-box-orient:vertical;word-break:normal;overflow-wrap:break-word;padding-bottom:.08em}',
'body.iface .card--wide .card__overlay-title{font-size:1.2em;-webkit-line-clamp:1;line-clamp:1}',
'body.iface .card__status-row{display:flex;align-items:baseline;margin-bottom:.1em;line-height:1;overflow:hidden;white-space:nowrap;min-width:0}',
'body.iface .card__status-row:empty{display:none}',
'body.iface .card__status-row .card__status{position:static!important;background:none!important;padding:0!important;font-size:.9em!important;display:flex!important;align-items:baseline!important;pointer-events:none;white-space:nowrap;visibility:visible!important}',
'body.iface .card__status-row .card__status .tvs-icon{font-size:1.1em;margin-right:.2em;flex-shrink:0}',
'body.iface .card__status-row .card__status .tvs-text{font-size:.9em;font-weight:500;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex-shrink:1;min-width:0}',
'body.iface .card__badge{display:flex;flex-wrap:nowrap;align-items:center;line-height:1;width:100%;overflow:hidden}',
'body.iface .card__badge-year{font-size:.9em;line-height:1;color:#aaa;flex-shrink:0}',
'body.iface .card__badge .card__type{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:.4em;color:#aaa;line-height:1;font-size:.9em;position:static!important;background:none!important;padding:0!important;visibility:visible!important}',
'body.iface .card__badge-right{display:flex;align-items:center;flex-shrink:0;margin-left:auto}',
'body.iface .card__badge-right>*+*{margin-left:.4em}',
'body.iface .card__badge-right .card__quality{position:static!important;padding:0!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;border-radius:0!important;visibility:visible!important}',
'body.iface .card__badge-right .card__quality>div{display:inline}',
'body.iface .card__badge-right .card__vote{position:static!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;padding:0!important;border-radius:0!important;visibility:visible!important}'
].join('');
var G = {
28:'Боевик',12:'Приключения',16:'Мультфильм',35:'Комедия',80:'Криминал',99:'Документальный',
18:'Драма',10751:'Семейный',14:'Фэнтези',36:'История',27:'Ужасы',10402:'Музыка',
9648:'Детектив',10749:'Мелодрама',878:'Фантастика',10770:'Телефильм',53:'Триллер',
10752:'Военный',37:'Вестерн',10759:'Экшен и Приключения',10762:'Детский',10763:'Новости',
10764:'Реалити-шоу',10765:'НФ и Фэнтези',10766:'Мыльная опера',10767:'Ток-шоу',10768:'Война и Политика'
};
function C(tag, cls, txt) {
var e = document.createElement(tag);
if (cls) e.className = cls;
if (txt !== undefined) e.textContent = txt;
return e;
}
function M(t, i, c) { return { text: t, icon: i, color: c }; }
function ZP(y) { return 'Запланировано' + (y ? ' ' + y : ''); }
function IFM() {
if (!Lampa.Platform.screen('tv')) return;
if (!document.getElementById('floating-menu-plugin')) {
document.head.insertAdjacentHTML('beforeend', '<style id="floating-menu-plugin">' + MS + '</style>');
}
var h;
function u() {
if (!h || !h.isConnected) h = document.querySelector('.head');
var hh = h ? h.getBoundingClientRect().height : 0;
document.documentElement.style.setProperty('--fm-top', hh + 'px');
}
LT.follow('resize_end', u);
Lampa.Storage.listener.follow('change', function (e) { if (e.name === 'interface_size') u(); });
u();
}
function RE(card) {
var v = card.querySelector('.card__view');
if (!v) return;
var sr = card.querySelector('.card__status-row');
var b = card.querySelector('.card__badge');
var br = card.querySelector('.card__badge-right');
if (!sr || !b || !br) return;
var st = v.querySelector('.card__status');
var tp = v.querySelector('.card__type');
if (st && st.parentNode === v) sr.appendChild(st);
if (tp && tp.parentNode === v) b.insertBefore(tp, br);
var q = card.querySelectorAll('.card__quality');
var vt = card.querySelectorAll('.card__vote');
var d = [], i;
for (i = 0; i < q.length; i++) d.push(q[i]);
for (i = 0; i < vt.length; i++) d.push(vt[i]);
var cu = br.children;
if (cu.length === d.length) {
var same = true;
for (i = 0; i < d.length; i++) if (cu[i] !== d[i]) { same = false; break; }
if (same) return;
}
for (i = 0; i < d.length; i++) br.appendChild(d[i]);
}
function PO(card) {
if (!A) return;
var v = card.querySelector('.card__view');
if (!v || v.querySelector('.card__overlay')) return;
var d = card.card_data || {};
var ov = C('div', 'card__overlay');
var ot = C('div', 'card__overlay-title');
var sr = C('div', 'card__status-row');
var b = C('div', 'card__badge');
var yr = ((d.release_date || d.first_air_date || d.release_year || '') + '').slice(0, 4);
if (yr && yr !== '0000') b.appendChild(C('span', 'card__badge-year', yr));
var br = C('div', 'card__badge-right');
b.appendChild(br);
ov.appendChild(ot);
ov.appendChild(sr);
ov.appendChild(b);
v.appendChild(ov);
var te = card.querySelector('.card__title');
var t = d.title || d.name || (te ? te.textContent : '') || '';
if (t) ot.textContent = t;
else ot.style.display = 'none';
RE(card);
}
function GL(d) {
if (!d || d.profile_path !== undefined || d.known_for_department) return '';
var isT = !!(d.name || d.original_name);
var ids = Array.isArray(d.genres) ? d.genres.map(function (g) { return (g && typeof g === 'object') ? g.id : g; }) : (d.genre_ids || []);
var an = ids.indexOf(16) !== -1;
if (an && d.original_language === 'ja') return 'Аниме';
if (ids.indexOf(10763) !== -1) return 'Новости';
if (ids.indexOf(10767) !== -1) return 'Ток-шоу';
if (ids.indexOf(10764) !== -1) return 'Реалити-шоу';
if (ids.indexOf(99) !== -1) return 'Документальный';
if (ids.indexOf(10766) !== -1) return 'Мыльная опера';
if (an) return isT ? 'Мультсериал' : 'Мультфильм';
return G[ids[0]] || (isT ? 'Сериал' : 'Фильм');
}
function PL(card) {
if (!A || !card.card_data) return;
var ts = card.querySelectorAll('.card__type');
for (var k = 0; k < ts.length; k++) {
if (ts[k].textContent === 'TV') ts[k].parentNode.removeChild(ts[k]);
}
if (card.querySelector('.card__type')) return;
var v = card.querySelector('.card__view');
if (!v) return;
var l = GL(card.card_data);
if (!l) return;
var el = C('div', 'card__type', l);
var b = card.querySelector('.card__badge');
var br = card.querySelector('.card__badge-right');
if (b && br) b.insertBefore(el, br);
else v.appendChild(el);
}
function DU(ds) {
if (!ds) return -1;
var td = new Date();
td.setHours(0, 0, 0, 0);
var tm = PTD(ds).getTime();
if (isNaN(tm)) return -1;
return Math.round((tm - td.getTime()) / 86400000);
}
function FDL(ds, px) {
if (!ds) return px ? 'Премьера' : null;
var p = ds.split('-');
if (p.length === 1 && p[0].length === 4) return px + p[0];
if (p.length === 2) return px + p[1] + '.' + p[0].slice(2);
var d = DU(ds);
if (d <= 0) return px ? px + p[2] + '.' + p[1] + '.' + p[0].slice(2) : null;
if (d <= 30) return px + d + 'дн.';
return px + p[2] + '.' + p[1] + '.' + p[0].slice(2);
}
function NES(n) {
if (!n || !n.air_date) return '';
var p = n.air_date.split('-');
if (p.length === 1 && p[0].length === 4) return ' | ' + p[0];
if (p.length === 2) return ' | ' + p[1] + '.' + p[0].slice(2);
var d = DU(n.air_date);
if (d < 0) return '';
if (d <= 30) return ' | ' + d + 'дн.';
return ' | ' + p[2] + '.' + p[1] + '.' + p[0].slice(2);
}
function BET(i) {
var l = i.last_episode_to_air, n = i.next_episode_to_air, ss = i.seasons || [];
if (!l && ss.length) {
var td = new Date();
td.setHours(0, 0, 0, 0);
var ls = null, k;
for (k = 0; k < ss.length; k++) {
var s = ss[k];
if (s.season_number > 0 && s.episode_count > 0 && s.air_date) {
var t = PTD(s.air_date).getTime();
if (!isNaN(t) && t <= td.getTime() && (!ls || s.season_number > ls.season_number)) ls = s;
}
}
if (!ls) {
for (k = 0; k < ss.length; k++) {
var s2 = ss[k];
if (s2.season_number > 0 && s2.episode_count > 0 && (!ls || s2.season_number > ls.season_number)) ls = s2;
}
}
if (ls) l = { season_number: ls.season_number, episode_number: ls.episode_count };
}
if (!l) return null;
var cs = l.season_number, at = 0;
for (var j = 0; j < ss.length; j++) {
var s3 = ss[j];
if (s3.season_number > 0 && s3.season_number < cs) at += s3.episode_count;
}
at += l.episode_number;
var sp = 'S' + cs, ep = 'E' + at;
if (n) {
var te = i.number_of_episodes;
if (n.season_number > cs) {
sp += '/S' + n.season_number;
if (te && te > at) ep += '/E' + te;
} else if (n.season_number === cs && te && te > at) {
ep += '/E' + te;
}
}
return sp + ':' + ep + NES(n);
}
function GTV(i) {
var n = i.next_episode_to_air, st = i.status, et = BET(i);
var ny = i.first_air_date && DU(i.first_air_date) > 0;
var yr = (i.first_air_date || '').split('-')[0];
if (!et || ny) {
if (st === 'Returning Series' || (ny && st === 'In Production')) {
if (ny && i.first_air_date) return M(FDL(i.first_air_date, 'Премьера '), '✦', '#E040FB');
var dl = FDL(i.first_air_date, '');
return M(dl || 'Онгоинг', '▶', '#00E676');
}
if (st === 'In Production') {
if (!i.first_air_date) return M('В производстве', '❱', '#E040FB');
return M(FDL(i.first_air_date, 'Премьера '), '✦', '#E040FB');
}
if (st === 'Planned') return M(ZP(yr), '❱', '#E040FB');
if (st === 'Ended') return M('Завершён', '✔', '#FFD740');
if (st === 'Canceled') return M('Отменён', '✘', '#FF5252');
if (st === 'Pilot') return M('Пилот', '✔', '#FFD740');
return null;
}
if (st === 'Returning Series' || st === 'In Production') {
var nd = (n && n.air_date) ? DU(n.air_date) : 999;
if (nd >= 0 && nd <= 8) return M(et, '▶', '#00E676');
return M(et, '⏯︎', '#40C4FF');
}
if (st === 'Ended') return M(et, '✔', '#FFD740');
if (st === 'Canceled') return M(et, '✘', '#FF5252');
if (st === 'Pilot') return M('Пилот', '✔', '#FFD740');
if (st === 'Planned') return M(ZP(yr), '❱', '#E040FB');
return M(et, '⏯︎', '#40C4FF');
}
function GMV(i) {
var st = i.status, rd = i.release_date, yr = (rd || '').split('-')[0];
if (st === 'Rumored') return M('По слухам' + (yr ? ' ' + yr : ''), '❱', '#E040FB');
if (st === 'Planned') return M(ZP(yr), '❱', '#E040FB');
if (st === 'In Production' || st === 'Post Production') {
if (!rd) return M('В производстве', '❱', '#E040FB');
return M(FDL(rd, 'Премьера '), '✦', '#E040FB');
}
if (st === 'Canceled') return M('Отменён', '✘', '#FF5252');
return null;
}
function RSL(ce, li) {
var ve = ce.querySelector('.card__view');
if (!ve) return;
var l = C('div', 'card__status');
var ic = C('span', 'tvs-icon');
ic.style.color = li.color;
ic.textContent = li.icon;
var tx = C('span', 'tvs-text', li.text);
l.appendChild(ic);
l.appendChild(tx);
var sr = ce.querySelector('.card__status-row');
if (sr) sr.appendChild(l);
else ve.appendChild(l);
}
function AL(ce, li, ei) {
if (!A || ce._tvsDone) return;
ce._tvsDone = true;
if (!ce.card_data || ce.card_data.id !== ei) return;
if (!li || !li.text) return;
RSL(ce, li);
}
function LCS(ce, d) {
if (!A || ce._tvsDone) return;
if (d.known_for_department !== undefined || (d.profile_path && !d.poster_path && !d.backdrop_path)) {
ce._tvsDone = true;
return;
}
var isTV = !!(d.original_name || d.first_air_date);
if (!(isTV || d.release_date || d.original_title)) { ce._tvsDone = true; return; }
var ck = (isTV ? 'tv' : 'movie') + '_' + d.id;
if (Object.prototype.hasOwnProperty.call(SC, ck)) { AL(ce, SC[ck], d.id); return; }
if (IF[ck]) { IF[ck].push(ce); return; }
IF[ck] = [ce];
NET.silent(
TM.api((isTV ? 'tv/' : 'movie/') + d.id + '?api_key=' + TM.key()),
function (resp) {
var q = IF[ck] || [];
delete IF[ck];
var li = (resp && resp.id) ? (isTV ? GTV(resp) : GMV(resp)) : null;
if (Object.keys(SC).length > CL) SC = {};
SC[ck] = li;
for (var i = 0; i < q.length; i++) AL(q[i], li, d.id);
},
function () {
var q = IF[ck] || [];
delete IF[ck];
for (var i = 0; i < q.length; i++) q[i]._tvsDone = true;
},
false,
{ cache: { life: 1440 }, timeout: 10000 }
);
}
function OCV() {
this.removeEventListener('visible', OCV);
if (!A || this._tvsDone) return;
if (this.card_data) LCS(this, this.card_data);
}
function HC(card) {
if (!A || card._tvsAttached) return;
card._tvsAttached = true;
if (!card.getAttribute('data-list-card')) {
card.setAttribute('data-list-card', '1');
PO(card);
}
PL(card);
if (card.called_visible) { if (card.card_data) LCS(card, card.card_data); }
else { card.addEventListener('visible', OCV); }
}
function FPC(node) {
var el = node.parentNode;
while (el && el !== document.body) {
if (el.classList && el.classList.contains('card')) return el;
el = el.parentNode;
}
return null;
}
function PN(node) {
if (node.nodeType !== 1 || !node.isConnected) return;
if (node.classList && node.classList.contains('card')) HC(node);
else {
var pc = FPC(node);
if (pc && !(node.parentNode && node.parentNode.classList && node.parentNode.classList.contains('card__badge-right'))) RE(pc);
}
if (node.querySelectorAll) {
var cs = node.querySelectorAll('.card');
for (var i = 0; i < cs.length; i++) HC(cs[i]);
}
}
function ICARDS() {
if (!A) return;
if (!MO) {
MO = new MutationObserver(function (muts) {
if (!A) return;
for (var i = 0; i < muts.length; i++) {
var an = muts[i].addedNodes;
for (var j = 0; j < an.length; j++) PN(an[j]);
}
});
}
MO.observe(document.body, { childList: true, subtree: true });
var cs = document.querySelectorAll('.card');
for (var i = 0; i < cs.length; i++) HC(cs[i]);
}
function DCARDS() {
A = false;
IF = {};
SC = {};
if (MO) { MO.disconnect(); MO = null; }
document.body.classList.remove('iface');
var sc = document.getElementById('floating-cards-plugin');
if (sc) sc.parentNode.removeChild(sc);
var sm = document.getElementById('floating-menu-plugin');
if (sm) sm.parentNode.removeChild(sm);
document.documentElement.style.removeProperty('--fm-top');
var ov = document.querySelectorAll('.card__overlay');
for (var i = 0; i < ov.length; i++) ov[i].parentNode.removeChild(ov[i]);
var lst = document.querySelectorAll('.card[data-list-card]');
for (var j = 0; j < lst.length; j++) lst[j].removeAttribute('data-list-card');
}
function START() {
if (A) return;
A = true;
document.body.classList.add('iface');
if (!document.getElementById('floating-cards-plugin')) {
document.head.insertAdjacentHTML('beforeend', '<style id="floating-cards-plugin">' + CS + '</style>');
}
IFM();
ICARDS();
}
LT.follow('app', function (e) {
if (e.type === 'ready') START();
if (e.type === 'destroy') DCARDS();
});
if (window.appready) START();
})();

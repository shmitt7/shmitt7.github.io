(function () {
if (window.fullCard) return;
window.fullCard = true;
var U = Lampa.Utils, L = Lampa.Lang, S = Lampa.Storage, TM = Lampa.TMDB, CT = Lampa.Controller, LT = Lampa.Listener;
var N = new Lampa.Reguest(), TV = Lampa.Platform.screen('tv');
var TSP = [': ', ' - ', ' –', ' —'];
var IC = {
play: '<svg width=24 height=24 viewBox="0 0 48 48"><path fill="#38f" d="M16 6v36l28-18z"/></svg>',
'.view--torrent': '<svg width=24 height=24 viewBox="0 0 48 48"><circle cx=24 cy=24 r=20 fill="#4a5"/><path d="M24 14v18m-7-6l7 7 7-7" stroke="#fff" stroke-width=3 fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
'.view--trailer': '<svg width=24 height=24 viewBox="0 0 48 48"><rect width=48 height=48 rx=8 fill="#f00"/><path d="M18 14v20l16-10z" fill="#fff"/></svg>'
};
function EH(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function JP(p) { return p.filter(Boolean).join(' • '); }
function MB(t) { return t ? $('<span class="f-b"></span>').text(t) : null; }
function MR() { var i = [].slice.call(arguments).filter(Boolean); return i.length ? $('<div class="' + (TV ? 'f-cr' : 'f-r') + '"></div>').append(i) : null; }
function ST(t) {
if (!t || t.length <= 30) return null;
for (var i = 0; i < TSP.length; i++) {
var s = TSP[i], x = t.indexOf(s);
if (x > 2 && x + s.length < t.length - 2) { var p2 = t.slice(x + s.length); if (p2.length >= 3) return [t.slice(0, x), p2]; }
}
return null;
}
function GGL(m, mx) {
var isT = !!m.name, g = m.genres || [];
var ids = g.map(function (x) { return typeof x === 'object' ? x.id : x; });
var chk = [[16, m.original_language === 'ja', 'Аниме'], [10763, 1, 'Новости'], [10767, 1, 'Ток-шоу'], [10764, 1, 'Реалити-шоу'], [99, 1, 'Документальный'], [10766, 1, 'Мыльная опера'], [16, 1, isT ? 'Мультсериал' : 'Мультфильм']];
var pr = null;
for (var i = 0; i < chk.length; i++) { if (chk[i][1] && ids.indexOf(chk[i][0]) !== -1) { pr = chk[i][2]; break; } }
var r = [];
if (pr) r.push(pr);
for (var j = 0; j < g.length && r.length < (mx || 2); j++) {
var x = g[j]; if (!x) continue;
var id = typeof x === 'object' ? x.id : x;
if (pr && id === 16) continue;
var nm = U.capitalizeFirstLetter(typeof x === 'object' ? x.name : x);
if (nm && r.indexOf(nm) === -1) r.push(nm);
}
return r;
}
function SL(s) { return L.translate('tv_status_' + s.toLowerCase().replace(/ /g, '_')); }
function FR(m) { if (!m || m <= 0) return ''; var h = Math.floor(m / 60); return (h > 0 ? h + 'ч ' : '') + (m % 60) + 'м'; }
function FB(b) {
if (!b || b <= 0) return '';
if (b >= 1e9) return Math.round(b / 1e8) / 10 + ' млрд $';
if (b >= 1e6) return Math.round(b / 1e6) + ' млн $';
return Math.round(b / 1e3) + ' тыс $';
}
function MRB(rd) {
if (!S.field('card_interfice_reactions') || (window.lampa_settings && window.lampa_settings.disable_features && window.lampa_settings.disable_features.reactions)) return null;
if (!rd || !rd.result || !rd.result.length) return null;
var m = {};
rd.result.forEach(function (x) { m[x.type] = x.counter || 0; });
var tk = m.think || 0;
var p = (m.fire || 0) + (m.nice || 0) + Math.floor(tk / 2);
var n = (m.bore || 0) + (m.shit || 0) + Math.ceil(tk / 2);
if (!p && !n) return null;
var bs = U.protocol() + Lampa.Manifest.cub_domain + '/img/reactions/';
var ic = function (x) { return '<img class="f-ri" src="' + bs + x + '.svg" style="margin-right:0.2em">'; };
var el = $('<span class="f-b f-rb"></span>');
el.html('<span style="display:inline-flex;align-items:center;' + (p > n ? 'color:#6fcf6f' : 'color:#fff') + '">' + ic('fire') + U.bigNumberToShort(p) + '</span><span style="color:#fff;margin:0 0.3em">•</span><span style="display:inline-flex;align-items:center;' + (n > p ? 'color:#e05555' : 'color:#fff') + '">' + ic('shit') + U.bigNumberToShort(n) + '</span>');
return el;
}
function PI(l, lg) {
var f = (l || []).filter(function (p) { return p.file_path && p.file_path.slice(-4) !== '.svg' && p.iso_639_1 === lg; }).sort(function (a, b) { return (b.vote_average || 0) - (a.vote_average || 0); });
return f.length ? TM.image('t/p/original' + f[0].file_path) : null;
}
function GP(m) {
var le = m.last_episode_to_air, cs = le ? le.season_number : 0;
var ts = m.number_of_seasons || 0, te = m.number_of_episodes || 0, at = 0;
if (m.seasons && le) {
for (var i = 0; i < m.seasons.length; i++) { var s = m.seasons[i]; if (s.season_number > 0 && s.season_number < cs) at += s.episode_count || 0; }
at += le.episode_number || 0;
}
var net = '', ne = m.next_episode_to_air;
if (ne && ne.air_date) {
var d = Math.ceil((U.parseToDate(ne.air_date).getTime() - Date.now()) / 864e5);
if (d > 0) net = L.translate('full_next_episode') + ': ' + U.parseTime(ne.air_date).short + ' / ' + L.translate('full_episode_days_left') + ': ' + d;
}
var p = [];
if (m.status && !(m.status === 'Returning Series' && net)) p.push(SL(m.status));
if (ts > 0) p.push(L.translate('title_seasons') + ': ' + (cs > 0 && cs < ts ? cs + '/' + ts : ts));
if (te > 0) p.push(L.translate('title_episodes') + ': ' + (at > 0 && at < te ? at + '/' + te : te));
return { parts: p, nextEpisodeText: net };
}
function CCI(m, isT) {
var rel = m.release_date || m.first_air_date || '';
var co = (m.production_countries || []).slice(0, 2).map(function (c) {
var k = 'country_' + (c.iso_3166_1 || '').toLowerCase();
var t = L.translate(k);
return (t && t !== k) ? t : (c.iso_3166_1 || c.name || '');
}).filter(Boolean);
var rls = !isT && m.status && m.status.toLowerCase() === 'released';
var up = '';
if (!isT && m.status && !rls) up = JP([SL(m.status), m.release_date && U.parseTime(m.release_date).short]);
return {
year: rel.slice(0, 4),
runtime: FR((m.episode_run_time || [])[0] || m.runtime || 0),
countries: co.join(', '),
genres: GGL(m, 2).join(', '),
tmdb: parseFloat(m.vote_average) || 0,
companies: (m.production_companies || []).slice(0, 2).map(function (c) { return c.name; }).filter(Boolean).join(', '),
budget: FB(m.budget),
tv: isT ? GP(m) : null,
releasedLabel: rls ? SL(m.status) : '',
upcomingStatus: up
};
}
function LI(m, isT, cb) {
var u = TM.api((isT ? 'tv' : 'movie') + '/' + m.id + '/images?api_key=' + TM.key() + '&language=ru&include_image_language=ru,null');
N.silent(u, function (d) { cb({ logo: PI(d.logos, 'ru'), poster: PI(d.posters, null) || (m.backdrop_path ? TM.image('t/p/original' + m.backdrop_path) : null) }); }, function () { cb({ logo: null, poster: null }); }, false, { cache: { life: 1440 } });
}
function RR(el) { var v = parseFloat(el.find('>div').eq(0).text().replace(',', '.')); return (!isNaN(v) && v > 0) ? v : null; }
function RX(el) { return el.first().text().trim() || null; }
var LF = [
{ selector: '.rate--kp:not(.hide)', read: RR, key: 'kp' },
{ selector: '.rate--imdb:not(.hide)', read: RR, key: 'imdb' },
{ selector: '.full-start__pg:not(.hide)', read: RX, key: 'pg' },
{ selector: '.tag--quality', read: RX, key: 'quality' }
];
function WLF(r, isA, v, cb) {
var p = LF.slice(), o = null, t = null;
var stp = function () { if (o) { o.disconnect(); o = null; } if (t) { clearInterval(t); t = null; } };
var sc = function () {
for (var i = p.length - 1; i >= 0; i--) {
var j = p[i], e = r.find(j.selector);
if (e.length) { p.splice(i, 1); var x = j.read(e); if (x !== null && x !== undefined) { v[j.key] = x; cb(); } }
}
if (!p.length) stp();
};
if (typeof MutationObserver !== 'undefined' && r[0]) {
o = new MutationObserver(function () { if (!isA()) { stp(); return; } sc(); });
o.observe(r[0], { childList: true, subtree: true });
}
var a = 0;
t = setInterval(function () { if (!isA() || !t || ++a > 30) { stp(); return; } sc(); }, 500);
sc();
return { disconnect: stp };
}
var SE = null;
var CB = '.f-b{display:inline-flex;align-items:center;min-height:1.6em;padding:0 .55em;background:#ffffff14;color:#fff;font-size:1.05em;font-weight:600;border-radius:.35em;white-space:nowrap;border:1px solid #ffffff33;margin:.12em;box-sizing:border-box}.f-ri{width:1em;height:1em;flex-shrink:0}.f-l{max-width:16em;max-height:4.5em;object-fit:contain}.f-t{font-size:1.15em;opacity:.85;text-shadow:0 2px 8px #000e}';
var CTV = 'body.f-o .full-start__background{position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;width:100vw!important;height:100vh!important;z-index:0!important;object-fit:cover!important;-webkit-mask-image:none!important;mask-image:none!important;pointer-events:none!important;filter:none!important;opacity:0;transition:opacity .5s ease-in-out}body.f-o .full-start__background.loaded{opacity:.8!important}body.f-o .full-start__background.dim{opacity:0!important;transition:opacity 0s!important}body.f-o:not(.f-s) .background{opacity:0!important;transition:none!important}body.f-o.f-s .background{opacity:1!important;transition:opacity .4s!important}body.f-o:not(.f-s) .head{background:transparent!important}body.f-o .full-start-new{position:relative!important;overflow:visible!important}body.f-o .full-start-new__body{min-height:calc(100vh - 6em)!important;align-items:stretch!important;justify-content:center!important;overflow:visible!important}body.f-o .full-start-new__right{display:flex!important;flex-direction:column!important;min-height:calc(100vh - 6em)!important;justify-content:flex-end!important;align-items:center!important;text-align:center!important;padding-bottom:.8em!important;overflow:visible!important;position:relative!important}body.f-o.f-s .full-start-new__right{min-height:0!important}body.f-o .full-start-new__left{display:none!important}body.f-o .full-start-new__right>*:not(.f-m):not(.f-pf):not(.f-rb){display:none!important}.f-m{display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;margin-bottom:.2em!important;width:100%!important}body.f-o.f-s .f-m{display:none!important}body.f-o .full-start-new__title{text-align:center!important;max-width:100%!important;text-shadow:0 2px 12px #000f!important;margin-bottom:.15em!important;display:block!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;-webkit-line-clamp:unset!important;line-clamp:unset!important}body.f-o .full-start-new__title.f-ts{white-space:normal!important;text-overflow:clip!important;display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;line-clamp:2!important}.f-l{max-width:18em!important;max-height:5em!important}.f-t{margin-bottom:.3em!important}.f-cr{display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;margin-bottom:.2em!important}.f-b{height:1.5em!important;padding:0 .5em!important;background:#000a!important;font-size:1.25em!important;margin:.05em!important;text-shadow:none!important}.f-pf{flex:1 1 0!important;min-height:0!important;max-width:60%!important;object-fit:cover!important;object-position:center top!important;margin-bottom:.5em!important;border-radius:1em!important}.f-rb{position:absolute!important;bottom:1em!important;right:0!important;z-index:10!important}body.f-o.f-s .f-rb{display:none!important}body.f-o .f-m .full-start-new__buttons{margin-top:.5em!important}';
var CMB = 'body.f-o .full-start-new__poster{position:relative!important;overflow:hidden!important;padding-bottom:150%!important;background:transparent!important}body.f-o .full-start-new__img{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;object-fit:cover!important}body.f-o .full--poster.f-ld{opacity:0!important}body.f-o .full-start-new__poster::after{content:""!important;position:absolute!important;left:0!important;right:0!important;bottom:0!important;height:GRAD%!important;background:linear-gradient(to bottom,rgba(RGB,0) 0%,rgba(RGB,1) 100%)!important;pointer-events:none!important;z-index:1!important}body.f-o .full-start-new__right{position:relative!important;z-index:2!important;border-radius:0!important;background:transparent!important;padding-top:.6em!important;display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important}body.f-o .full-start-new__right>*:not(.f-r):not(.full-start-new__buttons){display:none!important}.f-r{width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:.35em}.f-r:empty{display:none}.f-r-t{margin-bottom:.15em}.f-tt{font-size:2em;font-weight:600;line-height:1.15;text-shadow:0 2px 10px #000e}.f-r-n .f-b{max-width:92%;white-space:normal;text-align:center}body.f-o .full-start-new__buttons{margin-top:.6em!important;order:99!important}';
function ATS(gp) {
var cm = getComputedStyle(document.body).backgroundColor;
var mt = cm && cm.match(/(\d+),\s*(\d+),\s*(\d+)/);
var br = mt ? mt[1] + ',' + mt[2] + ',' + mt[3] : (S.field('black_style') ? '0,0,0' : '29,31,32');
if (!SE) { SE = document.createElement('style'); document.head.appendChild(SE); }
SE.textContent = CB + (TV ? CTV : CMB.replace('GRAD', gp || 32).replace(/RGB/g, br));
}
var P = TV ? {
prepare: $.noop,
openCard: function () { if (!S.field('card_interfice_cover')) $('body').removeClass('card--no-cover'); },
closeCard: function () { if (!S.field('card_interfice_cover')) $('body').addClass('card--no-cover'); },
getTitle: function (r) { return r.find('.full-start-new__title'); },
setTitleText: function (el, t, sp) { if (sp) el.html(EH(sp[0]) + '<br>' + EH(sp[1])).addClass('f-ts'); else el.text(t); },
setTitleLogo: function (el, u) { el.html('<img class="f-l" src="' + u + '" alt="">').removeClass('f-ts'); },
mount: function (c) {
var mn = $('<div class="f-m"></div>');
mn.append(c.titleEl);
if (c.tagline) mn.append($('<span class="f-t"></span>').text(c.tagline));
var stx = c.isTv ? JP(c.info.tv.parts.concat(c.info.tv.nextEpisodeText ? [c.info.tv.nextEpisodeText] : [])) : c.info.upcomingStatus;
var sr = MR(MB(stx));
if (sr) mn.append(sr);
mn.append(MR(c.dynBadge));
mn.append(c.buttons);
c.right.find('.f-m,.f-rb,.f-pf').remove();
c.right.append(mn);
if (c.reactions) c.right.append(c.reactions);
if (!c.movie.backdrop_path && c.movie.poster_path) c.right.prepend($('<img class="f-pf">').attr('src', TM.image('t/p/original' + c.movie.poster_path)));
},
dynParts: function (i, d) { var rt = d.kp >= 1 ? d.kp.toFixed(1) + ' KP' : (i.tmdb >= 1 ? i.tmdb.toFixed(1) + ' TMDB' : ''); return [i.year, i.runtime, i.countries, i.genres, d.pg, rt, d.quality]; },
afterMount: function (c) {
if (c.fullComp.scroll && !c.fullComp.scroll._fcuWrapped) {
c.fullComp.scroll._fcuWrapped = true;
var o = c.fullComp.scroll.onScroll;
c.fullComp.scroll.onScroll = function (pos) { if (o) o(pos); $('body').toggleClass('f-s', pos > 30); };
}
},
applyPoster: $.noop, revealPoster: $.noop
} : {
prepare: function () {
window.lampa_settings = window.lampa_settings || {};
window.lampa_settings.blur_poster = false;
S.listener.follow('change', function (e) { if (e.name === 'black_style' || e.name === 'cub_theme') ATS(32); });
},
openCard: $.noop, closeCard: $.noop,
getTitle: function () { return $('<span class="f-tt"></span>'); },
setTitleText: function (el, t, sp) { if (sp) el.append(document.createTextNode(sp[0]), $('<br>'), document.createTextNode(sp[1])); else el.text(t); },
setTitleLogo: function (el, u) { el.html('<img class="f-l" src="' + u + '" alt="">'); },
mount: function (c) {
var pi = c.render.find('.full--poster')[0];
if (pi) pi.classList.add('f-ld');
var rows = [
MR(c.titleEl).addClass('f-r-t'),
c.tagline && MR($('<span class="f-t"></span>').text(c.tagline)),
c.isTv && c.info.tv.parts.length && MR(MB(JP(c.info.tv.parts))),
c.isTv && c.info.tv.nextEpisodeText && MR(MB(c.info.tv.nextEpisodeText)).addClass('f-r-n'),
MR(MB(JP([c.info.year, c.info.runtime, c.info.countries])), MB(c.info.upcomingStatus), c.dynBadge),
MR(MB(c.ratingText), MB(c.info.genres)),
MR(MB(c.info.companies), MB(c.info.budget && 'Бюджет ' + c.info.budget), c.reactions)
];
c.right.find('.f-r').remove();
rows.forEach(function (r) { if (r) c.right.append(r); });
c.right.append(c.buttons);
},
dynParts: function (i, d) { var p = [i.releasedLabel, d.pg, d.quality]; if (d.kp >= 1) p.push(d.kp.toFixed(1) + ' KP'); if (d.imdb >= 1) p.push(d.imdb.toFixed(1) + ' IMDB'); return p; },
afterMount: function (c) {
requestAnimationFrame(function () {
if (!c.isActive()) return;
var ph = c.render.find('.full-start-new__poster').outerHeight() || 0;
var lf = Math.min((c.right.outerHeight() || 0) + 12, Math.max(ph * .6, 0));
c.right.css('margin-top', -lf + 'px');
ATS(ph > 0 ? Math.min(78, Math.ceil(lf / ph * 100) + 12) : 32);
});
},
applyPoster: function (c, u) {
var pi = c.render.find('.full--poster')[0];
var rv = function () { if (pi) pi.classList.remove('f-ld'); };
var at = 0;
var ap = function () {
if (!c.isActive() || ++at > 20) { if (at > 20) rv(); return; }
if (pi && pi.src) { pi.onload = rv; pi.onerror = rv; pi.src = u; setTimeout(rv, 3000); }
else setTimeout(ap, 200);
};
ap();
},
revealPoster: function (c) { var pi = c.render.find('.full--poster')[0]; if (pi) pi.classList.remove('f-ld'); }
};
var RTI = null, FTI = null, LB = null;
function SI(b, s) { b.find('svg').replaceWith(s); }
function TF(el, s) { el.on('hover:focus hover:hover hover:touch', function (ev) { s.last = ev.target; LB = ev.target; }); }
function MC(src, sel, s) {
var c = src.clone();
c.removeClass('hide').addClass('selector button--extracted');
c.on('hover:enter', function () { src.trigger('hover:enter'); });
TF(c, s);
SI(c, IC[sel]);
return c;
}
function MPC(card, play, s) {
var c = play.clone();
c.removeClass('hide button--play').addClass('selector button--extracted');
c.off();
TF(c, s);
c.on('hover:enter', function () {
var b = card.find('.buttons--container > .button--menu-item');
if (!b.length) return;
if (b.length === 1) { b.trigger('hover:enter'); return; }
var it = [];
b.each(function () {
var ic = $(this).find('svg').prop('outerHTML');
it.push({ title: $(this).text(), subtitle: $(this).data('subtitle'), template: ic ? 'selectbox_icon' : 'selectbox_item', icon: ic, btn: $(this) });
});
Lampa.Select.show({ title: L.translate('settings_rest_source'), items: it, onSelect: function (a) { a.btn.trigger('hover:enter'); }, onLong: $.noop, onBack: function () { CT.toggle('content'); } });
});
SI(c, IC.play);
return c;
}
function BB(card, s) {
var cont = card.find('.full-start-new__buttons');
var play = cont.find('.button--play').not('.button--extracted').first();
if (!cont.length || !play.length) return;
S.set('full_btn_priority', '');
card.find('.full-start-new__buttons .button--priority').remove();
cont.find('.button--extracted').remove();
var tor = card.find('.buttons--container > .view--torrent').first();
var trl = card.find('.buttons--container > .view--trailer').first();
var fb = null;
if (tor.length && !tor.hasClass('hide')) { var tc = MC(tor, '.view--torrent', s); play.before(tc); fb = tc; }
var pc = MPC(card, play, s);
play.before(pc);
if (!fb) fb = pc;
if (trl.length && !trl.hasClass('hide')) { var rc = MC(trl, '.view--trailer', s); pc.after(rc); }
card.find('.buttons--container > .full-start__button').not('.view--torrent, .view--trailer').filter(function () { return !$(this).hasClass('hide'); }).addClass('button--menu-item');
card.find('.buttons--container > .full-start__button').addClass('hide');
play.addClass('hide');
if (FTI) clearTimeout(FTI);
FTI = setTimeout(function () {
CT.collectionSet(cont);
var sv = (LB && $.contains(cont[0], LB)) ? LB : null;
CT.collectionFocus(sv || fb[0], cont);
}, 50);
}
function IC_() {
window.lampa_settings = window.lampa_settings || {};
window.lampa_settings.disable_features = window.lampa_settings.disable_features || {};
window.lampa_settings.disable_features.metadata = true;
P.prepare();
ATS(32);
var curTok = null, curFC = null, curW = null, fT;
LT.follow('full', function (e) {
if (e.type !== 'complite') return;
var fc = e.link;
var tok = {};
curTok = tok;
curFC = fc;
var isA = function () { return curTok === tok; };
$('body').addClass('f-o').removeClass('f-s');
P.openCard();
clearTimeout(fT);
fT = setTimeout(function () {
if (!isA()) return;
var r = fc.render ? fc.render() : fc.activity.render();
var rt = r.find('.full-start-new__right');
var bt = r.find('.full-start-new__buttons');
if (!rt.length || !bt.length) return;
var mv = (e.data && e.data.movie) || {};
var isT = !!(mv.name || mv.first_air_date);
var inf = CCI(mv, isT);
var dyn = { pg: '', quality: '', kp: 0, imdb: 0 };
var db = $('<span class="f-b"></span>');
var rbd = function () { var p = P.dynParts(inf, dyn); db.text(JP(p)); db.toggle(p.length > 0); };
if (TV) dyn.pg = r.find('.full-start__pg').not('.hide').text().trim();
rbd();
if (curW) curW.disconnect();
curW = WLF(r, isA, dyn, rbd);
var te = P.getTitle(r);
if (!te.length) return;
var raw = r.find('.full-start-new__title').text().trim();
var cx = { render: r, right: rt, buttons: bt, movie: mv, isTv: isT, info: inf, dynBadge: db, titleEl: te, tagline: mv.tagline || '', reactions: MRB(e.data && e.data.reactions), ratingText: inf.tmdb >= 1 ? inf.tmdb.toFixed(1) + ' TMDB' : '', fullComp: fc, isActive: isA };
P.mount(cx);
P.afterMount(cx);
if (!mv.id) { P.revealPoster(cx); return; }
var sp = ST(raw);
P.setTitleText(te, raw, sp);
LI(mv, isT, function (im) {
if (!isA()) return;
if (im.logo) P.setTitleLogo(te, im.logo);
if (im.poster) P.applyPoster(cx, im.poster); else P.revealPoster(cx);
});
}, 0);
});
LT.follow('activity', function (e) {
if (e.type === 'archive' && e.component === 'full' && TV) {
$('body').addClass('f-o').removeClass('f-s');
P.openCard();
curFC = e.object && e.object.activity && e.object.activity.component;
}
if (e.type === 'destroy' && e.component === 'full') {
clearTimeout(fT);
if (curW) { curW.disconnect(); curW = null; }
var dc = e.object && e.object.activity && e.object.activity.component;
if (dc && dc.scroll) dc.scroll._fcuWrapped = false;
if (!TV || dc === curFC) {
curTok = null; curFC = null;
$('body').removeClass('f-o f-s');
P.closeCard();
}
}
});
}
function IB() {
LT.follow('full', function (e) {
if (e.type !== 'complite') return;
var act = e.object && e.object.activity;
if (!act) return;
var s = e.link && e.link.items && e.link.items[0];
var cd = $(act.render());
if (RTI) clearTimeout(RTI);
RTI = setTimeout(function () { BB(cd, s || {}); }, 100);
});
CT.listener.follow('toggle', function (e) {
if (e.name !== 'full_start' || !LB) return;
if (FTI) clearTimeout(FTI);
FTI = setTimeout(function () {
if (!$.contains(document.body, LB)) { LB = null; return; }
var c = $(LB).closest('.full-start-new__buttons');
if (c.length) { c.find('.button--priority').remove(); CT.collectionSet(c); CT.collectionFocus(LB, c); }
}, 60);
});
LT.follow('app', function (e) {
if (e.type === 'destroy') { if (RTI) clearTimeout(RTI); if (FTI) clearTimeout(FTI); LB = null; }
});
}
function IN() { IC_(); IB(); }
if (window.appready) IN();
else LT.follow('app', function (e) { if (e.type === 'ready') IN(); });
})();

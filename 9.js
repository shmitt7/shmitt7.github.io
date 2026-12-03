/*
 * Label Hunter v4 — диагностика данных на карточках Lampa.
 *
 * Что делает:
 *  - находит на карточках тип (Сериал/Фильм), качество, год, рейтинг, возраст,
 *    сезоны/серии, «выход следующей серии», длительность;
 *  - определяет, какой плагин (или ядро Lampa) каждое из них выводит;
 *  - ищет задвоения: одно и то же значение, нарисованное двумя разными элементами на одной карточке;
 *  - выдаёт краткую справку и (по кнопке) полный отчёт.
 *
 * Приватность: из отчёта вырезаются адреса серверов, IP, e-mail, токены, идентификаторы
 * в путях и все параметры ссылок (?email=..., ?token=... и т.п.).
 *
 * Запись («кто вставил») по умолчанию ВЫКЛЮЧЕНА и никак не влияет на работу Lampa:
 * перехватчики DOM не устанавливаются. Включается разово кнопкой в настройках с перезапуском,
 * после чего сама выключается (по таймеру, по бюджету времени, по числу вызовов),
 * а флаг включения гасится при самом запуске, поэтому следующий запуск всегда чистый.
 * Для точного определения плагин лучше поставить ПЕРВЫМ в списке расширений.
 * Совместимо со старыми WebView: только ES5.
 */
(function () {
    'use strict';

    if (window.label_hunter_loaded) return;
    window.label_hunter_loaded = true;

    var CFG = window.label_hunter_cfg || {};
    var ARM = 'label_hunter_arm';
    var ARM_TTL = CFG.armTtl || 10 * 60 * 1000;     // «взведённая» запись действует 10 минут
    var SESSION_MS = CFG.session || 3 * 60 * 1000;  // запись сама выключается через 3 минуты
    var BUDGET_MS = CFG.budget || 2500;             // суммарное время работы перехватчиков
    var MAX_CALLS = CFG.calls || 60000;             // максимум перехваченных вызовов
    var CAP = 200;
    var CONTAINERS = ['card', 'full-start', 'full-start-new', 'mobui-hero__slide'];

    var CATS = [
        { id: 'type', name: 'тип (Сериал/Фильм)', re: /^(сериал|фильм|мультфильм|мультсериал|аниме|tv|movie|serial)$/i },
        { id: 'quality', name: 'качество', re: /^(4k|uhd|2160p?|qhd|1440p?|fhd|full ?hd|1080p?|hd|720p?|sd|480p?|cam(rip)?|ts|hdr(10\+?)?|dv|web-?dl|bd(rip)?|dvdrip)$/i },
        { id: 'age', name: 'возрастное ограничение', re: /^\d{1,2}\+$/ },
        { id: 'year', name: 'год', re: /^(19|20)\d{2}(\s*[-–—]\s*((19|20)\d{2})?)?$/ },
        { id: 'rating', name: 'рейтинг', re: /^(10|\d[.,]\d)$/, cls: /vote|rate|rating|score|imdb|kp|tmdb/i },
        { id: 'episodes', name: 'сезоны и серии', re: /^(s\d+\s*[·.:\/-]?\s*e\d+|s\d+|e\d+|((сезон|сер|эп)[а-яё]*|ep[a-z]*)\.?\s*\d+|\d+\s*((сезон|сер|эп)[а-яё]*|ep[a-z]*)\.?|\d+\s*\/\s*\d+)$/i },
        { id: 'next', name: 'выход следующей серии', re: /^(через|вышла|выйдет|выходит|next)(\s.{0,25})?$/i },
        { id: 'duration', name: 'длительность', re: /^\d+\s*(ч|час|часа|часов|мин|минут|h|min)(\s.{0,12}|\.)?$/i }
    ];

    var HOST = '';
    try { HOST = location.host; } catch (e) {}

    var selfUrl = '';
    try { selfUrl = (document.currentScript && document.currentScript.src) || ''; } catch (e) {}

    var active = false;
    var recState = 'не велась';
    var pendingNote = '';
    var timer = null;
    var spent = 0;
    var calls = 0;

    // флаг гасится сразу при загрузке: запись разовая, следующий запуск уже без неё
    var armedAtLoad = false;
    try {
        var ts = parseInt(localStorage.getItem(ARM), 10);
        localStorage.removeItem(ARM);
        armedAtLoad = ts > 0 && Date.now() - ts >= 0 && Date.now() - ts < ARM_TTL;
    } catch (e) {}

    var rec = {};          // 'категория|класс' -> { n, a: { автор: количество } }
    var styleOwners = {};  // '#id' или начало текста <style> -> автор
    var cid = 0;

    /* ================= приватность ================= */

    function maskUrl(u) {
        var m = u.match(/^(https?:)\/\/([^\/?#]+)([^?#]*)/), host, parts, i, s;
        if (!m) return '<url>';
        host = m[2];
        if (host.indexOf('@') !== -1) host = '<host>';
        else if (host === HOST) host = '<этот-сайт>';
        else if (/^\d{1,3}(\.\d{1,3}){3}(:\d+)?$/.test(host)) host = '<ip>';
        parts = m[3].split('/');
        for (i = 0; i < parts.length; i++) {
            s = parts[i];
            if (s.length >= 6 && s.length <= 64 && s.indexOf('.') === -1 && /\d/.test(s) && /[a-z]/i.test(s)) parts[i] = '<id>';
        }
        return m[1] + '//' + host + parts.join('/');
    }

    function clean(s) {
        s = String(s);
        s = s.replace(/https?:\/\/[^\s)"'<>]+/g, maskUrl);
        s = s.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '<email>');
        s = s.replace(/\b(email|e-mail|mail|login|user|username|uid|token|tkn|key|apikey|pass|password|passwd|auth|sid|session|account_email|origin)=[^&\s"'<>]+/gi, '$1=<…>');
        s = s.replace(/[A-Za-z0-9+\/_-]{24,}={0,2}/g, function (m) {
            return (/\d/.test(m) && /[a-z]/.test(m) && /[A-Z]/.test(m)) ? '<…>' : m;
        });
        return s;
    }

    /* ================= вспомогательные ================= */

    function attr(el, name) {
        return (el && el.getAttribute && el.getAttribute(name)) || '';
    }

    function ownText(el) {
        var s = '', n = el.firstChild;
        while (n) {
            if (n.nodeType === 3) s += n.nodeValue;
            n = n.nextSibling;
        }
        return s.replace(/\s+/g, ' ').trim();
    }

    function tokensOf(el) {
        var c = attr(el, 'class').trim();
        return c ? c.split(/\s+/) : [];
    }

    function tokensFor(el) {
        var t = tokensOf(el);
        if (!t.length && el.parentNode && el.parentNode.nodeType === 1) t = tokensOf(el.parentNode);
        return t;
    }

    function sel(el) {
        var t = tokensOf(el);
        return el.tagName.toLowerCase() + (t.length ? '.' + t.join('.') : '');
    }

    function catName(id) {
        var i;
        for (i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i].name;
        return id;
    }

    function classify(text, cls) {
        var t = String(text).replace(/\s+/g, ' ').trim(), i, c;
        if (!t || t.length > 30) return null;
        for (i = 0; i < CATS.length; i++) {
            c = CATS[i];
            if (c.re.test(t) && (!c.cls || c.cls.test(cls || ''))) return c.id;
        }
        return null;
    }

    function norm(cat, text) {
        var t = String(text).replace(/\s+/g, ' ').trim().toLowerCase();
        if (cat === 'type') {
            if (t === 'сериал' || t === 'tv' || t === 'serial') return 'serial';
            if (t === 'фильм' || t === 'movie') return 'movie';
            return t;
        }
        if (cat === 'quality') {
            if (/^(4k|uhd|2160p?)$/.test(t)) return '4k';
            if (/^(fhd|full ?hd|1080p?)$/.test(t)) return 'fhd';
            if (/^(hd|720p?)$/.test(t)) return 'hd';
            return t;
        }
        if (cat === 'year') return t.substr(0, 4);
        if (cat === 'rating') return t.replace(',', '.');
        return t.replace(/[\s·.:\-]/g, '');
    }

    /* ================= определение автора по стеку ================= */

    var TRANSPARENT = /\/vender\/|jquery|zepto|label_hunter/i;
    var CORE = /app(\.min)?\.js/i;

    function plugKey(u) {
        return maskUrl(u);
    }

    function authorOf() {
        var lines = ((new Error()).stack || '').split('\n'), i, m, u;
        for (i = 0; i < lines.length; i++) {
            m = lines[i].match(/(https?:\/\/[^\s)]+)/);
            if (!m) continue;
            u = m[1].replace(/(:\d+){1,2}$/, '');
            if (u === selfUrl || TRANSPARENT.test(u)) continue;
            if (CORE.test(u)) return 'ядро Lampa';
            return plugKey(u);
        }
        return 'неизвестно';
    }

    // `имя.js` [хост]: обратные кавычки превращаются в «код»-плашки при показе
    function label(a) {
        var suffix = '', m;
        if (a === 'неизвестно') return 'автор не определён';
        if (a.indexOf(' (по CSS)') !== -1) {
            suffix = ' (по стилям)';
            a = a.replace(' (по CSS)', '');
        }
        m = a.match(/^https?:\/\/([^\/]+)\/(?:.*\/)?([^\/]+)$/);
        if (m) {
            if (m[2] === '<id>') return '`' + m[1] + '/<id>`' + suffix;
            return '`' + m[2] + '` [' + m[1] + ']' + suffix;
        }
        return a + suffix;
    }

    // без «неизвестно», если есть названные источники
    function pick(list) {
        var out = [], i;
        for (i = 0; i < list.length; i++) if (list[i] !== 'неизвестно') out.push(list[i]);
        return out;
    }

    /* ================= запись вставок ================= */

    function addRec(cat, tokens) {
        var live = [], i, k, r, author;
        for (i = 0; i < tokens.length; i++) {
            if (!tokens[i]) continue;
            k = cat + '|' + tokens[i];
            r = rec[k] || (rec[k] = { n: 0, a: {} });
            if (r.n < CAP) live.push(r);
        }
        if (!live.length) return;
        author = authorOf();
        for (i = 0; i < live.length; i++) {
            live[i].n++;
            live[i].a[author] = (live[i].a[author] || 0) + 1;
        }
    }

    function normCss(s) {
        return (s || '').replace(/\s+/g, ' ').trim().substr(0, 60);
    }

    function styleMark(id, text) {
        var a = authorOf(), p = normCss(text);
        if (id) styleOwners['#' + id] = a;
        if (p) styleOwners[p] = a;
    }

    function styleFromHtml(s) {
        var re = /<style([^>]*)>([\s\S]{0,120})/gi, m, id;
        while ((m = re.exec(s))) {
            id = (m[1].match(/id\s*=\s*["']([^"']+)/i) || [])[1];
            styleMark(id, m[2].replace(/<[\s\S]*$/, ''));
        }
    }

    function parseHtml(s) {
        var re = /<([a-z][a-z0-9]*)([^>]*)>([^<]{1,40})(?=<)/gi, m, cls, c;
        while ((m = re.exec(s))) {
            cls = (m[2].match(/class\s*=\s*["']([^"']*)["']/i) || [])[1] || '';
            c = classify(m[3], cls);
            if (c) addRec(c, cls.split(/\s+/));
        }
        if (s.indexOf('<style') !== -1) styleFromHtml(s);
    }

    function noteElText(text, el) {
        var c;
        if (el.tagName === 'STYLE') {
            styleMark(el.id, text);
            return;
        }
        c = classify(text, attr(el, 'class'));
        if (c) addRec(c, tokensFor(el));
    }

    function walk(root) {
        var els = [], d, i, el, t, c;
        d = root.querySelectorAll ? root.querySelectorAll('*') : [];
        if (d.length > 150) return;
        if (root.nodeType === 1) els.push(root);
        for (i = 0; i < d.length; i++) els.push(d[i]);
        for (i = 0; i < els.length; i++) {
            el = els[i];
            if (el.tagName === 'STYLE') {
                styleMark(el.id, el.textContent);
                continue;
            }
            if (el.children.length > 2) continue;
            t = ownText(el);
            if (!t) continue;
            c = classify(t, attr(el, 'class'));
            if (c) addRec(c, tokensFor(el));
        }
    }

    function now() {
        return (window.performance && performance.now) ? performance.now() : Date.now();
    }

    function note(v, ctx) {
        if (!active || v == null) return;
        var t0 = now();
        noteInner(v, ctx);
        spent += now() - t0;
        calls++;
        if (spent > BUDGET_MS) stopRecording('исчерпан лимит времени');
        else if (calls > MAX_CALLS) stopRecording('слишком много вставок');
    }

    function noteInner(v, ctx) {
        try {
            if (typeof v === 'string') {
                if (v.length > 12000) return;
                if (v.indexOf('<') !== -1) parseHtml(v);
                else if (ctx && ctx.nodeType === 1) noteElText(v, ctx);
                return;
            }
            if (v.nodeType === 3) {
                if (ctx && ctx.nodeType === 1) noteElText(v.nodeValue, ctx);
                return;
            }
            if (v.nodeType === 1 || v.nodeType === 11) walk(v);
        } catch (e) {}
    }

    function wrapMethod(proto, name, pick, parentCtx) {
        var orig = proto && proto[name];
        if (typeof orig !== 'function') return;
        proto[name] = function () {
            if (active) {
                try {
                    var vals = pick(arguments), ctx = parentCtx ? this.parentNode : this, i;
                    for (i = 0; i < vals.length; i++) note(vals[i], ctx);
                } catch (e) {}
            }
            return orig.apply(this, arguments);
        };
    }

    function wrapSetter(protos, prop) {
        var i, d, proto;
        for (i = 0; i < protos.length; i++) {
            proto = protos[i];
            d = proto && Object.getOwnPropertyDescriptor(proto, prop);
            if (d && d.set && d.configurable) {
                (function (proto, d) {
                    Object.defineProperty(proto, prop, {
                        configurable: true,
                        enumerable: d.enumerable,
                        get: d.get,
                        set: function (v) {
                            if (active) note(v, this);
                            return d.set.call(this, v);
                        }
                    });
                })(proto, d);
                return;
            }
        }
    }

    function first(a) { return [a[0]]; }
    function second(a) { return [a[1]]; }
    function all(a) { return [].slice.call(a); }

    function hookDom() {
        wrapMethod(Node.prototype, 'appendChild', first);
        wrapMethod(Node.prototype, 'insertBefore', first);
        wrapMethod(Node.prototype, 'replaceChild', first);
        wrapMethod(Element.prototype, 'append', all);
        wrapMethod(Element.prototype, 'prepend', all);
        wrapMethod(Element.prototype, 'before', all, true);
        wrapMethod(Element.prototype, 'after', all, true);
        wrapMethod(Element.prototype, 'replaceWith', all, true);
        wrapMethod(Element.prototype, 'insertAdjacentHTML', second);
        wrapMethod(Element.prototype, 'insertAdjacentElement', second);
        wrapSetter([Element.prototype, HTMLElement.prototype, Node.prototype], 'innerHTML');
        wrapSetter([Element.prototype, HTMLElement.prototype, Node.prototype], 'outerHTML');
        wrapSetter([Node.prototype], 'textContent');
        wrapSetter([HTMLElement.prototype], 'innerText');
    }

    var lampaHooked = false;

    function hookLampa() {
        if (lampaHooked) return;
        lampaHooked = true;
        try {
            var T = Lampa.Template, tadd = T.add;
            T.add = function () {
                note(arguments[1]);
                return tadd.apply(T, arguments);
            };
        } catch (e) {}
    }

    /* ================= CSS ================= */

    function eachRule(fn) {
        var sheets = document.styleSheets, i;
        function walkRules(rules, sheet) {
            var j, r;
            for (j = 0; j < rules.length; j++) {
                r = rules[j];
                if (r.cssRules && !r.selectorText) {
                    try { walkRules(r.cssRules, sheet); } catch (e) {}
                } else fn(r, sheet);
            }
        }
        for (i = 0; i < sheets.length; i++) {
            try { walkRules(sheets[i].cssRules, sheets[i]); } catch (e) {}
        }
    }

    function sheetAuthor(sheet) {
        var n = sheet.ownerNode, a;
        if (sheet.href) return /lampa-main\/|app\.css/i.test(sheet.href) ? 'ядро Lampa' : plugKey(sheet.href);
        if (n) {
            a = n.id ? styleOwners['#' + n.id] : null;
            if (a) return a;
            a = styleOwners[normCss(n.textContent)];
            if (a) return a;
        }
        return null;
    }

    function cssAuthor(el) {
        var found = null;
        eachRule(function (r, sheet) {
            var ok = false, a;
            if (!r.selectorText || !r.style) return;
            try { ok = el.matches(r.selectorText); } catch (e) {}
            if (!ok) return;
            if (!(r.style.getPropertyValue('background') || r.style.getPropertyValue('background-color') ||
                  r.style.getPropertyValue('content') || r.style.getPropertyValue('z-index'))) return;
            a = sheetAuthor(sheet);
            if (a) found = a;
        });
        return found;
    }

    /* ================= анализ экрана ================= */

    function containerOf(el) {
        var p = el.parentNode, i = 0, t, k;
        while (p && p.nodeType === 1 && i < 12) {
            t = tokensOf(p);
            for (k = 0; k < t.length; k++) {
                if (CONTAINERS.indexOf(t[k]) !== -1) return p;
            }
            p = p.parentNode;
            i++;
        }
        return null;
    }

    function authorsFor(cat, el) {
        var toks = tokensFor(el), out = {}, list = [], i, r, a;
        for (i = 0; i < toks.length; i++) {
            r = rec[cat + '|' + toks[i]];
            if (r) for (a in r.a) out[a] = 1;
        }
        for (a in out) list.push(a);
        if (!list.length) {
            a = cssAuthor(el);
            if (a) list.push(a + ' (по CSS)');
        }
        if (!list.length) list.push('неизвестно');
        return list;
    }

    function scanCards() {
        var nodes = document.body.getElementsByTagName('*'), groups = {}, order = [], byCont = {};
        var i, el, t, cat, cont, id, nm, sig, key, g, ck, dups = {}, dupList = [];
        var cc, k, sigs, dk, d, s, parts, names;

        for (i = 0; i < nodes.length && i < 40000; i++) {
            el = nodes[i];
            if (el.children.length > 2) continue;
            t = ownText(el);
            if (!t || t.length > 30) continue;
            cat = classify(t, attr(el, 'class'));
            if (!cat) continue;
            cont = containerOf(el);
            if (!cont) continue;
            if (!el.getClientRects().length) continue;
            sig = sel(el);
            nm = norm(cat, t);
            key = cat + '|' + nm + '|' + sig;
            g = groups[key];
            if (!g) {
                g = groups[key] = { cat: cat, text: t, norm: nm, sig: sig, el: el, count: 0 };
                order.push(g);
            }
            g.count++;
            id = cont.__lh || (cont.__lh = ++cid);
            byCont[id] = byCont[id] || {};
            ck = cat + '|' + nm;
            byCont[id][ck] = byCont[id][ck] || {};
            byCont[id][ck][sig] = 1;
        }

        for (i = 0; i < order.length; i++) order[i].authors = authorsFor(order[i].cat, order[i].el);

        for (cc in byCont) {
            for (k in byCont[cc]) {
                sigs = Object.keys(byCont[cc][k]).sort();
                if (sigs.length < 2) continue;
                dk = k + '|' + sigs.join('|');
                if (!dups[dk]) {
                    parts = k.split('|');
                    d = dups[dk] = { cat: parts[0], norm: parts[1], sigs: sigs, count: 0, text: '', authors: {}, perSig: [] };
                    for (i = 0; i < sigs.length; i++) {
                        g = groups[k + '|' + sigs[i]];
                        if (!g) continue;
                        if (!d.text) d.text = g.text;
                        names = pick(g.authors);
                        d.perSig.push('`' + sigs[i] + '`: ' + (names.length ? names : ['неизвестно']).map(label).join(', '));
                        for (s = 0; s < g.authors.length; s++) d.authors[g.authors[s]] = 1;
                    }
                    dupList.push(d);
                }
                dups[dk].count++;
            }
        }

        return { items: order, groups: groups, dups: dupList };
    }

    function summarize(scan) {
        var out = ['=== КРАТКАЯ СПРАВКА ==='], i, j, d, names, byCat = {}, g, list, shown, line, onlyUnknown = false;

        if (!scan.items.length) {
            out.push('На экране не найдено карточек с типом, годом, рейтингом или качеством. Открой главную со списком карточек и повтори.');
            return out;
        }

        for (i = 0; i < scan.dups.length; i++) {
            d = scan.dups[i];
            names = pick(Object.keys(d.authors));
            line = 'ВНИМАНИЕ: задвоилось «' + d.text + '» (карточек: ' + d.count + '). ';
            if (!names.length) {
                line += 'Автор не определён.';
                onlyUnknown = true;
            } else if (names.length > 1) {
                line += 'Его выводят ' + names.map(label).join(' и ') + '. Желательно отключить один из них.';
            } else {
                line += 'Его дважды выводит ' + label(names[0]) + ': проверь настройки плагина.';
            }
            out.push(line);
            for (j = 0; j < d.perSig.length; j++) out.push('   ' + d.perSig[j]);
        }

        for (i = 0; i < scan.items.length; i++) {
            g = scan.items[i];
            byCat[g.cat] = byCat[g.cat] || {};
            for (j = 0; j < g.authors.length; j++) {
                byCat[g.cat][g.authors[j]] = (byCat[g.cat][g.authors[j]] || 0) + g.count;
            }
        }

        out.push('', 'Что и чем выводится:');
        for (i = 0; i < CATS.length; i++) {
            if (!byCat[CATS[i].id]) continue;
            (function (counts) {
                list = Object.keys(counts).sort(function (x, y) { return counts[y] - counts[x]; }).slice(0, 5);
            })(byCat[CATS[i].id]);
            shown = pick(list);
            if (!shown.length) {
                shown = ['неизвестно'];
                onlyUnknown = true;
            }
            out.push('• ' + CATS[i].name + ': ' + shown.map(label).join(', '));
        }

        out.push('');
        out.push(scan.dups.length ? 'Других конфликтов и задвоений не найдено.' : 'Конфликтов и задвоений не обнаружено.');
        if (onlyUnknown) {
            out.push(recState === 'не велась'
                ? 'Автор не определён: нажми «Записать» в настройках, пролистай главную и открой справку снова.'
                : 'Автор не определён: источник не оставил адрес скрипта.');
        }
        return out;
    }

    function details(scan) {
        var out = ['', '=== ДЕТАЛИ ==='], list = scan.items.slice(), i, g, found = 0, pl = [], p;

        list.sort(function (x, y) { return y.count - x.count; });
        for (i = 0; i < list.length && i < 30; i++) {
            g = list[i];
            out.push('[x' + g.count + '] `' + g.sig + '` «' + g.text + '» (' + catName(g.cat) + ') <- ' + g.authors.map(label).join(', '));
        }

        out.push('', '=== CSS content с данными ===');
        eachRule(function (r, sheet) {
            var c = r.style && r.style.content, a;
            if (!c || found >= 10) return;
            c = c.replace(/^["']|["']$/g, '');
            if (classify(c, '')) {
                found++;
                a = sheetAuthor(sheet);
                out.push(r.selectorText + ' { content:' + c + ' } <- ' + (a ? label(a) : 'неизвестно'));
            }
        });
        if (!found) out.push('нет');

        out.push('', '=== ПЛАГИНЫ (настройки Lampa) ===');
        try {
            pl = Lampa.Storage.get('plugins', '[]') || [];
            if (typeof pl === 'string') pl = JSON.parse(pl);
        } catch (e) { pl = []; }
        for (i = 0; i < pl.length; i++) {
            p = pl[i];
            out.push((typeof p === 'string' ? p : p.url) + (p && p.status === 0 ? '  (выкл)' : ''));
        }
        if (!pl.length) out.push('не удалось прочитать');
        return out;
    }

    function buildReport(full) {
        var scan = scanCards(), out = [];
        out.push('Label Hunter v4 · запись: ' + recState);
        out.push('Личные данные скрыты.', '');
        out = out.concat(summarize(scan));
        if (full) out = out.concat(details(scan));
        return clean(out.join('\n'));
    }

    /* ================= интерфейс ================= */

    function noty(text) {
        try { Lampa.Noty.show(text); } catch (e) {}
    }

    function esc(t) {
        return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // оформление для окна: «код»-плашки, цветные пометки; копируется обычный текст
    function toHtml(text) {
        var h = esc(text);
        h = h.replace(/^(=== .* ===)$/gm, '<b style="color:#fff">$1</b>');
        h = h.replace(/ВНИМАНИЕ:/g, '<b style="color:#ffb74d">ВНИМАНИЕ:</b>');
        h = h.replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,.14);padding:.05em .35em;border-radius:.3em;font-family:monospace">$1</code>');
        h = h.replace(/(<\/code>) (\[[^\]]+\])/g, '$1 <span style="opacity:.6">$2</span>');
        h = h.replace(/автор не определён/gi, function (m) {
            return '<span style="background:rgba(255,152,0,.28);color:#ffcc80;padding:.05em .4em;border-radius:.3em">' + m + '</span>';
        });
        h = h.replace(/ядро Lampa/g, '<span style="background:rgba(100,181,246,.22);color:#90caf9;padding:.05em .4em;border-radius:.3em">ядро Lampa</span>');
        h = h.replace(/(Конфликтов и задвоений не обнаружено\.)/g, '<span style="color:#81c784">$1</span>');
        return h;
    }

    function show(text) {
        var was = active;
        active = false;
        try {
            var box = $('<div></div>').css({
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                fontSize: '0.8em',
                lineHeight: 1.4,
                maxHeight: '70vh',
                overflow: 'auto'
            }).html(toHtml(text));
            Lampa.Modal.open({
                title: 'Охотник за метками',
                html: box,
                size: 'large',
                onBack: function () {
                    Lampa.Modal.close();
                    Lampa.Controller.toggle('settings_component');
                }
            });
        } catch (e) {
            noty('Не удалось открыть окно, отчёт в консоли');
            try { console.log(text); } catch (e2) {}
        }
        active = was;
    }

    function flushNote() {
        if (!pendingNote) return;
        try {
            Lampa.Noty.show(pendingNote);
            pendingNote = '';
        } catch (e) {}
    }

    function startRecording() {
        active = true;
        recState = 'идёт';
        timer = setTimeout(function () { stopRecording('время вышло'); }, SESSION_MS);
        hookDom();
        if (window.Lampa) hookLampa();
    }

    function stopRecording(reason) {
        if (!active) return;
        active = false;
        clearTimeout(timer);
        recState = 'остановлена' + (reason ? ' (' + reason + ')' : '');
        pendingNote = 'Запись остановлена' + (reason ? ' (' + reason + ')' : '') + '. Открой справку';
        setTimeout(flushNote, 0);
    }

    function armAndReload() {
        try { localStorage.setItem(ARM, String(Date.now())); } catch (e) {}
        noty('Перезапуск Lampa…');
        setTimeout(function () { window.location.reload(); }, 600);
    }

    function askRestart() {
        var back = null;
        try { back = Lampa.Controller.enabled().name; } catch (e) {}
        function restore() {
            try { if (back) Lampa.Controller.toggle(back); } catch (e) {}
        }
        try {
            Lampa.Select.show({
                title: 'Для записи нужен перезапуск Lampa. Перезапустить сейчас?',
                items: [
                    { title: 'Да, перезапустить', yes: true },
                    { title: 'Нет, не включать' }
                ],
                onSelect: function (a) {
                    restore();
                    if (a && a.yes) armAndReload();
                    else noty('Запись не включена');
                },
                onBack: function () {
                    restore();
                    noty('Запись не включена');
                }
            });
        } catch (e) {
            if (window.confirm && window.confirm('Для записи нужен перезапуск Lampa. Перезапустить сейчас?')) armAndReload();
        }
    }

    function onRecordButton() {
        if (active) noty('Запись уже идёт');
        else askRestart();
    }

    function onStopButton() {
        if (active) stopRecording('вручную');
        else noty('Запись сейчас не ведётся');
    }

    function copyReport() {
        var text = buildReport(true);
        try {
            Lampa.Utils.copyTextToClipboard(text, function () {
                noty('Отчёт скопирован');
            }, function () {
                noty('Не удалось скопировать');
            });
        } catch (e) {
            noty('Копирование недоступно, используй «Полный отчёт»');
        }
    }

    function initSettings() {
        try {
            Lampa.SettingsApi.addComponent({
                component: 'label_hunter',
                name: 'Охотник за метками',
                icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>'
            });
            [
                ['lh_summary', 'Показать справку', 'Кто выводит тип, год, рейтинг, качество, серии; есть ли задвоения', function () { show(buildReport(false)); }],
                ['lh_report', 'Полный отчёт', 'Справка и детали по каждому элементу', function () { show(buildReport(true)); }],
                ['lh_copy', 'Скопировать полный отчёт', 'Адреса, почта и токены в отчёте скрыты', copyReport],
                ['lh_rec_on', 'Записать (разово, с перезапуском)', 'Нужна для точного определения плагина. Запись идёт 3 минуты и выключается сама', onRecordButton],
                ['lh_rec_off', 'Остановить запись', 'Досрочно, если она идёт', onStopButton]
            ].forEach(function (p) {
                Lampa.SettingsApi.addParam({
                    component: 'label_hunter',
                    param: { name: p[0], type: 'button' },
                    field: { name: p[1], description: p[2] },
                    onChange: p[3]
                });
            });
        } catch (e) {
            noty('Охотник за метками: меню настроек недоступно, используй window.labelHunter');
        }
    }

    window.labelHunter = {
        report: function (full) { return buildReport(full !== false); },
        show: function (full) { show(buildReport(full !== false)); },
        html: function (full) { return toHtml(buildReport(full !== false)); },
        on: function () { askRestart(); },
        off: function () { stopRecording('вручную'); }
    };

    if (armedAtLoad) startRecording();

    function start() {
        initSettings();
        flushNote();
        if (active) noty('Label Hunter: запись идёт, выключится сама через ' + Math.max(1, Math.round(SESSION_MS / 60000)) + ' мин.');
    }

    if (window.appready) start();
    else if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') start();
        });
    }
})();

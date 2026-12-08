(function () {  
    if (window.__lampac_anti_dmca_v2) return;  
    window.__lampac_anti_dmca_v2 = true;  
    window.__lampac_anti_dmca = true;  
    var REFETCH_TIMEOUT = 8000;  
    var SLOW_FAIL_MS = 3000;  
    var FAIL_TTL = 120000;  
    var MARK = '__antiDmca';  
    var DEFAULT_APPEND = 'content_ratings,release_dates,external_ids,keywords,alternative_titles,images';  
    var STRIP_PARAMS = ['email', 'account_email', 'uid', 'token'];  
    var TMDB_PATH_RE = /\/3\/(movie|tv)\/(\d+)(\/[^?#]*)?$/;  
    var KP_LIST_RE = /\/api\/kinopoisk\/list/;  
    var ID_SUBS = ['credits', 'aggregate_credits', 'videos', 'images', 'external_ids', 'keywords', 'release_dates', 'content_ratings', 'alternative_titles', 'translations', 'reviews', 'lists', 'watch', 'screened_theatrically'];  
    var TMDB_DIRECT = 'https://api.themoviedb.org/3/';  
    var SERVER_ORIGIN = 'https://beta.l-vid.online';  
    var SCRIPT_ORIGIN = scriptOrigin();  
    var BASE = resolveBase();  
    var installed = { listeners: false, parse: false, utils: false, kinopoisk: false };  
    var lockedSettings = null;  
    var settingsInterval = null;  
    var failedAt = {};  
    function log(msg) {  
        try {  
            if (window.console && console.log) console.log('[anti-dmca] ' + msg);  
        } catch (e) {}  
    }  
    function now() {  
        return Date.now();  
    }  
    function isArray(v) {  
        return Array.isArray ? Array.isArray(v) : Object.prototype.toString.call(v) === '[object Array]';  
    }  
    function isPlainObject(v) {  
        return !!v && typeof v === 'object' && !isArray(v);  
    }  
    function isNumericId(v) {  
        if (typeof v === 'number') return v > 0 && v % 1 === 0;  
        return typeof v === 'string' && /^\d+$/.test(v) && !/^0+$/.test(v);  
    }  
    function hasStatusCode(d) {  
        return d.status_code !== undefined && d.status_code !== null;  
    }  
    function hasTitle(d) {  
        return !!(d.title || d.name || d.original_title || d.original_name);  
    }  
    function isBlockedStub(d) {  
        if (d.blocked === true) return true;  
        if (d.blocked !== false) return false;  
        for (var k in d) {  
            if (Object.prototype.hasOwnProperty.call(d, k) && k !== 'blocked') return false;  
        }  
        return true;  
    }  
    function hostOf(u) {  
        return String(u || '').replace(/^[a-z]+:\/\//i, '').toLowerCase().split(/[\/?#]/)[0];  
    }  
    function originOf(src) {  
        var m = /^(https?:)?\/\/([^\/?#]+)/i.exec(src || '');  
        if (!m) return '';  
        var proto = m[1];  
        if (!proto) proto = pageIsHttps() ? 'https:' : 'http:';  
        return proto.toLowerCase() + '//' + m[2];  
    }  
    function pageIsHttps() {  
        try {  
            return !!(window.location && window.location.protocol === 'https:');  
        } catch (e) {  
            return false;  
        }  
    }  
    function scriptOrigin() {  
        try {  
            var cs = document.currentScript;  
            if (cs && cs.src && cs.src.indexOf('anti-dmca') >= 0) return originOf(cs.src);  
            var list = document.getElementsByTagName('script');  
            for (var i = list.length - 1; i >= 0; i--) {  
                var src = list[i].src || '';  
                if (src.indexOf('anti-dmca') >= 0) return originOf(src);  
            }  
        } catch (e) {}  
        return '';  
    }  
    function resolveBase() {  
        var origin = '';  
        var server = SERVER_ORIGIN;  
        if (server && server.charAt(0) !== '{' && /^https?:\/\/[^\/?#]+/i.test(server)) origin = server.replace(/\/+$/, '');  
        if (SCRIPT_ORIGIN) {  
            if (!origin) origin = SCRIPT_ORIGIN;  
            else if (hostOf(origin) === hostOf(SCRIPT_ORIGIN)) origin = SCRIPT_ORIGIN;  
            else if (pageIsHttps() && /^http:/i.test(origin) && /^https:/i.test(SCRIPT_ORIGIN)) origin = SCRIPT_ORIGIN;  
        }  
        return origin ? origin + '/tmdb/api/3/' : TMDB_DIRECT;  
    }  
    function tmdbKey() {  
        try {  
            var T = window.Lampa && window.Lampa.TMDB;  
            if (T && typeof T.key === 'function') return String(T.key() || '');  
        } catch (e) {}  
        return '';  
    }  
    function tmdbLang() {  
        try {  
            var S = window.Lampa && window.Lampa.Storage;  
            var v = S && typeof S.field === 'function' ? S.field('tmdb_lang') : '';  
            if (v) return String(v);  
        } catch (e) {}  
        return 'ru';  
    }  
    function imageLangs(lang) {  
        var first = String(lang || 'en').split(/[-_,]/)[0] || 'en';  
        var list = [first, 'en', 'null'];  
        var out = [];  
        for (var i = 0; i < list.length; i++) if (out.indexOf(list[i]) < 0) out.push(list[i]);  
        return out.join(',');  
    }  
    function paramName(part) {  
        var k = part.split('=')[0];  
        try { k = decodeURIComponent(k); } catch (e) {}  
        return k.toLowerCase();  
    }  
    function parseTmdbUrl(url) {  
        if (typeof url !== 'string' || !url) return null;  
        var cut = url.search(/[?#]/);  
        var path = cut >= 0 ? url.slice(0, cut) : url;  
        var m = TMDB_PATH_RE.exec(path);  
        if (!m) return null;  
        var sub = m[3] ? m[3].replace(/\/+$/, '') : '';  
        var query = '';  
        if (cut >= 0 && url.charAt(cut) === '?') {  
            query = url.slice(cut + 1);  
            var hi = query.indexOf('#');  
            if (hi >= 0) query = query.slice(0, hi);  
        }  
        return { url: url, method: m[1], id: m[2], sub: sub, detail: !sub, query: query };  
    }  
    function buildRefetchUrl(info) {  
        var parts = info.query ? info.query.split('&') : [];  
        var out = [];  
        var seen = {};  
        var has = function (n) { return Object.prototype.hasOwnProperty.call(seen, n); };  
        for (var i = 0; i < parts.length; i++) {  
            if (!parts[i]) continue;  
            var name = paramName(parts[i]);  
            if (STRIP_PARAMS.indexOf(name) >= 0 || has(name)) continue;  
            seen[name] = true;  
            out.push(parts[i]);  
        }  
        if (!has('api_key')) {  
            var key = tmdbKey();  
            if (key) out.push('api_key=' + encodeURIComponent(key));  
        }  
        if (info.detail) {  
            var lang = tmdbLang();  
            if (!has('language')) out.push('language=' + encodeURIComponent(lang));  
            if (!has('append_to_response')) {  
                out.push('append_to_response=' + DEFAULT_APPEND);  
                if (!has('include_image_language')) out.push('include_image_language=' + imageLangs(lang));  
            }  
        }  
        return BASE + info.method + '/' + info.id + info.sub + (out.length ? '?' + out.join('&') : '');  
    }  
    function isTmdbApiPath(url) {  
        if (typeof url !== 'string') return false;  
        var cut = url.search(/[?#]/);  
        return /\/3\//.test(cut >= 0 ? url.slice(0, cut) : url);  
    }  
    function isUsableDetail(data) {  
        return data.blocked !== true && !hasStatusCode(data) && isNumericId(data.id) && hasTitle(data);  
    }  
    function isGoodRefetch(json, info) {  
        if (!isPlainObject(json) || json.blocked === true || hasStatusCode(json)) return false;  
        if (info.detail) return isUsableDetail(json) && String(json.id) === info.id;  
        var seg = info.sub.split('/');  
        if (seg[1] === 'season') {  
            if (seg.length === 3) {  
                return isArray(json.episodes) && (json.season_number === undefined || json.season_number === null || String(json.season_number) === seg[2]);  
            }  
            return isNumericId(json.id);  
        }  
        if (ID_SUBS.indexOf(seg[1]) >= 0) return String(json.id) === info.id;  
        return json.id !== undefined ? String(json.id) === info.id : isArray(json.results);  
    }  
    function normalizeCard(card, method) {  
        if (!isPlainObject(card) || !isNumericId(card.id) || card.blocked === true) return;  
        if (!isArray(card.production_countries)) card.production_countries = [];  
        if (!isArray(card.production_companies)) card.production_companies = [];  
        if (!isArray(card.genres)) card.genres = [];  
        if (!card.title && !card.name) {  
            var t = card.original_title || card.original_name || '';  
            if (method === 'tv') card.name = t;  
            else card.title = t;  
        }  
    }  
    function rememberFail(key) {  
        if (Object.keys(failedAt).length > 200) failedAt = {};  
        failedAt[key] = now();  
    }  
    function recentlyFailed(key) {  
        var t = failedAt[key];  
        if (!t) return false;  
        if (now() - t < FAIL_TTL) return true;  
        delete failedAt[key];  
        return false;  
    }  
    function fetchJson(url, timeout, ok, fail) {  
        var finished = false;  
        var xhr = null;  
        var timer = null;  
        function finish(json, err) {  
            if (finished) return;  
            finished = true;  
            if (timer) clearTimeout(timer);  
            try {  
                if (err) fail(err);  
                else ok(json);  
            } catch (e) {  
                log('callback error: ' + (e && e.message));  
                if (!err) {  
                    try { fail('exception'); } catch (e2) {}  
                }  
            }  
        }  
        timer = setTimeout(function () {  
            finish(null, 'timeout');  
            try { if (xhr && xhr.abort) xhr.abort(); } catch (e) {}  
        }, timeout + 1000);  
        var jq = window.jQuery || window.$;  
        if (jq && typeof jq.ajax === 'function') {  
            try {  
                xhr = jq.ajax({  
                    url: url,  
                    dataType: 'json',  
                    timeout: timeout,  
                    crossDomain: true,  
                    success: function (json) { finish(json); },  
                    error: function (x, status) {  
                        var code = x && x.status;  
                        finish(null, status === 'error' && code ? 'http ' + code : status || 'error');  
                    }  
                });  
                return;  
            } catch (e) {  
                xhr = null;  
            }  
        }  
        try {  
            var req = new XMLHttpRequest();  
            xhr = req;  
            req.open('GET', url, true);  
            try { req.timeout = timeout; } catch (e) {}  
            req.onreadystatechange = function () {  
                if (req.readyState !== 4) return;  
                if (req.status >= 200 && req.status < 300) {  
                    var json;  
                    try { json = JSON.parse(req.responseText); } catch (e) { return finish(null, 'parse'); }  
                    finish(json);  
                } else finish(null, 'http ' + req.status);  
            };  
            req.send(null);  
        } catch (e) {  
            finish(null, 'xhr');  
        }  
    }  
    function manualSender(params) {  
        return function (payload) {  
            var p = params || {};  
            var steps = ['before_complite', 'complite', 'after_complite', 'end'];  
            for (var i = 0; i < steps.length; i++) {  
                if (typeof p[steps[i]] !== 'function') continue;  
                try {  
                    if (steps[i] === 'end') p.end();  
                    else p[steps[i]](payload);  
                } catch (err) {  
                    log('manualSender ' + steps[i] + ' error: ' + (err && err.message));  
                }  
            }  
        };  
    }  
    function replaceOrBlock(e, data, info) {  
        var key = info.method + '/' + info.id;  
        var label = key + info.sub;  
        if (typeof e.abort !== 'function') {  
            log(label + ': no abort() (native request), ' + (info.detail ? 'marking blocked' : 'passing as is'));  
            if (info.detail) data.blocked = true;  
            return;  
        }  
        if (recentlyFailed(key)) {  
            log(label + ': proxy recently failed, skipping refetch');  
            if (info.detail) data.blocked = true;  
            return;  
        }  
        var send;  
        try {  
            send = e.abort();  
        } catch (err) {  
            log(label + ': abort() threw: ' + (err && err.message));  
            if (info.detail) data.blocked = true;  
            return;  
        }  
        if (typeof send !== 'function') {  
            log(label + ': abort() returned no sender, using manualSender');  
            send = manualSender(e.params);  
        }  
        var started = now();  
        var delivered = false;  
        function deliver(payload) {  
            if (delivered) return;  
            delivered = true;  
            try {  
                send(payload);  
            } catch (err) {  
                log(label + ': deliver error: ' + (err && err.message));  
            }  
        }  
        function fallback(reason, slow) {  
            if (delivered) return;  
            try {  
                if (slow) rememberFail(key);  
                log(label + ': refetch failed (' + reason + '), ' + (info.detail ? 'showing blocked' : 'passing original'));  
                if (info.detail) data.blocked = true;  
            } catch (err) {}  
            deliver(data);  
        }  
        try {  
            var url = buildRefetchUrl(info);  
            log(label + ': refetching via ' + url);  
            started = now();  
            fetchJson(url, REFETCH_TIMEOUT, function (json) {  
                try {  
                    if (!isGoodRefetch(json, info)) return fallback('bad response', false);  
                    if (info.detail) normalizeCard(json, info.method);  
                    delete failedAt[key];  
                    log(label + ': refetch ok in ' + (now() - started) + 'ms');  
                    deliver(json);  
                } catch (err) {  
                    fallback('exception: ' + (err && err.message), false);  
                }  
            }, function (reason) {  
                fallback(reason, reason === 'timeout' || now() - started >= SLOW_FAIL_MS);  
            });  
        } catch (err) {  
            fallback('exception: ' + (err && err.message), false);  
        }  
    }  
    function handleSecuses(e) {  
        if (!e || !e.params) return;  
        var data = e.data;  
        if (!isPlainObject(data)) return;  
        var url = e.params.url;  
        if (typeof url === 'string' && KP_LIST_RE.test(url)) {  
            var n = isArray(data.results) ? data.results.length : -1;  
            data.results = [];  
            log('kinopoisk list emptied (' + n + ' items) from ' + url);  
            return;  
        }  
        var info = parseTmdbUrl(url);  
        if (info && info.detail) {  
            if (isUsableDetail(data)) {  
                normalizeCard(data, info.method);  
            } else {  
                log(info.method + '/' + info.id + ': unusable card (blocked=' + data.blocked + ', id=' + data.id + ', status_code=' + data.status_code + ')');  
                replaceOrBlock(e, data, info);  
            }  
            return;  
        }  
        if (info) {  
            if (isBlockedStub(data)) {  
                log(info.method + '/' + info.id + info.sub + ': blocked stub on subresource');  
                replaceOrBlock(e, data, info);  
            }  
            return;  
        }  
        if (data.blocked === true && isArray(data.results) && data.results.length && isTmdbApiPath(url)) {  
            data.blocked = false;  
            log('unblocked list response: ' + url);  
        }  
    }  
    function onRequestSecuses(e) {  
        try {  
            handleSecuses(e);  
        } catch (err) {  
            log('request_secuses error: ' + (err && err.message));  
        }  
    }  
    function onRequestBefore(e) {  
        try {  
            var params = e && e.params;  
            if (!params || typeof params.complite !== 'function' || params.complite[MARK]) return;  
            var info = parseTmdbUrl(params.url);  
            if (!info || !info.detail) return;  
            var original = params.complite;  
            var wrapped = function (data) {  
                try {  
                    if (isPlainObject(data)) {  
                        if (isUsableDetail(data)) normalizeCard(data, info.method);  
                        else {  
                            data.blocked = true;  
                            log(info.method + '/' + info.id + ': complite got unusable card, marking blocked');  
                        }  
                    }  
                } catch (err) {}  
                return original.apply(this, arguments);  
            };  
            wrapped[MARK] = true;  
            params.complite = wrapped;  
        } catch (err) {  
            log('request_before error: ' + (err && err.message));  
        }  
    }  
    function lockSettings() {  
        try {  
            var s = window.lampa_settings = window.lampa_settings || {};  
            if (s === lockedSettings) return;  
            s.disable_features = s.disable_features || {};  
            s.disable_features.dmca = true;  
            s.disable_features.kinopoisk = true;  
            try {  
                Object.defineProperty(s, 'dcma', {  
                    get: function () { return false; },  
                    set: function () {},  
                    configurable: true,  
                    enumerable: true  
                });  
                log('settings locked: dcma getter installed');  
            } catch (e) {  
                s.dcma = false;  
                if (!settingsInterval) {  
                    settingsInterval = setInterval(function () {  
                        try { if (window.lampa_settings.dcma !== false) window.lampa_settings.dcma = false; } catch (er) {}  
                    }, 5000);  
                }  
                log('settings locked: dcma via interval fallback');  
            }  
            lockedSettings = s;  
        } catch (e) {}  
    }  
    function patchKinopoisk() {  
        try {  
            var A = window.AndroidJS;  
            if (!A) {  
                if (window.appready) {  
                    log('patchKinopoisk: no AndroidJS after appready, done');  
                    return true;  
                }  
                return false;  
            }  
            if (A[MARK]) return true;  
            if (typeof A.openBrowser === 'function') {  
                try {  
                    Object.defineProperty(A, 'openBrowser', {  
                        get: function () { return null; },  
                        set: function () {},  
                        configurable: true  
                    });  
                    log('patchKinopoisk: openBrowser neutralized via defineProperty');  
                } catch (e) {  
                    A.openBrowser = null;  
                    log('patchKinopoisk: openBrowser neutralized via assignment');  
                }  
            } else {  
                log('patchKinopoisk: openBrowser not a function (' + typeof A.openBrowser + ')');  
            }  
            A[MARK] = true;  
        } catch (e) {  
            log('patchKinopoisk error: ' + (e && e.message));  
        }  
        return true;  
    }  
    function patchParseCountries() {  
        var L = window.Lampa;  
        var src = L && L.Api && L.Api.sources && L.Api.sources.tmdb;  
        if (!src || typeof src.parseCountries !== 'function') return false;  
        if (src.parseCountries[MARK]) return true;  
        var original = src.parseCountries;  
        var wrapped = function () {  
            var result;  
            try {  
                result = original.apply(this, arguments);  
            } catch (e) {  
                return [];  
            }  
            return isArray(result) ? result : [];  
        };  
        wrapped[MARK] = true;  
        try { src.parseCountries = wrapped; } catch (e) { return false; }  
        return src.parseCountries === wrapped;  
    }  
    function onApp(e) {  
        try {  
            if (e && e.type === 'ready') {  
                log('app ready, running installAll');  
                installAll();  
            }  
        } catch (err) {}  
    }  
    function installAll() {  
        lockSettings();  
        if (!installed.kinopoisk) {  
            try { installed.kinopoisk = patchKinopoisk(); } catch (e) {}  
        }  
        var L = window.Lampa;  
        if (!L) return false;  
        if (!installed.listeners && L.Listener && typeof L.Listener.follow === 'function') {  
            L.Listener.follow('request_before', onRequestBefore);  
            L.Listener.follow('request_secuses', onRequestSecuses);  
            L.Listener.follow('app', onApp);  
            installed.listeners = true;  
            log('listeners installed');  
        }  
        if (!installed.utils && L.Utils) {  
            try {  
                L.Utils.dcma = function () { return false; };  
                installed.utils = true;  
                log('Utils.dcma patched');  
            } catch (e) {}  
        }  
        if (!installed.parse) {  
            try {  
                installed.parse = patchParseCountries();  
                if (installed.parse) log('parseCountries patched');  
            } catch (e) {}  
        }  
        return installed.listeners && installed.utils && installed.parse && installed.kinopoisk;  
    }  
    var pollDelay = 50;  
    var pollsAfterReady = 0;  
    function poll() {  
        var done = false;  
        try { done = installAll(); } catch (e) {}  
        if (done) {  
            log('all installed, BASE=' + BASE);  
            return;  
        }  
        if (window.appready && installed.listeners && ++pollsAfterReady > 60) {  
            log('giving up: listeners=' + installed.listeners + ' utils=' + installed.utils + ' parse=' + installed.parse + ' kinopoisk=' + installed.kinopoisk);  
            return;  
        }  
        pollDelay = Math.min(pollDelay * 2, 1000);  
        setTimeout(poll, pollDelay);  
    }  
    log('loaded, BASE=' + BASE + ', SCRIPT_ORIGIN=' + SCRIPT_ORIGIN);  
    poll();  
})();

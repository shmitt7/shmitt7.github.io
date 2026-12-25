(function () {  
    'use strict';  
    if (window.kpRating) return;  
    window.kpRating = true;  
  
    var CACHE_TIME = 15 * 24 * 60 * 60 * 1000; // 15 дней  
    var API_URL = 'https://kinopoiskapiunofficial.tech/';  
    var RATING_URL = 'https://rating.kinopoisk.ru/';  
    var HEADERS = { 'X-API-KEY': 'e52f3b80-3182-4930-b9aa-a349eaa7df23' };  
  
    var network = new Lampa.Reguest();  
  
    document.head.insertAdjacentHTML('beforeend',  
        '<style>.card__vote{display:flex!important;align-items:center!important}' +  
        '.kp-ico{width:.85em;height:1.1em;margin-left:.2em;flex-shrink:0;' +  
        'background:contain no-repeat center url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath fill=\'white\' d=\'M12.049 0C5.45 0 .104 5.373.104 12S5.45 24 12.049 24c3.928 0 7.414-1.904 9.592-4.844l-9.803-5.174l6.256 6.418h-3.559l-4.373-6.086V20.4h-2.89V3.6h2.89v6.095L14.535 3.6h3.559l-6.422 6.627l9.98-5.368C19.476 1.911 15.984 0 12.05 0zm10.924 7.133l-9.994 4.027l10.917-.713a12 12 0 0 0-.923-3.314m-10.065 5.68l10.065 4.054c.458-1.036.774-2.149.923-3.314z\'/%3E%3C/svg%3E")}</style>');  
  
    // ---------- утилиты ----------  
  
    function normTitle(str) {  
        return (str || '').toLowerCase().replace(/ё/g, 'е')  
            .replace(/[\s.,:;’'`!?\-–—]+/g, ' ').trim();  
    }  
  
    function getCache(id) {  
        var cache = Lampa.Storage.cache('kp_rating', 500, {});  
        var item = cache[id];  
        if (!item) return null;  
        if (Date.now() - item.timestamp > CACHE_TIME) {  
            delete cache[id];  
            Lampa.Storage.set('kp_rating', cache);  
            return null;  
        }  
        return item;  
    }  
  
    function setCache(id, data) {  
        var cache = Lampa.Storage.cache('kp_rating', 500, {});  
        cache[id] = { kp: data.kp || 0, imdb: data.imdb || 0, timestamp: Date.now() };  
        Lampa.Storage.set('kp_rating', cache);  
        return cache[id];  
    }  
  
    // ---------- получение рейтинга ----------  
  
    // movie — объект card_data / e.data.movie; cb(kp, imdb)  
    function fetchRating(movie, cb) {  
        var cached = getCache(movie.id);  
        if (cached) return cb(cached.kp, cached.imdb);  
  
        var title = movie.title || movie.name || '';  
        var orig = movie.original_title || movie.original_name || '';  
        var year = parseInt((movie.release_date || movie.first_air_date || '').slice(0, 4)) || 0;  
  
        var done = function (kp, imdb) {  
            var c = setCache(movie.id, { kp: kp, imdb: imdb });  
            cb(c.kp, c.imdb);  
        };  
  
        // шаг 2: рейтинг по KP ID  
        var getById = function (kid) {  
            network.clear();  
            network.timeout(5000);  
            network.native(RATING_URL + kid + '.xml', function (str) {  
                var kp = 0, imdb = 0, ok = false;  
                if (str && str.indexOf('<rating>') >= 0) {  
                    try {  
                        var xml = $($.parseXML(str));  
                        kp = parseFloat(xml.find('kp_rating').text()) || 0;  
                        imdb = parseFloat(xml.find('imdb_rating').text()) || 0;  
                        ok = true;  
                    } catch (e) {}  
                }  
                if (ok) done(kp, imdb);  
                else apiRating(kid);  
            }, function () { apiRating(kid); }, false, { dataType: 'text' });  
        };  
  
        // fallback: рейтинг через unofficial API  
        var apiRating = function (kid) {  
            network.clear();  
            network.timeout(10000);  
            network.silent(API_URL + 'api/v2.2/films/' + kid, function (data) {  
                done(data.ratingKinopoisk || 0, data.ratingImdb || 0);  
            }, function () { done(0, 0); }, false, { headers: HEADERS });  
        };  
  
        // выбор фильма из результатов поиска  
        var choose = function (items) {  
            if (!items || !items.length) return done(0, 0);  
            var cards = items;  
            var tmp;  
  
            if (orig) {  
                tmp = cards.filter(function (f) {  
                    var t = normTitle(orig);  
                    return normTitle(f.nameOriginal).indexOf(t) !== -1 ||  
                           normTitle(f.nameEn).indexOf(t) !== -1 ||  
                           normTitle(f.nameRu).indexOf(t) !== -1;  
                });  
                if (tmp.length) cards = tmp;  
            }  
            if (title) {  
                tmp = cards.filter(function (f) {  
                    var t = normTitle(title);  
                    return normTitle(f.nameRu).indexOf(t) !== -1 ||  
                           normTitle(f.nameEn).indexOf(t) !== -1 ||  
                           normTitle(f.nameOriginal).indexOf(t) !== -1;  
                });  
                if (tmp.length) cards = tmp;  
            }  
            if (cards.length > 1 && year) {  
                tmp = cards.filter(function (f) { return parseInt(f.year) === year; });  
                if (!tmp.length) tmp = cards.filter(function (f) {  
                    var y = parseInt(f.year);  
                    return y && y > year - 2 && y < year + 2;  
                });  
                if (tmp.length) cards = tmp;  
            }  
  
            var kid = cards[0] && (cards[0].kinopoiskId || cards[0].filmId);  
            if (kid) getById(kid); else done(0, 0);  
        };  
  
        // шаг 1: поиск KP ID  
        var searchByTitle = function () {  
            var q = normTitle(title || orig);  
            if (!q) return done(0, 0);  
            network.clear();  
            network.timeout(10000);  
            network.silent(Lampa.Utils.addUrlComponent(API_URL + 'api/v2.1/films/search-by-keyword', 'keyword=' + encodeURIComponent(q)),  
                function (json) { choose(json.films || json.items); },  
                function () { done(0, 0); }, false, { headers: HEADERS });  
        };  
  
        if (movie.imdb_id) {  
            network.clear();  
            network.timeout(10000);  
            network.silent(Lampa.Utils.addUrlComponent(API_URL + 'api/v2.2/films', 'imdbId=' + encodeURIComponent(movie.imdb_id)),  
                function (json) {  
                    var items = json.items || json.films || [];  
                    if (items.length) choose(items); else searchByTitle();  
                },  
                searchByTitle, false, { headers: HEADERS });  
        } else {  
            searchByTitle();  
        }  
    }  
  
    // ---------- карточки в списках ----------  
  
    function paintCard(el, kp) {  
        if (kp <= 0) return;  
        var vote = el.querySelector('.card__vote');  
        if (!vote) {  
            vote = document.createElement('div');  
            vote.className = 'card__vote';  
            var view = el.querySelector('.card__view');  
            if (view) view.appendChild(vote); else return;  
        }  
        vote.innerHTML = kp.toFixed(1) + '<span class="kp-ico"></span>';  
    }  
  
    function observeCard(el) {  
        var d = el.card_data;  
        if (!d || !d.id || el.dataset.kp == d.id) return;  
        if (!d.release_date && !d.first_air_date) return;  
        el.dataset.kp = d.id;  
        fetchRating(d, function (kp) { paintCard(el, kp); });  
    }  
  
    new MutationObserver(function (ms) {  
        ms.forEach(function (m) {  
            m.addedNodes.forEach(function (n) {  
                if (n.nodeType !== 1) return;  
                if (n.classList && n.classList.contains('card')) observeCard(n);  
                if (n.querySelectorAll) n.querySelectorAll('.card').forEach(observeCard);  
            });  
        });  
    }).observe(document.body, { childList: true, subtree: true });  
  
    document.querySelectorAll('.card').forEach(observeCard);  
  
    // ---------- полная карточка ----------  
  
    Lampa.Listener.follow('full', function (e) {  
        if (e.type !== 'complite' || !e.data || !e.data.movie) return;  
        var render = e.object.activity.render();  
        fetchRating(e.data.movie, function (kp, imdb) {  
            if (kp > 0) $('.rate--kp', render).removeClass('hide').find('> div').eq(0).text(kp.toFixed(1));  
            if (imdb > 0) $('.rate--imdb', render).removeClass('hide').find('> div').eq(0).text(imdb.toFixed(1));  
        });  
    });  
})();

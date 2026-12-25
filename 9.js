(function () {  
    if (window.kpRating) return;  
    window.kpRating = true;  
  
    var API_KEY = '14342b35-714b-449d-bf10-30d0d9ac22e6';  
    var TTL = 15 * 24 * 60 * 60 * 1000; // 15 дней  
    var net = new Lampa.Reguest();  
    var cache = Lampa.Storage.cache('kp_rating', 500, {});  
  
    document.head.insertAdjacentHTML('beforeend',  
        '<style>.card__vote{display:flex!important;align-items:center!important}' +  
        '.kp-ico{width:.85em;height:1.1em;margin-left:.2em;flex-shrink:0;' +  
        'background:contain no-repeat center url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath fill=\'white\' d=\'M12.049 0C5.45 0 .104 5.373.104 12S5.45 24 12.049 24c3.928 0 7.414-1.904 9.592-4.844l-9.803-5.174l6.256 6.418h-3.559l-4.373-6.086V20.4h-2.89V3.6h2.89v6.095L14.535 3.6h3.559l-6.422 6.627l9.98-5.368C19.476 1.911 15.984 0 12.05 0zm10.924 7.133l-9.994 4.027l10.917-.713a12 12 0 0 0-.923-3.314m-10.065 5.68l10.065 4.054c.458-1.036.774-2.149.923-3.314z\'/%3E%3C/svg%3E")}</style>');  
  
    function save(tmdbId, kid, kp) {  
        if (kp <= 0) return; // кэшируем только успех  
        cache[tmdbId] = { kid: kid, kp: kp, t: Date.now() };  
        Lampa.Storage.set('kp_rating', cache);  
    }  
  
    // Шаг 2: рейтинг по KP ID  
    function rating(kid, tmdbId, cb) {  
        net.silent('https://rating.kinopoisk.ru/' + kid + '.xml', function (xml) {  
            var kp = 0;  
            try { kp = parseFloat($($.parseXML(xml)).find('kp_rating').text()) || 0; } catch (e) {}  
            save(tmdbId, kid, kp);  
            cb(kp);  
        }, function () { cb(0); }, false, { dataType: 'text' });  
    }  
  
    // Шаг 1: найти KP ID, затем рейтинг  
    function fetch(movie, cb) {  
    var c = cache[movie.id];  
    if (c && Date.now() - c.t < TTL) {  
        if (c.kp > 0) return cb(c.kp);  
        if (c.kid) return rating(c.kid, movie.id, cb);  
    }  
    var q = (movie.title || movie.name || '').replace(/[^\wа-яё\s]/gi, ' ').replace(/\s+/g, ' ').trim();  
    var year = parseInt((movie.release_date || movie.first_air_date || '').slice(0, 4));  
    net.silent('https://www.kinopoisk.ru/index.php?kp_query=' + encodeURIComponent(q),  
        function (html) {  
            var kid = 0;  
            // ищем ссылки /film/ID/ или /series/ID/, предпочитая совпадение по году  
            var re = /\/(?:film|series)\/(\d+)\/[^"]*[\s\S]{0,500}?(19|20)\d{2}/g, m, best = 0;  
            while ((m = re.exec(html))) {  
                var y = parseInt(m[0].match(/(19|20)\d{2}/)[0]);  
                if (!kid) kid = parseInt(m[1]);  
                if (year && Math.abs(y - year) <= 1) { best = parseInt(m[1]); break; }  
            }  
            kid = best || kid;  
            if (kid) rating(kid, movie.id, cb);  
            else cb(0);  
        },  
        function () { cb(0); }, false, { dataType: 'text' });  
    }  
  
    // Карточка в списке: заменяем TMDB на KP  
    function paint(el, kp) {  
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
  
    function observe(el) {  
        var d = el.card_data;  
        if (!d || !d.id || el.dataset.kp == d.id) return;  
        el.dataset.kp = d.id;  
        fetch(d, function (kp) { paint(el, kp); });  
    }  
  
    new MutationObserver(function (ms) {  
        ms.forEach(function (m) {  
            m.addedNodes.forEach(function (n) {  
                if (n.nodeType !== 1) return;  
                if (n.classList.contains('card')) observe(n);  
                n.querySelectorAll && n.querySelectorAll('.card').forEach(observe);  
            });  
        });  
    }).observe(document.body, { childList: true, subtree: true });  
  
    document.querySelectorAll('.card').forEach(observe);  
  
    // Полная карточка: заполняем .rate--kp  
    Lampa.Listener.follow('full', function (e) {  
        if (e.type !== 'complite' || !e.data || !e.data.movie) return;  
        var render = e.object.activity.render();  
        fetch(e.data.movie, function (kp) {  
            if (kp > 0) $('.rate--kp', render).removeClass('hide').find('> div').eq(0).text(kp.toFixed(1));  
        });  
    });  
})();

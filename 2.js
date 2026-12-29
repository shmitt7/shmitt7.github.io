(function () {
    if (window.lampaPlugins) return;
    window.lampaPlugins = true;
    window.plugin_shots_ready = true;
    window.plugin_client_dnla = true;
    window.plugin_snow_ready = true;
    window.plugin_halloween_ready = true;
    Object.assign(window.lampa_settings || (window.lampa_settings = {}), { torrents_use: true, feed: false, services: false, lang_use: false, white_use: false, read_only: false, demo: false });
    Object.assign(window.lampa_settings.disable_features || (window.lampa_settings.disable_features = {}), { dmca: true, lgbt: true, ai: true, subscribe: true, blacklist: true, persons: true, ads: true, remote_configuration: true, friends: true, kinopoisk: true });
    Lampa.Utils.putScript(['https://cub.red/plugin/sport'], function () {}, function () {}, function () {}, false);
    var P = [
        { url: 'https://nb557.github.io/plugins/online_mod.js', name: 'Online Mod', descr: 'Плагин для онлайн-просмотра фильмов и сериалов | github/nb557' },
        { url: 'http://z01.online/online.js?v=2', name: 'Z01 Online', descr: 'Плагин для онлайн-просмотра фильмов и сериалов | t/lampabyskaz' },
        { url: 'https://levende.github.io/lampa-plugins/anti-dmca.js', name: 'Разблокировка DMCA', descr: 'Автоматически обходит блокировку DMCA-контента | github/levende' },
        { url: 'https://shmitt7.github.io/card.js', name: 'Карточка фильма', descr: 'Меняет визуальный вид полной карточки на TV и телефоне' },
        { url: 'https://shmitt7.github.io/interface.js', name: 'Новый интерфейс', descr: 'Меняет вид карточек в списках и делает меню плавающим' },
        { url: 'https://shmitt7.github.io/parser.js', name: 'Дополнительные кнопки Торрента', descr: 'Управление общедоступными парсерами. Доступ: Карточка → Торренты → кнопка µTorrent в шапке | Долгий тап на карточку → Парсер' },
        { url: 'https://shmitt7.github.io/quality.js', name: 'Отметка качества', descr: 'Отображение доступного качества видео 4K, HD, TS' },
        { url: 'https://shmitt7.github.io/rating.js', name: 'Рейтинг КиноПоиск с логотипом', descr: 'Отображение рейтинга КиноПоиск с логотипом на карточке | Рейтинг без логотипа - TMDB' },
        { url: 'https://shmitt7.github.io/russkoe.js', name: 'Русский контент', descr: 'Добавляет категорию Русское: новинки, популярное, фильмы, сериалы, мультфильмы, реалити...' },
        { url: 'https://shmitt7.github.io/torrserver.js', name: 'TorrServer Free', descr: 'Просмотр торрентов через общедоступные сервера. Работает при включённом встроенном клиенте и дополнительной ссылки. Сервер автоматически переподключается при входе в торренты и в шапке появляется кнопка' }
    ];
    var KP = 'shmitt7_';
    var CN = 'shmitt7_plugins';
    var NET = new Lampa.Reguest();
    var CYR = /[\u0400-\u04FF]/;
    var LAT = /[A-Za-z\u00C0-\u024F]/;
    var DIG = /[0-9]/;
    var SKIP = /search\/|person\/|collection\/|\/credits|\/videos/;
    var LNGS = ['en', 'ru'];
    var PIPED = 'https://api.piped.private.coffee';
    function pk(p) { return KP + encodeURIComponent(p.url).slice(0, 60); }
    function en(k) { var v = Lampa.Storage.get(k, 'true'); return v === true || v === 'true'; }
    function lp(p) { Lampa.Utils.putScriptAsync([p.url], false, function () {}, function () {}, false); }
    function le() { P.forEach(function (p) { if (en(pk(p))) lp(p); }); }
    function ki(i) {
        if (i.media_type && i.media_type !== 'movie' && i.media_type !== 'tv') return true;
        if (i.gender !== undefined) return true;
        var t = i.title || i.name || '';
        if (CYR.test(t)) return true;
        if (LAT.test(t)) return LNGS.indexOf(i.original_language) !== -1;
        if (DIG.test(t)) return true;
        return false;
    }
    function hi() {
        $('.menu .menu__item[data-action="catalog"],.menu .menu__item[data-action="relise"],.menu .menu__item[data-action="timetable"],.menu .menu__item[data-action="about"],.menu .menu__item[data-action="mytorrents"]').remove();
        var m = $('.menu');
        var e = m.find('[data-action="edit"]').detach();
        if (e.length) m.find('.nosort').first().find('.menu__list').append(e);
        var l = m.find('.nosort').last();
        l.prev('.menu__split').remove();
        l.remove();
    }
    function lcl(pg, cb) {
        var em = Lampa.Storage.get('account', '{}').email || '';
        var u = Lampa.Utils.protocol() + 'tmdb.' + Lampa.Manifest.cub_domain + '/?sort=now_playing';
        if (pg && pg > 1) u += '&page=' + pg;
        u = Lampa.Utils.addUrlComponent(u, 'email=' + encodeURIComponent(em));
        NET.silent(u, function (j) {
            var d = Lampa.Utils.addSource(j || {}, 'cub');
            cb({ results: d.results || [], page: pg || 1, total_pages: j && j.total_pages ? j.total_pages : pg || 1 });
        }, function () { cb(null); }, false, { cache: { life: 180 } });
    }
    function cc(ldr) {
        return function (obj) {
            var c = Lampa.Maker.make('Category', obj);
            c.use({
                onCreate: function () { ldr(obj.url, obj.page || 1, this.build.bind(this), this.empty.bind(this)); },
                onNext: function (r, j) { ldr(obj.url, obj.page || 1, r, j); },
                onInstance: function (card, data) {
                    card.use({
                        onEnter: function () { Lampa.Router.call('full', data); },
                        onFocus: function () { Lampa.Background.change(Lampa.Utils.cardImgBackground(data)); }
                    });
                }
            });
            return c;
        };
    }
    function rcr(idx) {
        var nm = 'cub_now_watching', ti = 'Сейчас смотрят CUB';
        Lampa.ContentRows.add({
            name: nm, title: ti, index: idx, screen: ['main'],
            call: function () {
                if (Lampa.Storage.field('source') === 'cub') return;
                return function (done) {
                    lcl(1, function (d) {
                        if (!d || !d.results.length) { done(); return; }
                        done({ title: ti, results: d.results, total_pages: 2, params: { emit: { onlyMore: function () { Lampa.Activity.push({ url: nm, title: ti, component: 'cub_now_watching_category', page: 1 }); } } } });
                    });
                };
            }
        });
    }
    function pp(j) {
        var it = (j && j.items) || [];
        return it.filter(function (i) { return i.type === 'stream' && i.url && i.url.indexOf('v=') !== -1; }).slice(0, 5).map(function (i) {
            return { videoId: i.url.split('v=')[1].split('&')[0], title: i.title, author: i.uploaderName, publishedText: i.uploadedDate };
        });
    }
    function sy(q, ok, err) {
        var u = PIPED + '/search?q=' + encodeURIComponent(q) + '&filter=videos';
        Lampa.Network.silent(u, function (j) {
            var it;
            try { it = pp(j); } catch (e) { it = []; }
            if (it.length) ok(it); else err();
        }, function () { err(); }, false, { timeout: 10000, cache: { life: 180 } });
    }
    function bq(m) {
        var t = m.title || m.name || m.original_title || m.original_name || '';
        var d = m.release_date || m.first_air_date || '';
        return (t + ' ' + (d ? d.split('-')[0] : '') + ' трейлер на русском').trim();
    }
    function sits(vs) {
        return vs.map(function (v) {
            return {
                title: Lampa.Utils.shortText(v.title || '', 50),
                subtitle: (v.author || '') + (v.publishedText ? ' - ' + v.publishedText : ''),
                id: v.videoId,
                url: 'https://www.youtube.com/watch?v=' + v.videoId,
                youtube: true,
                icon: '<img class="size-youtube" src="https://img.youtube.com/vi/' + v.videoId + '/default.jpg" />',
                template: 'selectbox_icon',
                thumbnail: 'https://img.youtube.com/vi/' + v.videoId + '/default.jpg'
            };
        });
    }
    function bng(vs) {
        var it = [];
        if (!vs || !vs.results || !vs.results.length) return { myLang: [], enLang: [] };
        vs.results.forEach(function (el) {
            var dt = Lampa.Utils.parseTime(el.published_at).full;
            it.push({
                title: Lampa.Utils.shortText(el.name, 50),
                subtitle: (el.official ? Lampa.Lang.translate('full_trailer_official') : Lampa.Lang.translate('full_trailer_no_official')) + ' - ' + dt,
                id: el.key,
                player: el.player,
                code: el.iso_639_1,
                time: new Date(el.published_at).getTime(),
                url: el.url || 'https://www.youtube.com/watch?v=' + el.key,
                youtube: typeof el.youtube !== 'undefined' ? el.youtube : true,
                icon: '<img class="size-youtube" src="' + (el.icon || 'https://img.youtube.com/vi/' + el.key + '/default.jpg') + '" />',
                template: 'selectbox_icon',
                thumbnail: el.icon || 'https://img.youtube.com/vi/' + el.key + '/default.jpg'
            });
        });
        it.sort(function (a, b) { return a.time > b.time ? -1 : a.time < b.time ? 1 : 0; });
        var ml = it.filter(function (i) { return i.code === Lampa.Storage.field('tmdb_lang'); });
        var elg = it.filter(function (i) { return i.code === 'en' && ml.indexOf(i) === -1; });
        return { myLang: ml, enLang: elg };
    }
    function cg(ml, si, elg) {
        var r = [];
        if (ml.length) r = r.concat(ml);
        if (si.length) {
            if (r.length) r.push({ title: 'С сервера', separator: true });
            r = r.concat(si);
        }
        if (elg.length) {
            if (r.length) r.push({ title: Lampa.Lang.translate('more'), separator: true });
            r = r.concat(elg);
        }
        return r;
    }
    function opn(its) {
        Lampa.Select.show({
            title: 'YouTube - ' + Lampa.Lang.translate('full_trailers'),
            items: its,
            onSelect: function (s) {
                Lampa.Controller.toggle('content');
                if (Lampa.Platform.is('android') && Lampa.Storage.field('player_launch_trailers') === 'youtube' && s.youtube) {
                    Lampa.Android.openYoutube(s.id);
                } else {
                    var pl = its.filter(function (i) { return !i.separator; });
                    Lampa.Player.play(s);
                    Lampa.Player.playlist(pl);
                }
            },
            onBack: function () { Lampa.Controller.toggle('content'); }
        });
    }
    function otbe(q, ng, rnd) {
        var ml = ng.myLang, elg = ng.enLang;
        sy(q, function (vs) {
            if (!document.body.contains(rnd[0])) return;
            var c = cg(ml, sits(vs), elg);
            if (c.length) opn(c);
            else Lampa.Noty.show('Трейлеры не найдены');
        }, function () {
            if (!document.body.contains(rnd[0])) return;
            var c = cg(ml, [], elg);
            if (c.length) opn(c);
            else Lampa.Noty.show('Трейлеры не найдены');
        });
    }
    function rt() {
        Lampa.Listener.follow('full', function (e) {
            if (e.type !== 'complite') return;
            var m = e.data.movie;
            if (!m || m.adult) return;
            var r = e.link.activity.render();
            var q = bq(m);
            var hn = !!(e.data.videos && e.data.videos.results && e.data.videos.results.length) && !window.lampa_settings.disable_features.trailers;
            var ng = hn ? bng(e.data.videos) : { myLang: [], enLang: [] };
            var tr = r.find('.full-start-new__buttons');
            if (hn) {
                var nb = r.find('.view--trailer');
                nb.off('hover:enter');
                nb.on('hover:enter', function () { otbe(q, ng, r); });
            } else {
                var b = $('<div class="full-start__button selector view--trailer"><svg><use xlink:href="#sprite-trailer"></use></svg><span>' + Lampa.Lang.translate('full_trailers') + '</span></div>');
                b.on('hover:enter', function () { otbe(q, { myLang: [], enLang: [] }, r); });
                if (tr.length) {
                    var an = tr.find('.button--options');
                    if (an.length) an.before(b); else tr.append(b);
                } else {
                    r.find('.full-start__buttons').first().append(b);
                }
            }
        });
    }
    function rtw() {
        document.head.insertAdjacentHTML('beforeend', '<style>.head .open--broadcast,.head .open--profile,.head .notice--icon{display:none!important}.button--options{display:none!important}</style>');
        hi();
        Lampa.Listener.follow('menu', function (ev) { if (ev.type === 'end') hi(); });
        Lampa.Listener.follow('request_secuses', function (rq) {
            if (!rq.data || !rq.data.results || !rq.data.results.length) return;
            var u = String(rq.data.url || '') + ' ' + String(rq.params && rq.params.url || '');
            if (SKIP.test(u)) return;
            rq.data.results = rq.data.results.filter(ki);
        });
        Lampa.Component.add('cub_now_watching_category', cc(function (u, pg, ok, fail) { lcl(pg, function (d) { d ? ok(d) : fail(); }); }));
        rcr(1);
        rt();
    }
    function st() {
        Lampa.SettingsApi.addComponent({ component: CN, name: 'Плагины', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' });
        Lampa.SettingsApi.addParam({ component: CN, param: { name: 'shmitt7_reload', type: 'button' }, field: { name: 'Перезагрузить приложение', description: 'Перезагрузить приложение для применения изменений в плагинах' }, onChange: function () { window.location.reload(); } });
        P.forEach(function (p) {
            var k = pk(p);
            Lampa.SettingsApi.addParam({
                component: CN,
                param: { name: k, type: 'trigger', default: true },
                field: { name: p.name, description: p.descr },
                onChange: function () {
                    if (en(k)) lp(p); else Lampa.Noty.show('Изменения применятся после перезагрузки');
                }
            });
        });
    }
    function ilh() {
        if (window.Lampa && Lampa.Player && Lampa.Player.listener) {
            $.ajaxTransport('+json', function (o) {
                if (/\/api\/ad\/get\/banner(?:[?#]|$)/.test(o.url)) {
                    return {
                        send: function (h, c) { c(200, 'OK', { json: { ad: [] } }); },
                        abort: function () {}
                    };
                }
            });
            var l = Lampa.Player.listener;
            var os = l.send;
            var rs;
            l.send = function (t, ev) {
                if (rs && (t === 'create' || t === 'start' || t === 'external' || t === 'destroy')) { rs(); rs = null; }
                var r = os.apply(this, arguments);
                if (t === 'create' && ev && ev.data) {
                    var d = ev.data;
                    var hadIv = Object.prototype.hasOwnProperty.call(d, 'iptv');
                    var iv = d.iptv;
                    rs = function () { if (hadIv) d.iptv = iv; else delete d.iptv; };
                    d.iptv = true;
                    delete d.vast_url;
                    delete d.vast_msg;
                }
                return r;
            };
        } else {
            setTimeout(ilh, 500);
        }
    }
    le();
    if (window.appready) { rtw(); st(); ilh(); }
    else { Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') { rtw(); st(); ilh(); } }); }
})();

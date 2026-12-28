(function () {  
    if (window.lampaPlugins) return;  
    window.lampaPlugins = true;  
    window.plugin_shots_ready = true;  
    window.plugin_client_dnla = true;  
    window.plugin_snow_ready = true;  
    window.plugin_halloween_ready = true;  
    Object.assign(window.lampa_settings || (window.lampa_settings = {}), {  
        torrents_use: true,  
        feed: false,  
        services: false,  
        lang_use: false,  
        white_use: false,  
        read_only: false,  
        demo: false  
    });  
    Object.assign(window.lampa_settings.disable_features || (window.lampa_settings.disable_features = {}), {  
        dmca: true,  
        lgbt: true,  
        ai: true,  
        subscribe: true,  
        blacklist: true,  
        persons: true,  
        ads: true,  
        remote_configuration: true,  
        friends: true,  
        kinopoisk: true  
    });  
    Lampa.Utils.putScript(['https://cub.red/plugin/sport'], function () {}, function () {}, function () {}, false);  
    var plugins = [  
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
    var keyPrefix = 'shmitt7_';  
    var componentName = 'shmitt7_plugins';  
    var network = new Lampa.Reguest();  
    var KP_API_URL = 'https://kinopoiskapiunofficial.tech';  
    var KP_API_KEY = '14342b35-714b-449d-bf10-30d0d9ac22e6';  
    var KP_HEADER = { headers: { 'X-API-KEY': KP_API_KEY }, cache: { life: 180 }, timeout: 15000 };  
    var CARDS_PER_LINE = 10;  
    var RESOLVE_BATCH = 4;  
    var ROW_START_DELAY = 2000;  
    var CYRILLIC = /[\u0400-\u04FF]/;  
    var LATIN = /[A-Za-z\u00C0-\u024F]/;  
    var DIGIT = /[0-9]/;  
    var SKIP_URL = /search\/|person\/|collection\/|\/credits/;  
    var LANGS = ['en', 'ru'];  
    var kpTmdbCache = Lampa.Storage.cache('shmitt7_kp_tmdb_map', 500, {});  
  
    function pluginKey(plugin) {  
        return keyPrefix + encodeURIComponent(plugin.url).slice(0, 60);  
    }  
  
    function isEnabled(key) {  
        var value = Lampa.Storage.get(key, 'true');  
        return value === true || value === 'true';  
    }  
  
    function loadPlugin(plugin) {  
        Lampa.Utils.putScriptAsync([plugin.url], false, function () {}, function () {}, false);  
    }  
  
    function loadEnabled() {  
        plugins.forEach(function (plugin) {  
            if (isEnabled(pluginKey(plugin))) loadPlugin(plugin);  
        });  
    }  
  
    function keepItem(item) {  
        if (item.media_type && item.media_type !== 'movie' && item.media_type !== 'tv') return true;  
        if (item.gender !== undefined) return true;  
        var title = item.title || item.name || '';  
        var lang = item.original_language;  
        if (CYRILLIC.test(title)) return true;  
        if (LATIN.test(title)) return LANGS.indexOf(lang) !== -1;  
        if (DIGIT.test(title)) return true;  
        return false;  
    }  
  
    function hideItems() {  
        $('.menu .menu__item[data-action="catalog"],.menu .menu__item[data-action="relise"],.menu .menu__item[data-action="timetable"],.menu .menu__item[data-action="about"],.menu .menu__item[data-action="mytorrents"]').remove();  
        var menu = $('.menu');  
        var editItem = menu.find('[data-action="edit"]').detach();  
        if (editItem.length) menu.find('.nosort').first().find('.menu__list').append(editItem);  
        var lastNosort = menu.find('.nosort').last();  
        lastNosort.prev('.menu__split').remove();  
        lastNosort.remove();  
    }  
  
    function loadKpCollection(type, page, oncomplite, onerror) {  
        network.silent(KP_API_URL + '/api/v2.2/films/collections?type=' + type + '&page=' + (page || 1), function (json) {  
            var items = json && json.items ? json.items : [];  
            oncomplite({ items: items, page: page || 1, total_pages: json && json.totalPages ? json.totalPages : 1 });  
        }, onerror, false, KP_HEADER);  
    }  
  
    function mapKpCard(item) {  
        var method = (!item.type || item.type === 'FILM') ? 'movie' : 'tv';  
        var kpId = item.kinopoiskId || item.filmId;  
        var card = {  
            source: 'kp',  
            id: 'kp_' + kpId,  
            kinopoisk_id: kpId,  
            method: method,  
            title: item.nameRu || item.nameOriginal || item.nameEn || '',  
            original_title: item.nameOriginal || item.nameEn || '',  
            overview: item.description || '',  
            img: item.posterUrlPreview || item.posterUrl || '',  
            poster: item.posterUrlPreview || item.posterUrl || '',  
            vote_average: parseFloat(item.ratingKinopoisk || item.ratingImdb) || 0,  
            kp_year: item.year || 0,  
            kp_query_original: item.nameOriginal || '',  
            kp_query_fallback: item.nameRu || item.nameEn || ''  
        };  
        if (method === 'tv') {  
            card.name = card.title;  
            card.original_name = card.original_title;  
            card.first_air_date = item.year ? item.year + '-01-01' : '';  
        } else {  
            card.release_date = item.year ? item.year + '-01-01' : '';  
        }  
        return card;  
    }  
  
    function pickBest(results, year) {  
        if (!results || !results.length) return null;  
        if (year) {  
            for (var i = 0; i < results.length; i++) {  
                var y = parseInt(((results[i].release_date || results[i].first_air_date || '') + '').slice(0, 4));  
                if (y && Math.abs(y - year) <= 1) return results[i];  
            }  
        }  
        return results[0];  
    }  
  
    function tmdbSearch(method, query, cb) {  
        if (!query) { cb([]); return; }  
        var url = Lampa.TMDB.api('search/' + method + '?query=' + encodeURIComponent(query) + '&api_key=' + Lampa.TMDB.key() + '&language=' + Lampa.Storage.field('tmdb_lang'));  
        network.silent(url, function (json) { cb(json && json.results ? json.results : []); }, function () { cb([]); }, false, { cache: { life: 1440 }, timeout: 8000 });  
    }  
  
    function saveResolved(card, tmdbCard) {  
        tmdbCard.method = card.method;  
        Lampa.Utils.addSource(tmdbCard, 'tmdb');  
        if (Object.keys(kpTmdbCache).length > 500) kpTmdbCache = {};  
        kpTmdbCache[card.kinopoisk_id] = tmdbCard;  
        Lampa.Storage.set('shmitt7_kp_tmdb_map', kpTmdbCache);  
        return tmdbCard;  
    }  
  
    function resolveCard(card, cb) {  
        var cached = kpTmdbCache[card.kinopoisk_id];  
        if (cached) { cb(cached); return; }  
        tmdbSearch(card.method, card.kp_query_original, function (results) {  
            var best = pickBest(results, card.kp_year);  
            if (best) { cb(saveResolved(card, best)); return; }  
            if (card.kp_query_fallback === card.kp_query_original) { cb(null); return; }  
            tmdbSearch(card.method, card.kp_query_fallback, function (results2) {  
                var best2 = pickBest(results2, card.kp_year);  
                cb(best2 ? saveResolved(card, best2) : null);  
            });  
        });  
    }  
  
    function resolveCardsBatched(cards, batchSize, cb) {  
        var resolved = [];  
        var index = 0;  
        function nextBatch() {  
            if (index >= cards.length) { cb(resolved); return; }  
            var batch = cards.slice(index, index + batchSize);  
            index += batch.length;  
            var status = new Lampa.Status(batch.length);  
            status.onComplite = function () {  
                nextBatch();  
            };  
            batch.forEach(function (card) {  
                resolveCard(card, function (tmdbCard) {  
                    if (tmdbCard) resolved.push(tmdbCard);  
                    status.append(card.id, true);  
                });  
            });  
        }  
        nextBatch();  
    }  
  
    function loadKpLine(type, page, cb) {  
        loadKpCollection(type, page, function (data) {  
            var cards = data.items.slice(0, CARDS_PER_LINE).map(mapKpCard);  
            if (!cards.length) { cb({ results: [], page: data.page, total_pages: data.total_pages }); return; }  
            resolveCardsBatched(cards, RESOLVE_BATCH, function (resolved) {  
                cb({ results: resolved, page: data.page, total_pages: data.total_pages });  
            });  
        }, function () { cb(null); });  
    }  
  
    function loadCubLine(page, cb) {  
        var email = Lampa.Storage.get('account', '{}').email || '';  
        var url = Lampa.Utils.protocol() + 'tmdb.' + Lampa.Manifest.cub_domain + '/?sort=now_playing';  
        if (page && page > 1) url += '&page=' + page;  
        url = Lampa.Utils.addUrlComponent(url, 'email=' + encodeURIComponent(email));  
        network.silent(url, function (json) {  
            var data = Lampa.Utils.addSource(json || {}, 'cub');  
            cb({ results: data.results || [], page: page || 1, total_pages: json && json.total_pages ? json.total_pages : page || 1 });  
        }, function () { cb(null); }, false, { cache: { life: 180 } });  
    }  
  
    function categoryComponent(loader) {  
        return function (object) {  
            var comp = Lampa.Maker.make('Category', object);  
            comp.use({  
                onCreate: function () { loader(object.url, object.page || 1, this.build.bind(this), this.empty.bind(this)); },  
                onNext: function (resolve, reject) { loader(object.url, object.page || 1, resolve, reject); },  
                onInstance: function (card, data) {  
                    card.use({  
                        onEnter: function () { Lampa.Router.call('full', data); },  
                        onFocus: function () { Lampa.Background.change(Lampa.Utils.cardImgBackground(data)); }  
                    });  
                }  
            });  
            return comp;  
        };  
    }  
  
    function kpLoader(url, page, ok, fail) {  
        loadKpLine(url, page, function (data) { data ? ok(data) : fail(); });  
    }  
  
    function cubLoader(url, page, ok, fail) {  
        loadCubLine(page, function (data) { data ? ok(data) : fail(); });  
    }  
  
    function registerKpRow(name, type, title, index) {  
        Lampa.ContentRows.add({  
            name: name,  
            title: title,  
            index: index,  
            screen: ['main'],  
            call: function () {  
                return function (done) {  
                    setTimeout(function () {  
                        loadKpLine(type, 1, function (data) {  
                            if (!data || !data.results.length) { done(); return; }  
                            done({  
                                title: title,  
                                results: data.results,  
                                total_pages: 2,  
                                params: {  
                                    emit: {  
                                        onlyMore: function () {  
                                            Lampa.Activity.push({ url: type, title: title, component: 'kinopoisk_category', page: 1 });  
                                        }  
                                    }  
                                }  
                            });  
                        });  
                    }, ROW_START_DELAY);  
                };  
            }  
        });  
    }  
  
    function registerCubRow(index) {  
        var name = 'cub_now_watching';  
        var title = 'Сейчас смотрят CUB';  
        Lampa.ContentRows.add({  
            name: name,  
            title: title,  
            index: index,  
            screen: ['main'],  
            call: function () {  
                if (Lampa.Storage.field('source') === 'cub') return;  
                return function (done) {  
                    loadCubLine(1, function (data) {  
                        if (!data || !data.results.length) { done(); return; }  
                        done({  
                            title: title,  
                            results: data.results,  
                            total_pages: 2,  
                            params: {  
                                emit: {  
                                    onlyMore: function () {  
                                        Lampa.Activity.push({ url: name, title: title, component: 'cub_now_watching_category', page: 1 });  
                                    }  
                                }  
                            }  
                        });  
                    });  
                };  
            }  
        });  
    }  
  
    function runTweaks() {  
        document.head.insertAdjacentHTML('beforeend', '<style>.head .open--broadcast,.head .open--profile,.head .notice--icon{display:none!important}.button--options{display:none!important}</style>');  
        hideItems();  
        Lampa.Listener.follow('menu', function (event) {  
            if (event.type === 'end') hideItems();  
        });  
        Lampa.Listener.follow('request_secuses', function (request) {  
            if (!request.data || !request.data.results || !request.data.results.length) return;  
            var url = String(request.data.url || '') + ' ' + String(request.params && request.params.url || '');  
            if (SKIP_URL.test(url)) return;  
            request.data.results = request.data.results.filter(keepItem);  
        });  
        Lampa.Component.add('kinopoisk_category', categoryComponent(kpLoader));  
        Lampa.Component.add('cub_now_watching_category', categoryComponent(cubLoader));  
        registerCubRow(1);  
        registerKpRow('kp_top_popular', 'TOP_POPULAR_ALL', 'Сейчас смотрят Кинопоиск', 2);  
        registerKpRow('kp_top_250_movies', 'TOP_250_MOVIES', 'Топ 250 фильмов Кинопоиск', 3);  
        registerKpRow('kp_top_250_tv', 'TOP_250_TV_SHOWS', 'Топ 250 сериалов Кинопоиск', 4);  
    }  
  
    function start() {  
        Lampa.SettingsApi.addComponent({  
            component: componentName,  
            name: 'Плагины',  
            icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'  
        });  
        Lampa.SettingsApi.addParam({  
            component: componentName,  
            param: { name: 'shmitt7_reload', type: 'button' },  
            field: { name: 'Перезагрузить приложение', description: 'Перезагрузить приложение для применения изменений в плагинах' },  
            onChange: function () {  
                window.location.reload();  
            }  
        });  
        plugins.forEach(function (plugin) {  
            var key = pluginKey(plugin);  
            Lampa.SettingsApi.addParam({  
                component: componentName,  
                param: { name: key, type: 'trigger', default: true },  
                field: { name: plugin.name, description: plugin.descr },  
                onChange: function () {  
                    if (isEnabled(key)) {  
                        loadPlugin(plugin);  
                    } else {  
                        Lampa.Noty.show('Изменения применятся после перезагрузки');  
                    }  
                }  
            });  
        });  
    }  
  
    loadEnabled();  
    if (window.appready) {  
        runTweaks();  
        start();  
    } else {  
        Lampa.Listener.follow('app', function (event) {  
            if (event.type === 'ready') {  
                runTweaks();  
                start();  
            }  
        });  
    }  
})();

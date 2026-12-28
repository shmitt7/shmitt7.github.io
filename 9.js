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
        { url: 'https://shmitt7.github.io/parser.js', name: 'Дополнительные кнопки Торрента', descr: 'Управление общедоступными парсерами. Доступ: Карточка -> Торренты -> кнопка uTorrent в шапке | Долгий тап на карточку -> Парсер' },  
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
    var KP_HEADER = { headers: { 'X-API-KEY': KP_API_KEY }, cache: { life: 1440 }, timeout: 15000 };  
    var CYRILLIC = /[\u0400-\u04FF]/;  
    var LATIN = /[A-Za-z\u00C0-\u024F]/;  
    var DIGIT = /[0-9]/;  
    var SKIP_URL = /search\/|person\/|collection\/|\/credits/;  
    var LANGS = ['en', 'ru'];  
    var kpTmdbCache = Lampa.Storage.cache('kp_tmdb_map', 500, {});  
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
    function loadCubLine(page, cb) {  
        var email = Lampa.Storage.get('cub_email', '');  
        network.silent('https://api.cub.red/api/v1/catalog/list?sort=now_playing&page=' + page + (email ? '&email=' + encodeURIComponent(email) : ''), function (json) {  
            cb(json);  
        }, function () { cb(null); }, false, { cache: { life: 180 } });  
    }  
    function categoryComponent(loader) {  
        return function (object) {  
            var comp = Lampa.Maker.make('Category', object);  
            comp.use({  
                onCreate: function () { loader(object.url, object.page || 1, this.build.bind(this), this.empty.bind(this)); },  
                onNext: function (resolve, reject) { object.page = (object.page || 1) + 1; loader(object.url, object.page, resolve, reject); },  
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
    function cubLoader(url, page, ok, fail) {  
        loadCubLine(page, function (data) { data && data.results && data.results.length ? ok(data) : fail(); });  
    }  
    function cubLine(done) {  
        if (Lampa.Storage.field('source') === 'cub') { done(); return; }  
        loadCubLine(1, function (data) {  
            if (!data || !data.results.length) { done(); return; }  
            done({ title: 'Сейчас смотрят CUB', url: 'cub_now_watching', results: data.results, total_pages: 2, params: { emit: { onlyMore: function () {  
                Lampa.Activity.push({ url: 'cub_now_watching', title: 'Сейчас смотрят CUB', component: 'cub_now_watching_category', page: 1 });  
            } } } });  
        });  
    }  
    function kpGet(type, page, cb, fail) {  
        network.silent(KP_API_URL + '/api/v2.2/films/collections?type=' + type + '&page=' + page, function (json) {  
            cb(json);  
        }, function () { if (fail) fail(); }, false, KP_HEADER);  
    }  
    function kpRawItem(item) {  
        var isSeries = item.type === 'TV_SERIES' || item.type === 'MINI_SERIES';  
        return {  
            kp_id: item.kinopoiskId || item.filmId,  
            year: item.year,  
            isSeries: isSeries,  
            titleOriginal: item.nameOriginal || item.nameEn || '',  
            titleLocal: item.nameRu || item.nameEn || item.nameOriginal || ''  
        };  
    }  
    function resolveOne(raw, cb) {  
        if (!raw.kp_id) { cb(null); return; }  
        var cached = kpTmdbCache[raw.kp_id];  
        if (cached !== undefined) { cb(cached || null); return; }  
        var method = raw.isSeries ? 'tv' : 'movie';  
        function search(query, after) {  
            if (!query) { after(null); return; }  
            var url = 'https://api.themoviedb.org/3/search/' + method + '?api_key=' + Lampa.TMDB.key() + '&language=' + Lampa.Storage.field('language') + '&query=' + encodeURIComponent(query) + (raw.year ? '&year=' + raw.year : '');  
            network.silent(url, function (json) {  
                var found = json && json.results && json.results[0] ? json.results[0] : null;  
                after(found);  
            }, function () { after(null); }, false, { timeout: 6000, cache: { life: 1440 } });  
        }  
        search(raw.titleOriginal, function (found) {  
            if (found) { finish(found); return; }  
            if (raw.titleLocal && raw.titleLocal !== raw.titleOriginal) {  
                search(raw.titleLocal, finish);  
            } else {  
                finish(null);  
            }  
        });  
        function finish(found) {  
            if (found) {  
                found.source = 'tmdb';  
                if (raw.isSeries && !found.original_name) found.original_name = found.name;  
            }  
            kpTmdbCache[raw.kp_id] = found;  
            cb(found);  
        }  
    }  
    function resolveList(items, done) {  
        var raws = items.map(kpRawItem);  
        var results = [];  
        var index = 0;  
        var active = 0;  
        var limit = 3;  
        if (!raws.length) { done(results); return; }  
        function next() {  
            if (index >= raws.length && active === 0) { done(results); return; }  
            while (active < limit && index < raws.length) {  
                var raw = raws[index++];  
                active++;  
                resolveOne(raw, function (found) {  
                    active--;  
                    if (found) results.push(found);  
                    next();  
                });  
            }  
        }  
        next();  
    }  
    function kpLoaderFor(type) {  
        return function (url, page, ok, fail) {  
            kpGet(type, page, function (json) {  
                var items = json && (json.items || json.films) || [];  
                if (!items.length) { fail(); return; }  
                resolveList(items, function (results) {  
                    if (!results.length) { fail(); return; }  
                    ok({ results: results, page: page, total_pages: json.totalPages || json.pagesCount || page });  
                });  
            }, fail);  
        };  
    }  
    function kpLine(type, title, done) {  
        kpLoaderFor(type)(type, 1, function (data) {  
            done({ title: title, url: 'kp_' + type, results: data.results, total_pages: 2, params: { emit: { onlyMore: function () {  
                Lampa.Activity.push({ url: 'kp_' + type, title: title, component: 'kp_' + type + '_category', page: 1 });  
            } } } });  
        }, function () { done(null); });  
    }  
    function registerKpComponents() {  
        Lampa.Component.add('kp_TOP_POPULAR_ALL_category', categoryComponent(kpLoaderFor('TOP_POPULAR_ALL')));  
        Lampa.Component.add('kp_TOP_250_MOVIES_category', categoryComponent(kpLoaderFor('TOP_250_MOVIES')));  
        Lampa.Component.add('kp_TOP_250_TV_SHOWS_category', categoryComponent(kpLoaderFor('TOP_250_TV_SHOWS')));  
    }  
    function patchMain() {  
        var original_main = Lampa.Api.main;  
        Lampa.Api.main = function (params, oncomplite, onerror) {  
            return original_main(params, function (results) {  
                results = results || [];  
                var lines = [];  
                var status = new Lampa.Status(4);  
                status.onComplite = function () {  
                    var insertAt = results.length;  
                    for (var i = 0; i < results.length; i++) {  
                        if (results[i] && results[i].title === Lampa.Lang.translate('title_popular_movie')) { insertAt = i; break; }  
                    }  
                    var extra = lines.filter(Boolean);  
                    results.splice.apply(results, [insertAt, 0].concat(extra));  
                    oncomplite(results);  
                };  
                cubLine(function (line) { lines[0] = line; status.append('cub', true); });  
                kpLine('TOP_POPULAR_ALL', 'Сейчас смотрят Кинопоиск', function (line) { lines[1] = line; status.append('kp1', true); });  
                kpLine('TOP_250_MOVIES', 'Топ 250 фильмов Кинопоиск', function (line) { lines[2] = line; status.append('kp2', true); });  
                kpLine('TOP_250_TV_SHOWS', 'Топ 250 сериалов Кинопоиск', function (line) { lines[3] = line; status.append('kp3', true); });  
            }, onerror);  
        };  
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
        Lampa.Component.add('cub_now_watching_category', categoryComponent(cubLoader));  
        registerKpComponents();  
        patchMain();  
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
            onChange: function () { window.location.reload(); }  
        });  
        plugins.forEach(function (plugin) {  
            var key = pluginKey(plugin);  
            Lampa.SettingsApi.addParam({  
                component: componentName,  
                param: { name: key, type: 'trigger', default: true },  
                field: { name: plugin.name, description: plugin.descr },  
                onChange: function () {  
                    if (isEnabled(key)) loadPlugin(plugin);  
                    else Lampa.Noty.show('Изменения применятся после перезагрузки');  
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

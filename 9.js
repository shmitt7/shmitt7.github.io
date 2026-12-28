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
    var kpNetwork = new Lampa.Reguest();  
    var CYRILLIC = /[\u0400-\u04FF]/;  
    var LATIN = /[A-Za-z\u00C0-\u024F]/;  
    var DIGIT = /[0-9]/;  
    var SKIP_URL = /search\/|person\/|collection\/|\/credits/;  
    var LANGS = ['en', 'ru'];  
    var KP_API_KEY = '14342b35-714b-449d-bf10-30d0d9ac22e6';  
    var KP_BASE = 'https://kinopoiskapiunofficial.tech/api/v2.2/films';  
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
        var account = Lampa.Storage.get('account', '{}');  
        var email = account.email || '';  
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
    function cubLoader(url, page, ok, fail) {  
        loadCubLine(page, function (data) { if (data) ok(data); else fail(); });  
    }  
    function cubLine(done) {  
        if (Lampa.Storage.field('source') === 'cub') { done(); return; }  
        loadCubLine(1, function (data) {  
            if (!data || !data.results.length) { done(); return; }  
            done({  
                title: 'Сейчас смотрят CUB',  
                url: 'cub_now_watching',  
                results: data.results,  
                total_pages: 2,  
                params: {  
                    emit: {  
                        onlyMore: function () {  
                            Lampa.Activity.push({ url: 'cub_now_watching', title: 'Сейчас смотрят CUB', component: 'cub_now_watching_category', page: 1 });  
                        }  
                    }  
                }  
            });  
        });  
    }  
    function kpGet(path, cb, fail) {  
        kpNetwork.silent(KP_BASE + path, function (json) { cb(json); }, function () { if (fail) fail(); }, false, { headers: { 'X-API-KEY': KP_API_KEY }, cache: { life: 180 }, timeout: 8000 });  
    }  
    function kpToCard(item) {  
        var isSeries = item.type === 'TV_SERIES' || item.type === 'MINI_SERIES';  
        return {  
            title: item.nameRu || item.nameOriginal || item.nameEn || '',  
            original_name: isSeries ? (item.nameOriginal || item.nameEn || '') : undefined,  
            poster: item.posterUrl || item.posterUrlPreview || '',  
            img: item.posterUrl || item.posterUrlPreview || '',  
            background_image: item.coverUrl || item.posterUrl || '',  
            release_year: item.year ? item.year.toString() : '',  
            vote_average: item.rating ? parseFloat(item.rating) : (item.ratingKinopoisk || 0),  
            kp_id: item.kinopoiskId || item.filmId,  
            kp_card: true  
        };  
    }  
    function kpOpenFull(card) {  
        if (!card.kp_id) return;  
        var active = Lampa.Activity.active();  
        if (!active) return;  
        var token = active.activity;  
        kpNetwork.silent('https://api.themoviedb.org/3/find/' + card.kp_id + '?external_source=kinopoisk_id&api_key=' + Lampa.TMDB.key() + '&language=' + Lampa.Storage.field('language'), function (json) {  
            if (Lampa.Activity.active() && Lampa.Activity.active().activity !== token) return;  
            var found = (json.movie_results && json.movie_results[0]) || (json.tv_results && json.tv_results[0]);  
            if (found) {  
                found.source = 'tmdb';  
                Lampa.Router.call('full', found);  
            } else {  
                Lampa.Noty.show('Не удалось найти карточку на TMDB');  
            }  
        }, function () {  
            Lampa.Noty.show('Ошибка запроса к TMDB');  
        }, false, { timeout: 8000 });  
    }  
    function kpCategoryComponent(loader) {  
        return function (object) {  
            var comp = Lampa.Maker.make('Category', object);  
            comp.use({  
                onCreate: function () { loader(object.url, object.page || 1, this.build.bind(this), this.empty.bind(this)); },  
                onNext: function (resolve, reject) { loader(object.url, object.page || 1, resolve, reject); },  
                onInstance: function (card, data) {  
                    card.use({  
                        onEnter: function () { kpOpenFull(data); },  
                        onFocus: function () { Lampa.Background.change(Lampa.Utils.cardImgBackground(data)); }  
                    });  
                }  
            });  
            return comp;  
        };  
    }  
    function kpLoaderFor(kpType) {  
        return function (url, page, ok, fail) {  
            kpGet('/top?type=' + kpType + '&page=' + page, function (json) {  
                if (!json || !json.films || !json.films.length) { fail(); return; }  
                ok({ results: json.films.map(kpToCard), page: page, total_pages: json.pagesCount || page });  
            }, fail);  
        };  
    }  
    function kpPopularLoader(url, page, ok, fail) {  
        kpGet('/collections?type=TOP_POPULAR_ALL&page=' + page, function (json) {  
            if (!json || !json.items || !json.items.length) { fail(); return; }  
            ok({ results: json.items.map(kpToCard), page: page, total_pages: json.totalPages || page });  
        }, fail);  
    }  
    function kpLine(kind, title, loader, done) {  
        loader(kind, 1, function (data) {  
            if (!data || !data.results.length) { done(); return; }  
            done({  
                title: title,  
                url: kind,  
                results: data.results,  
                total_pages: 2,  
                params: {  
                    emit: {  
                        onlyMore: function () {  
                            Lampa.Activity.push({ url: kind, title: title, component: kind + '_category', page: 1 });  
                        }  
                    }  
                }  
            });  
        }, function () { done(); });  
    }  
    function registerKpComponents() {  
        Lampa.Component.add('kp_now_watching_category', kpCategoryComponent(kpPopularLoader));  
        Lampa.Component.add('kp_top250_movie_category', kpCategoryComponent(kpLoaderFor('TOP_250_BEST_FILMS')));  
        Lampa.Component.add('kp_top250_tv_category', kpCategoryComponent(kpLoaderFor('TOP_250_TV_SHOWS')));  
    }  
    function patchMain() {  
        var original_main = Lampa.Api.main;  
        Lampa.Api.main = function (params, oncomplite, onerror) {  
            return original_main(params, function (results) {  
                results = results || [];  
                cubLine(function (cub_line) {  
                    var insertAt = results.length;  
                    for (var i = 0; i < results.length; i++) {  
                        if (results[i] && results[i].title === Lampa.Lang.translate('title_popular_movie')) { insertAt = i; break; }  
                    }  
                    if (cub_line) results.splice(insertAt, 0, cub_line);  
                    var afterIdx = cub_line ? insertAt + 1 : insertAt;  
                    kpLine('kp_now_watching', 'Сейчас смотрят Кинопоиск', kpPopularLoader, function (line) {  
                        if (line) results.splice(afterIdx++, 0, line);  
                        kpLine('kp_top250_movie', 'Топ 250 фильмов Кинопоиск', kpLoaderFor('TOP_250_BEST_FILMS'), function (line2) {  
                            if (line2) results.splice(afterIdx++, 0, line2);  
                            kpLine('kp_top250_tv', 'Топ 250 сериалов Кинопоиск', kpLoaderFor('TOP_250_TV_SHOWS'), function (line3) {  
                                if (line3) results.splice(afterIdx++, 0, line3);  
                                oncomplite(results);  
                            });  
                        });  
                    });  
                });  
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

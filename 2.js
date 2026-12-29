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
    var plugins = [  
        { url: 'https://shmitt7.github.io/interface.js', name: 'Новый интерфейс', descr: 'Меняет вид карточек в списках и делает меню плавающим' },  
        { url: 'https://shmitt7.github.io/card.js', name: 'Карточка фильма', descr: 'Меняет визуальный вид полной карточки на TV и телефоне' },  
        { url: 'https://nb557.github.io/plugins/online_mod.js', name: 'Online Mod', descr: 'Плагин для онлайн-просмотра фильмов и сериалов | github/nb557' },  
        { url: 'http://z01.online/online.js?v=2', name: 'Z01 Online', descr: 'Плагин для онлайн-просмотра фильмов и сериалов | t/lampabyskaz' },  
        { url: 'https://levende.github.io/lampa-plugins/anti-dmca.js', name: 'Разблокировка DMCA', descr: 'Автоматически обходит блокировку DMCA-контента | github/levende' },  
        { url: 'https://shmitt7.github.io/parser.js', name: 'Дополнительные кнопки Торрента', descr: 'Управление общедоступными парсерами. Доступ: Карточка → Торренты → кнопка µTorrent в шапке | Долгий тап на карточку → Парсер' },  
        { url: 'https://shmitt7.github.io/quality.js', name: 'Отметка качества', descr: 'Отображение доступного качества видео 4K, HD, TS' },  
        { url: 'https://shmitt7.github.io/rating.js', name: 'Рейтинг КиноПоиск с логотипом', descr: 'Отображение рейтинга КиноПоиск с логотипом на карточке | Рейтинг без логотипа - TMDB' },  
        { url: 'https://shmitt7.github.io/russkoe.js', name: 'Русский контент', descr: 'Добавляет категорию Русское: новинки, популярное, фильмы, сериалы, мультфильмы, реалити...' },  
        { url: 'https://shmitt7.github.io/torrserver.js', name: 'TorrServer Free', descr: 'Просмотр торрентов через общедоступные сервера. Работает при включённом встроенном клиенте и дополнительной ссылки. Сервер автоматически переподключается при входе в торренты и в шапке появляется кнопка' }  
    ];  
    var keyPrefix = 'shmitt7_';  
    var componentName = 'shmitt7_plugins';  
    var network = new Lampa.Reguest();  
    var CYRILLIC = /[\u0400-\u04FF]/;  
    var LATIN = /[A-Za-z\u00C0-\u024F]/;  
    var DIGIT = /[0-9]/;  
    var SKIP_URL = /search\/|person\/|collection\/|\/credits|\/videos/;  
    var LANGS = ['en', 'ru'];  
    var PIPED_URL = 'https://api.piped.private.coffee';  
    function pluginKey(plugin) {  
        return keyPrefix + encodeURIComponent(plugin.url).slice(0, 60);  
    }  
    function isEnabled(key) {  
        var value = Lampa.Storage.get(key, 'true');  
        return value === true || value === 'true';  
    }  
    function loadEnabled() {  
        var enabledUrls = plugins  
            .filter(function (plugin) { return isEnabled(pluginKey(plugin)); })  
            .map(function (plugin) { return plugin.url; });  
  
        if (!enabledUrls.length) return;  
  
        Lampa.Utils.putScript(enabledUrls, function () {  
            // все включённые плагины загружены последовательно, в порядке массива plugins  
        }, function (failedUrl) {  
            console.warn('Plugin load error:', failedUrl);  
        }, function (loadedUrl) {  
            console.log('Plugin loaded:', loadedUrl);  
        }, false);  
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
    function loadCubLine(page, callback) {  
        var email = Lampa.Storage.get('account', '{}').email || '';  
        var url = Lampa.Utils.protocol() + 'tmdb.' + Lampa.Manifest.cub_domain + '/?sort=now_playing';  
        if (page && page > 1) url += '&page=' + page;  
        url = Lampa.Utils.addUrlComponent(url, 'email=' + encodeURIComponent(email));  
        network.silent(url, function (json) {  
            var data = Lampa.Utils.addSource(json || {}, 'cub');  
            callback({ results: data.results || [], page: page || 1, total_pages: json && json.total_pages ? json.total_pages : page || 1 });  
        }, function () { callback(null); }, false, { cache: { life: 180 } });  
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
        loadCubLine(page, function (data) { data ? ok(data) : fail(); });  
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
                        done({ title: title, results: data.results, total_pages: 2, params: { emit: { onlyMore: function () { Lampa.Activity.push({ url: name, title: title, component: 'cub_now_watching_category', page: 1 }); } } } });  
                    });  
                };  
            }  
        });  
    }  
    function parsePiped(json) {  
        var items = (json && json.items) || [];  
        return items.filter(function (item) { return item.type === 'stream' && item.url && item.url.indexOf('v=') !== -1; }).slice(0, 5).map(function (item) {  
            return { videoId: item.url.split('v=')[1].split('&')[0], title: item.title, author: item.uploaderName, publishedText: item.uploadedDate };  
        });  
    }  
    function searchYouTube(query, oncomplite, onerror) {  
        var url = PIPED_URL + '/search?q=' + encodeURIComponent(query) + '&filter=videos';  
        Lampa.Network.silent(url, function (json) {  
            var items;  
            try { items = parsePiped(json); } catch (e) { items = []; }  
            if (items.length) oncomplite(items);  
            else onerror();  
        }, function () { onerror(); }, false, { timeout: 10000, cache: { life: 180 } });  
    }  
    function buildQuery(movie) {  
        var title = movie.title || movie.name || movie.original_title || movie.original_name || '';  
        var date = movie.release_date || movie.first_air_date || '';  
        var year = date ? date.split('-')[0] : '';  
        return (title + ' ' + year + ' трейлер на русском').trim();  
    }  
    function serverItemsToSelect(videos) {  
        return videos.map(function (video) {  
            return {  
                title: Lampa.Utils.shortText(video.title || '', 50),  
                subtitle: (video.author || '') + (video.publishedText ? ' - ' + video.publishedText : ''),  
                id: video.videoId,  
                url: 'https://www.youtube.com/watch?v=' + video.videoId,  
                youtube: true,  
                icon: '<img class="size-youtube" src="https://img.youtube.com/vi/' + video.videoId + '/default.jpg" />',  
                template: 'selectbox_icon',  
                thumbnail: 'https://img.youtube.com/vi/' + video.videoId + '/default.jpg'  
            };  
        });  
    }  
    function buildNativeGroups(videos) {  
        var items = [];  
        if (!videos || !videos.results || !videos.results.length) return { myLang: [], enLang: [] };  
        videos.results.forEach(function (element) {  
            var date = Lampa.Utils.parseTime(element.published_at).full;  
            items.push({  
                title: Lampa.Utils.shortText(element.name, 50),  
                subtitle: (element.official ? Lampa.Lang.translate('full_trailer_official') : Lampa.Lang.translate('full_trailer_no_official')) + ' - ' + date,  
                id: element.key,  
                player: element.player,  
                code: element.iso_639_1,  
                time: new Date(element.published_at).getTime(),  
                url: element.url || 'https://www.youtube.com/watch?v=' + element.key,  
                youtube: typeof element.youtube !== 'undefined' ? element.youtube : true,  
                icon: '<img class="size-youtube" src="' + (element.icon || 'https://img.youtube.com/vi/' + element.key + '/default.jpg') + '" />',  
                template: 'selectbox_icon',  
                thumbnail: element.icon || 'https://img.youtube.com/vi/' + element.key + '/default.jpg'  
            });  
        });  
        items.sort(function (a, b) { return a.time > b.time ? -1 : a.time < b.time ? 1 : 0; });  
        var myLang = items.filter(function (item) { return item.code === Lampa.Storage.field('tmdb_lang'); });  
        var enLang = items.filter(function (item) { return item.code === 'en' && myLang.indexOf(item) === -1; });  
        return { myLang: myLang, enLang: enLang };  
    }  
    function combineGroups(myLang, serverItems, enLang) {  
        var result = [];  
        if (myLang.length) result = result.concat(myLang);  
        if (serverItems.length) {  
            if (result.length) result.push({ title: 'С сервера', separator: true });  
            result = result.concat(serverItems);  
        }  
        if (enLang.length) {  
            if (result.length) result.push({ title: Lampa.Lang.translate('more'), separator: true });  
            result = result.concat(enLang);  
        }  
        return result;  
    }  
    function openSelect(items) {  
        Lampa.Select.show({  
            title: 'YouTube - ' + Lampa.Lang.translate('full_trailers'),  
            items: items,  
            onSelect: function (selected) {  
                Lampa.Controller.toggle('content');  
                if (Lampa.Platform.is('android') && Lampa.Storage.field('player_launch_trailers') === 'youtube' && selected.youtube) {  
                    Lampa.Android.openYoutube(selected.id);  
                }  
                else {  
                    var playlist = items.filter(function (item) { return !item.separator; });  
                    Lampa.Player.play(selected);  
                    Lampa.Player.playlist(playlist);  
                }  
            },  
            onBack: function () { Lampa.Controller.toggle('content'); }  
        });  
    }  
    function onTrailerButtonEnter(query, nativeGroups, render) {  
        var myLang = nativeGroups.myLang;  
        var enLang = nativeGroups.enLang;  
        searchYouTube(query, function (videos) {  
            if (!document.body.contains(render[0])) return;  
            var combined = combineGroups(myLang, serverItemsToSelect(videos), enLang);  
            if (combined.length) openSelect(combined);  
            else Lampa.Noty.show('Трейлеры не найдены');  
        }, function () {  
            if (!document.body.contains(render[0])) return;  
            var combined = combineGroups(myLang, [], enLang);  
            if (combined.length) openSelect(combined);  
            else Lampa.Noty.show('Трейлеры не найдены');  
        });  
    }  
    function runTrailers() {  
        Lampa.Listener.follow('full', function (e) {  
            if (e.type !== 'complite') return;  
            var movie = e.data.movie;  
            if (!movie || movie.adult) return;  
            var render = e.link.activity.render();  
            var query = buildQuery(movie);  
            var hasNative = !!(e.data.videos && e.data.videos.results && e.data.videos.results.length) && !window.lampa_settings.disable_features.trailers;  
            var nativeGroups = hasNative ? buildNativeGroups(e.data.videos) : { myLang: [], enLang: [] };  
            var topRow = render.find('.full-start-new__buttons');  
            if (hasNative) {  
                var nativeBtn = render.find('.view--trailer');  
                nativeBtn.off('hover:enter');  
                nativeBtn.on('hover:enter', function () { onTrailerButtonEnter(query, nativeGroups, render); });  
            }  
            else {  
                var btn = $('<div class="full-start__button selector view--trailer"><svg><use xlink:href="#sprite-trailer"></use></svg><span>' + Lampa.Lang.translate('full_trailers') + '</span></div>');  
                btn.on('hover:enter', function () { onTrailerButtonEnter(query, { myLang: [], enLang: [] }, render); });  
                if (topRow.length) {  
                    var anchor = topRow.find('.button--options');  
                    if (anchor.length) anchor.before(btn);  
                    else topRow.append(btn);  
                }  
                else {  
                    render.find('.full-start__buttons').first().append(btn);  
                }  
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
        Lampa.Component.add('cub_now_watching_category', categoryComponent(cubLoader));  
        registerCubRow(1);  
        runTrailers();  
    }  
    function start() {  
        Lampa.SettingsApi.addComponent({ component: componentName, name: 'Плагины', icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' });  
        Lampa.SettingsApi.addParam({ component: componentName, param: { name: 'shmitt7_reload', type: 'button' }, field: { name: 'Перезагрузить приложение', description: 'Перезагрузить приложение для применения изменений в плагинах' }, onChange: function () { window.location.reload(); } });  
        plugins.forEach(function (plugin) {  
            var key = pluginKey(plugin);  
            Lampa.SettingsApi.addParam({  
                component: componentName,  
                param: { name: key, type: 'trigger', default: true },  
                field: { name: plugin.name, description: plugin.descr },  
                onChange: function () {  
                    if (isEnabled(key)) { Lampa.Noty.show('Изменения применятся после перезагрузки'); }  
                    else { Lampa.Noty.show('Изменения применятся после перезагрузки'); }  
                }  
            });  
        });  
    }  
    function initLampaHook() {  
        if (window.Lampa && Lampa.Player && Lampa.Player.listener) {  
            $.ajaxTransport('+json', function (options) {  
                if (/\/api\/ad\/get\/banner(?:[?#]|$)/.test(options.url)) {  
                    return {  
                        send: function (headers, complete) {  
                            complete(200, 'OK', { json: { ad: [] } });  
                        },  
                        abort: function () {}  
                    };  
                }  
            });  
            var listener = Lampa.Player.listener;  
            var originalSend = listener.send;  
            var restore;  
            listener.send = function (type, event) {  
                if (restore && (type === 'create' || type === 'start' || type === 'external' || type === 'destroy')) {  
                    restore();  
                    restore = null;  
                }  
                var result = originalSend.apply(this, arguments);  
                if (type === 'create' && event && event.data) {  
                    var data = event.data;  
                    var hadIptv = Object.prototype.hasOwnProperty.call(data, 'iptv');  
                    var iptv = data.iptv;  
                    restore = function () {  
                        if (hadIptv) data.iptv = iptv;  
                        else delete data.iptv;  
                    };  
                    data.iptv = true;  
                    delete data.vast_url;  
                    delete data.vast_msg;  
                }  
                return result;  
            };  
        } else {  
            setTimeout(initLampaHook, 500);  
        }  
    }  
    loadEnabled();  
    if (window.appready) {  
        runTweaks();  
        start();  
        initLampaHook();  
    } else {  
        Lampa.Listener.follow('app', function (event) {  
            if (event.type === 'ready') {  
                runTweaks();  
                start();  
                initLampaHook();  
            }  
        });  
    }  
})();

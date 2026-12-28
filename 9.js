// trailers_ru.js — плагин для Lampa  
(function () {  
    'use strict';  
  
    var manifest = {  
        type: 'video',  
        version: '1.4.0',  
        name: 'Трейлеры RU',  
        description: 'Диагностический поиск русских трейлеров на YouTube (Piped + Invidious, все зеркала параллельно)'  
    };  
  
    var LOG_PREFIX = 'TrailersRU';  
  
    function log() {  
        var args = Array.prototype.slice.call(arguments);  
        args.unshift(LOG_PREFIX);  
        console.log.apply(console, args);  
    }  
  
    // Основной источник — Piped  
    var PIPED = [  
        'https://pipedapi.kavin.rocks',  
        'https://pipedapi.adminforge.de',  
        'https://api.piped.private.coffee',  
        'https://pipedapi.reallyaweso.me',  
        'https://pipedapi.leptons.xyz'  
    ];  
  
    // Фолбэк — Invidious  
    var INVIDIOUS = [  
        'https://inv.nadeko.net',  
        'https://invidious.nerdvpn.de',  
        'https://iv.melmac.space',  
        'https://invidious.f5.si'  
    ];  
  
    var MAX_PER_SERVER = 5;  
  
    // Приводим ответ Piped к единому формату  
    function parsePiped(json) {  
        var items = (json && json.items) || [];  
  
        return items.filter(function (v) {  
            return v.type === 'stream' && v.url && v.url.indexOf('v=') > -1;  
        }).slice(0, MAX_PER_SERVER).map(function (v) {  
            return {  
                videoId: v.url.split('v=')[1].split('&')[0],  
                title: v.title,  
                author: v.uploaderName,  
                publishedText: v.uploadedDate  
            };  
        });  
    }  
  
    // Приводим ответ Invidious к единому формату  
    function parseInvidious(json) {  
        return (json || []).filter(function (v) {  
            return v.type === 'video' && v.videoId;  
        }).slice(0, MAX_PER_SERVER).map(function (v) {  
            return {  
                videoId: v.videoId,  
                title: v.title,  
                author: v.author,  
                publishedText: v.publishedText  
            };  
        });  
    }  
  
    // Единый список всех серверов с их типом/парсером/URL-строителем  
    function buildServerList() {  
        var list = [];  
  
        PIPED.forEach(function (base) {  
            list.push({  
                name: 'Piped: ' + base,  
                buildUrl: function (query) {  
                    return base + '/search?q=' + encodeURIComponent(query) + '&filter=videos';  
                },  
                parser: parsePiped  
            });  
        });  
  
        INVIDIOUS.forEach(function (base) {  
            list.push({  
                name: 'Invidious: ' + base,  
                buildUrl: function (query) {  
                    return base + '/api/v1/search?q=' + encodeURIComponent(query) + '&type=video&region=RU';  
                },  
                parser: parseInvidious  
            });  
        });  
  
        return list;  
    }  
  
    // Опрашивает ВСЕ серверы параллельно, не останавливаясь на первом успехе.  
    // Вызывает oncomplite(report) один раз, когда все 9 ответов (успех/ошибка/пусто) получены.  
    // report — массив вида:  
    // [{ name, ok, items: [...], reason, time }, ...]  — длина = количеству серверов  
    function searchAllServers(query, oncomplite) {  
        var servers = buildServerList();  
        var pending = servers.length;  
        var report = new Array(servers.length);  
  
        log('запуск параллельного опроса', servers.length, 'серверов для:', query);  
  
        servers.forEach(function (server, idx) {  
            var url = server.buildUrl(query);  
            var start_time = Date.now();  
  
            log('[' + (idx + 1) + '/' + servers.length + ']', 'trying', server.name, url);  
  
            function done(entry) {  
                entry.name = server.name;  
                entry.time = (Date.now() - start_time) + 'ms';  
                report[idx] = entry;  
  
                log('[' + (idx + 1) + '/' + servers.length + ']', server.name,  
                    entry.ok ? ('OK items=' + entry.items.length) : ('FAIL reason=' + entry.reason),  
                    'time:', entry.time);  
  
                if (--pending === 0) oncomplite(report);  
            }  
  
            Lampa.Network.silent(url, function (json) {  
                var items;  
  
                try {  
                    items = server.parser(json);  
                } catch (e) {  
                    return done({ ok: false, items: [], reason: 'parse_error: ' + e.message });  
                }  
  
                if (items.length) done({ ok: true, items: items });  
                else done({ ok: false, items: [], reason: 'empty_result' });  
            }, function (jqXHR, exception) {  
                var status = jqXHR && jqXHR.status;  
                done({ ok: false, items: [], reason: 'http_' + status + '_' + exception });  
            }, null, { timeout: 10000 });  
        });  
    }  
  
    // Строит плоский список для Lampa.Select.show: заголовок-разделитель на каждый сервер,  
    // затем до 5 его видео (или одна строка "ничего не найдено / ошибка" вместо них).  
    function buildFlatSelectItems(report) {  
        var items = [];  
  
        report.forEach(function (entry) {  
            // Заголовок-сервер (не кликабельный результат, просто разделитель-метка)  
            items.push({  
                title: (entry.ok ? '✅ ' : '❌ ') + entry.name + ' — ' + entry.time,  
                subtitle: entry.ok ? (entry.items.length + ' видео найдено') : ('ошибка: ' + entry.reason),  
                separator: true,  
                selectable: false  
            });  
  
            if (entry.ok && entry.items.length) {  
                entry.items.forEach(function (v) {  
                    items.push({  
                        title: '    ' + (v.title || '').slice(0, 80),  
                        subtitle: (v.author || '') + (v.publishedText ? ' — ' + v.publishedText : ''),  
                        id: v.videoId,  
                        url: 'https://www.youtube.com/watch?v=' + v.videoId,  
                        youtube: true,  
                        icon: '<img class="size-youtube" src="https://img.youtube.com/vi/' + v.videoId + '/default.jpg" />',  
                        template: 'selectbox_icon'  
                    });  
                });  
            } else {  
                items.push({  
                    title: '    (пусто)',  
                    subtitle: entry.ok ? '' : entry.reason,  
                    selectable: false  
                });  
            }  
        });  
  
        return items;  
    }  
  
    function showTrailers(movie) {  
        var title = movie.title || movie.name || movie.original_title || movie.original_name || '';  
        var date  = movie.release_date || movie.first_air_date || '';  
        var year  = date ? date.split('-')[0] : '';  
        var query = (title + ' ' + year + ' трейлер на русском').trim();  
  
        Lampa.Noty.show('Опрашиваю все серверы: ' + query);  
        log('search started:', query);  
  
        searchAllServers(query, function (report) {  
            var total_ok    = report.filter(function (e) { return e.ok; }).length;  
            var total_items = report.reduce(function (sum, e) { return sum + (e.items ? e.items.length : 0); }, 0);  
  
            log('ИТОГО: серверов=' + report.length,  
                'успешных=' + total_ok,  
                'всего видео=' + total_items,  
                'полный отчёт:', report);  
  
            var items = buildFlatSelectItems(report);  
  
            Lampa.Select.show({  
                title: 'Диагностика — ' + query + ' (' + total_items + ' видео из ' + total_ok + '/' + report.length + ' серверов)',  
                items: items,  
                onSelect: function (a) {  
                    if (!a.id) return; // клик по заголовку/пустой строке — игнорируем  
  
                    Lampa.Controller.toggle('content');  
  
                    if (Lampa.Platform.is('android') &&  
                        Lampa.Storage.field('player_launch_trailers') == 'youtube') {  
                        Lampa.Android.openYoutube(a.id);  
                    } else {  
                        Lampa.Player.play(a);  
                        Lampa.Player.playlist(items.filter(function (x) { return x.id; }));  
                    }  
                },  
                onBack: function () {  
                    Lampa.Controller.toggle('content');  
                }  
            });  
        });  
    }  
  
    function startPlugin() {  
        Lampa.Manifest.plugins = manifest;  
  
        Lampa.Listener.follow('full', function (e) {  
            if (e.type !== 'complite') return;  
  
            var movie = e.data.movie;  
            if (!movie || movie.adult) return;  
  
            var btn = $(  
                '<div class="full-start__button selector view--trailers_ru" data-subtitle="YouTube">' +  
                    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +  
                        '<path d="M23 7.2s-.2-1.6-.9-2.3c-.9-.9-1.9-.9-2.4-1C16.6 3.5 12 3.5 12 3.5s-4.6 0-7.7.4c-.5.1-1.5.1-2.4 1-.7.7-.9 2.3-.9 2.3S.8 9.1.8 11v1.8c0 1.9.2 3.8.2 3.8s.2 1.6.9 2.3c.9.9 2 .9 2.5 1 1.8.2 7.6.4 7.6.4s4.6 0 7.7-.4c.5-.1 1.5-.1 2.4-1 .7-.7.9-2.3.9-2.3s.2-1.9.2-3.8V11c0-1.9-.2-3.8-.2-3.8zM9.8 15.1V8.4l6.2 3.4-6.2 3.3z" fill="currentColor"/>' +  
                    '</svg>' +  
                    '<span>Трейлеры RU</span>' +  
                '</div>'  
            );  
  
            btn.on('hover:enter', function () {  
                showTrailers(movie);  
            });  
  
            var render = e.object.activity.render();  
            var after  = render.find('.view--trailer');  
  
            if (after.length) after.after(btn);  
            else render.find('.full-start-new__buttons, .full-start__buttons').first().append(btn);  
        });  
    }  
  
    if (window.appready) startPlugin();  
    else {  
        Lampa.Listener.follow('app', function (e) {  
            if (e.type === 'ready') startPlugin();  
        });  
    }  
})();

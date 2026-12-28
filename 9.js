(function(){  
function startPlugin(){  
    var manifest = { type: 'video', version: '3.0.0', name: 'Трейлеры RU', description: 'Трейлеры Lampa + поиск на внешнем сервере' };  
    Lampa.Manifest.plugins = manifest;  
    var PIPED_URL = 'https://api.piped.private.coffee';  
    function parsePiped(json){  
        var items = (json && json.items) || [];  
        return items.filter(function(v){ return v.type === 'stream' && v.url && v.url.indexOf('v=') !== -1; }).slice(0, 5).map(function(v){  
            return { videoId: v.url.split('v=')[1].split('&')[0], title: v.title, author: v.uploaderName, publishedText: v.uploadedDate };  
        });  
    }  
    function searchYouTube(query, oncomplite, onerror){  
        var url = PIPED_URL + '/search?q=' + encodeURIComponent(query) + '&filter=videos';  
        Lampa.Network.silent(url, function(json){  
            var items;  
            try { items = parsePiped(json); } catch (e) { items = []; }  
            if (items.length) oncomplite(items);  
            else onerror();  
        }, function(){ onerror(); }, false, { timeout: 10000 });  
    }  
    function buildQuery(movie){  
        var title = movie.title || movie.name || movie.original_title || movie.original_name || '';  
        var date = movie.release_date || movie.first_air_date || '';  
        var year = date ? date.split('-')[0] : '';  
        return (title + ' ' + year + ' трейлер на русском').trim();  
    }  
    function serverItemsToSelect(videos){  
        return videos.map(function(v){  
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
    function buildNativeItems(videos){  
        var items = [];  
        if (!videos || !videos.results || !videos.results.length) return items;  
        videos.results.forEach(function(element){  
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
        items.sort(function(a, b){ return a.time > b.time ? -1 : a.time < b.time ? 1 : 0; });  
        var myLang = items.filter(function(n){ return n.code === Lampa.Storage.field('tmdb_lang'); });  
        var enLang = items.filter(function(n){ return n.code === 'en' && myLang.indexOf(n) === -1; });  
        var result = [];  
        if (myLang.length) result = result.concat(myLang);  
        if (result.length && enLang.length) result.push({ title: Lampa.Lang.translate('more'), separator: true });  
        result = result.concat(enLang);  
        return result;  
    }  
    function openSelect(items, render){  
        Lampa.Select.show({  
            title: 'YouTube - ' + Lampa.Lang.translate('title_trailers'),  
            items: items,  
            onSelect: function(a){  
                Lampa.Controller.toggle('content');  
                if (Lampa.Platform.is('android') && Lampa.Storage.field('player_launch_trailers') === 'youtube' && a.youtube){  
                    Lampa.Android.openYoutube(a.id);  
                }  
                else{  
                    var playlist = items.filter(function(v){ return !v.separator; });  
                    Lampa.Player.play(a);  
                    Lampa.Player.playlist(playlist);  
                }  
            },  
            onBack: function(){ Lampa.Controller.toggle('content'); }  
        });  
    }  
    Lampa.Listener.follow('full', function(e){  
        if (e.type !== 'complite') return;  
        var movie = e.data.movie;  
        if (!movie || movie.adult) return;  
        var render = e.link.activity.render();  
        var query = buildQuery(movie);  
        var nativeBtn = render.find('.view--trailer');  
        if (nativeBtn.length){  
            nativeBtn.off('hover:enter');  
            var nativeItems = buildNativeItems(e.data.videos);  
            nativeBtn.on('hover:enter', function(){  
                Lampa.Noty.show('Поиск трейлеров: ' + query);  
                searchYouTube(query, function(videos){  
                    var serverItems = serverItemsToSelect(videos);  
                    var combined = nativeItems.slice();  
                    if (combined.length && serverItems.length) combined.push({ title: 'С сервера', separator: true });  
                    combined = combined.concat(serverItems);  
                    openSelect(combined, render);  
                }, function(){  
                    if (nativeItems.length) openSelect(nativeItems, render);  
                    else Lampa.Noty.show('Трейлеры не найдены');  
                });  
            });  
        }  
        else{  
            var btn = $('<div class="full-start__button selector view--trailers_ru" data-subtitle="YouTube"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M23 7.2s-.2-1.6-.9-2.3c-.9-.9-1.9-.9-2.4-1C16.6 3.5 12 3.5 12 3.5s-4.6 0-7.7.4c-.5.1-1.5.1-2.4 1-.7.7-.9 2.3-.9 2.3S.8 9.1.8 11v1.8c0 1.9.2 3.8.2 3.8s.2 1.6.9 2.3c.9.9 2 .9 2.5 1 1.8.2 7.6.4 7.6.4s4.6 0 7.7-.4c.5-.1 1.5-.1 2.4-1 .7-.7.9-2.3.9-2.3s.2-1.9.2-3.8V11c0-1.9-.2-3.8-.2-3.8zM9.8 15.1V8.4l6.2 3.4-6.2 3.3z" fill="currentColor"/></svg><span>Трейлеры RU</span></div>');  
            btn.on('hover:enter', function(){  
                Lampa.Noty.show('Поиск трейлеров: ' + query);  
                searchYouTube(query, function(videos){  
                    openSelect(serverItemsToSelect(videos), render);  
                }, function(){  
                    Lampa.Noty.show('Трейлеры не найдены');  
                });  
            });  
            render.find('.full-start-new__buttons, .full-start__buttons').first().append(btn);  
        }  
    });  
}  
if (window.appready) startPlugin();  
else Lampa.Listener.follow('app', function(e){ if (e.type === 'ready') startPlugin(); });  
})();

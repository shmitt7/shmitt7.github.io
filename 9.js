(function(){  
function startPlugin(){  
    var manifest = { type: 'video', version: '2.0.0', name: 'Трейлеры RU', description: 'Поиск русских трейлеров на YouTube' };  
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
    function showTrailers(movie){  
        var title = movie.title || movie.name || movie.original_title || movie.original_name || '';  
        var date = movie.release_date || movie.first_air_date || '';  
        var year = date ? date.split('-')[0] : '';  
        var query = (title + ' ' + year + ' трейлер на русском').trim();  
        Lampa.Noty.show('Поиск: ' + query);  
        searchYouTube(query, function(videos){  
            var items = videos.map(function(v){  
                return {  
                    title: Lampa.Utils.shortText(v.title || '', 80),  
                    subtitle: (v.author || '') + (v.publishedText ? ' — ' + v.publishedText : ''),  
                    id: v.videoId,  
                    url: 'https://www.youtube.com/watch?v=' + v.videoId,  
                    youtube: true,  
                    icon: '<img class="size-youtube" src="https://img.youtube.com/vi/' + v.videoId + '/default.jpg" />',  
                    template: 'selectbox_icon'  
                };  
            });  
            Lampa.Select.show({  
                title: 'YouTube — ' + query,  
                items: items,  
                onSelect: function(a){  
                    Lampa.Controller.toggle('content');  
                    if (Lampa.Platform.is('android') && Lampa.Storage.field('player_launch_trailers') === 'youtube') Lampa.Android.openYoutube(a.id);  
                    else { Lampa.Player.play(a); Lampa.Player.playlist(items); }  
                },  
                onBack: function(){ Lampa.Controller.toggle('content'); }  
            });  
        }, function(){ Lampa.Noty.show('Трейлеры не найдены'); });  
    }  
    Lampa.Listener.follow('full', function(e){  
        if (e.type !== 'complite') return;  
        var movie = e.data.movie;  
        if (!movie || movie.adult) return;  
        var render = e.link.activity.render();  
        var btn = $('<div class="full-start__button selector view--trailers_ru" data-subtitle="YouTube"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M23 7.2s-.2-1.6-.9-2.3c-.9-.9-1.9-.9-2.4-1C16.6 3.5 12 3.5 12 3.5s-4.6 0-7.7.4c-.5.1-1.5.1-2.4 1-.7.7-.9 2.3-.9 2.3S.8 9.1.8 11v1.8c0 1.9.2 3.8.2 3.8s.2 1.6.9 2.3c.9.9 2 .9 2.5 1 1.8.2 7.6.4 7.6.4s4.6 0 7.7-.4c.5-.1 1.5-.1 2.4-1 .7-.7.9-2.3.9-2.3s.2-1.9.2-3.8V11c0-1.9-.2-3.8-.2-3.8zM9.8 15.1V8.4l6.2 3.4-6.2 3.3z" fill="currentColor"/></svg><span>Трейлеры RU</span></div>');  
        btn.on('hover:enter', function(){ showTrailers(movie); });  
        var after = render.find('.view--trailer');  
        if (after.length) after.after(btn);  
        else render.find('.full-start-new__buttons, .full-start__buttons').first().append(btn);  
    });  
}  
if (window.appready) startPlugin();  
else Lampa.Listener.follow('app', function(e){ if (e.type === 'ready') startPlugin(); });  
})();

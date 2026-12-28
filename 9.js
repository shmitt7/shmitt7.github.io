(function(){  
    function startPlugin(){  
        var manifest = { type: 'video', version: '3.3.0', name: 'Трейлеры RU', description: 'Трейлеры Lampa + поиск на внешнем сервере' };  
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
  
        // Теперь возвращаем раздельно myLang и enLang, БЕЗ склейки через разделитель  
        function buildNativeGroups(videos){  
            var items = [];  
            if (!videos || !videos.results || !videos.results.length) return { myLang: [], enLang: [] };  
  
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
  
            return { myLang: myLang, enLang: enLang };  
        }  
  
        // Склейка итогового списка: myLang -> serverItems -> enLang, с разделителями между непустыми группами  
        function combineGroups(myLang, serverItems, enLang){  
            var result = [];  
  
            if (myLang.length) result = result.concat(myLang);  
  
            if (serverItems.length){  
                if (result.length) result.push({ title: 'С сервера', separator: true });  
                result = result.concat(serverItems);  
            }  
  
            if (enLang.length){  
                if (result.length) result.push({ title: Lampa.Lang.translate('more'), separator: true });  
                result = result.concat(enLang);  
            }  
  
            return result;  
        }  
  
        function openSelect(items){  
            Lampa.Select.show({  
                title: 'YouTube - ' + Lampa.Lang.translate('full_trailers'),  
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
  
        function onButtonEnter(query, nativeGroups){  
            Lampa.Noty.show('Поиск трейлеров: ' + query);  
  
            var myLang = nativeGroups.myLang;  
            var enLang = nativeGroups.enLang;  
  
            searchYouTube(query, function(videos){  
                var serverItems = serverItemsToSelect(videos);  
                var combined = combineGroups(myLang, serverItems, enLang);  
  
                if (combined.length) openSelect(combined);  
                else Lampa.Noty.show('Трейлеры не найдены');  
            }, function(){  
                var combined = combineGroups(myLang, [], enLang);  
  
                if (combined.length) openSelect(combined);  
                else Lampa.Noty.show('Трейлеры не найдены');  
            });  
        }  
  
        Lampa.Listener.follow('full', function(e){  
            if (e.type !== 'complite') return;  
  
            var movie = e.data.movie;  
            if (!movie || movie.adult) return;  
  
            var render = e.link.activity.render();  
            var query = buildQuery(movie);  
  
            var hasNative = !!(e.data.videos && e.data.videos.results && e.data.videos.results.length) && !window.lampa_settings.disable_features.trailers;  
            var nativeGroups = hasNative ? buildNativeGroups(e.data.videos) : { myLang: [], enLang: [] };  
  
            var topRow = render.find('.full-start-new__buttons');  
  
            if (hasNative){  
                var nativeBtn = render.find('.view--trailer');  
                nativeBtn.off('hover:enter');  
                nativeBtn.on('hover:enter', function(){ onButtonEnter(query, nativeGroups); });  
            }  
            else{  
                var btn = $('<div class="full-start__button selector view--trailer"><svg><use xlink:href="#sprite-trailer"></use></svg><span>' + Lampa.Lang.translate('full_trailers') + '</span></div>');  
                btn.on('hover:enter', function(){ onButtonEnter(query, { myLang: [], enLang: [] }); });  
  
                if (topRow.length){  
                    var anchor = topRow.find('.button--options');  
                    if (anchor.length) anchor.before(btn);  
                    else topRow.append(btn);  
                }  
                else{  
                    render.find('.full-start__buttons').first().append(btn);  
                }  
            }  
        });  
    }  
  
    if (window.appready) startPlugin();  
    else Lampa.Listener.follow('app', function(e){ if (e.type === 'ready') startPlugin(); });  
})();

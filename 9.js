(function(){  
    if(window.lineKpCub) return;  
    window.lineKpCub = true;  
    var KP_API_URL = 'https://kinopoiskapiunofficial.tech';  
    var KP_API_KEY = '14342b35-714b-449d-bf10-30d0d9ac22e6';  
    var network = new Lampa.Reguest();  
    var KP_HEADER = {headers: {'X-API-KEY': KP_API_KEY}, cache: {life: 180}, timeout: 15000};  
    function loadKpCollection(type, page, oncomplite, onerror){  
        network.silent(KP_API_URL + '/api/v2.2/films/collections?type=' + type + '&page=' + (page || 1), function(json){  
            var items = json && json.items ? json.items : [];  
            oncomplite({items: items, page: page || 1, total_pages: json && json.totalPages ? json.totalPages : 1});  
        }, onerror, false, KP_HEADER);  
    }  
    function mapKpCard(item){  
        var method = (!item.type || item.type === 'FILM') ? 'movie' : 'tv';  
        var kpId = item.kinopoiskId || item.filmId;  
        var card = {  
            source: 'kp', id: 'kp_' + kpId, kinopoisk_id: kpId, method: method,  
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
        if(method === 'tv'){  
            card.name = card.title;  
            card.original_name = card.original_title;  
            card.first_air_date = item.year ? item.year + '-01-01' : '';  
        }  
        else card.release_date = item.year ? item.year + '-01-01' : '';  
        return card;  
    }  
    function pickBest(results, year){  
        if(!results || !results.length) return null;  
        if(year){  
            for(var i = 0; i < results.length; i++){  
                var y = parseInt(((results[i].release_date || results[i].first_air_date || '') + '').slice(0, 4));  
                if(y && Math.abs(y - year) <= 1) return results[i];  
            }  
        }  
        return results[0];  
    }  
    function tmdbSearch(method, query, cb){  
        if(!query){ cb([]); return; }  
        var url = Lampa.TMDB.api('search/' + method + '?query=' + encodeURIComponent(query) + '&api_key=' + Lampa.TMDB.key() + '&language=' + Lampa.Storage.field('tmdb_lang'));  
        network.silent(url, function(json){ cb(json && json.results ? json.results : []); }, function(){ cb([]); }, false, {cache: {life: 1440}, timeout: 8000});  
    }  
    function resolveCard(card, cb){  
        tmdbSearch(card.method, card.kp_query_original, function(results){  
            var best = pickBest(results, card.kp_year);  
            if(best){ best.method = card.method; Lampa.Utils.addSource(best, 'tmdb'); cb(best); return; }  
            tmdbSearch(card.method, card.kp_query_fallback, function(results2){  
                var best2 = pickBest(results2, card.kp_year);  
                if(best2){ best2.method = card.method; Lampa.Utils.addSource(best2, 'tmdb'); cb(best2); return; }  
                cb(null);  
            });  
        });  
    }  
    function loadKpLine(type, page, cb){  
        loadKpCollection(type, page, function(data){  
            var cards = data.items.map(mapKpCard);  
            if(!cards.length){ cb({results: [], page: data.page, total_pages: data.total_pages}); return; }  
            var status = new Lampa.Status(cards.length);  
            var resolved = new Array(cards.length);  
            status.onComplite = function(){  
                cb({results: resolved.filter(Boolean), page: data.page, total_pages: data.total_pages});  
            };  
            cards.forEach(function(card, idx){  
                resolveCard(card, function(tmdbCard){  
                    resolved[idx] = tmdbCard;  
                    status.append('i' + idx, true);  
                });  
            });  
        }, function(){ cb(null); });  
    }  
    function loadCubLine(page, cb){  
        var email = Lampa.Storage.get('account', '{}').email || '';  
        var url = Lampa.Utils.protocol() + 'tmdb.' + Lampa.Manifest.cub_domain + '/?sort=now_playing';  
        if(page && page > 1) url += '&page=' + page;  
        url = Lampa.Utils.addUrlComponent(url, 'email=' + encodeURIComponent(email));  
        network.silent(url, function(json){  
            var data = Lampa.Utils.addSource(json || {}, 'cub');  
            cb({results: data.results || [], page: page || 1, total_pages: json && json.total_pages ? json.total_pages : page || 1});  
        }, function(){ cb(null); }, false, {cache: {life: 180}});  
    }  
    function categoryComponent(loader){  
        return function(object){  
            var comp = Lampa.Maker.make('Category', object);  
            comp.use({  
                onCreate: function(){ loader(object.url, object.page || 1, this.build.bind(this), this.empty.bind(this)); },  
                onNext: function(resolve, reject){ loader(object.url, object.page || 1, resolve, reject); },  
                onInstance: function(card, data){  
                    card.use({  
                        onEnter: function(){ Lampa.Router.call('full', data); },  
                        onFocus: function(){ Lampa.Background.change(Lampa.Utils.cardImgBackground(data)); }  
                    });  
                }  
            });  
            return comp;  
        };  
    }  
    function kpLoader(url, page, ok, fail){  
        loadKpLine(url, page, function(data){ data ? ok(data) : fail(); });  
    }  
    function cubLoader(url, page, ok, fail){  
        loadCubLine(page, function(data){ data ? ok(data) : fail(); });  
    }  
    function kpLine(type, title){  
        return function(done){  
            loadKpLine(type, 1, function(data){  
                if(!data || !data.results.length){ done(); return; }  
                done({title: title, url: type, results: data.results, total_pages: 2, params: {emit: {onlyMore: function(){  
                    Lampa.Activity.push({url: type, title: title, component: 'kinopoisk_category', page: 1});  
                }}}});  
            });  
        };  
    }  
    function cubLine(done){  
        if(Lampa.Storage.field('source') === 'cub'){ done(); return; }  
        loadCubLine(1, function(data){  
            if(!data || !data.results.length){ done(); return; }  
            done({title: 'Сейчас смотрят CUB', url: 'cub_now_watching', results: data.results, total_pages: 2, params: {emit: {onlyMore: function(){  
                Lampa.Activity.push({url: 'cub_now_watching', title: 'Сейчас смотрят CUB', component: 'cub_now_watching_category', page: 1});  
            }}}});  
        });  
    }  
    function patchMain(){  
        var original_main = Lampa.Api.main;  
        var original_persons = Lampa.Api.partPersons;  
        var original_keywords = Lampa.Api.partKeywords;  
        var noop = function(){ return function(call){ call(); }; };  
        Lampa.Api.main = function(params, oncomplite, onerror){  
            var genres = Lampa.Api.genres || {};  
            var saved_movie = genres.movie, saved_tv = genres.tv;  
            if(saved_movie) genres.movie = [];  
            if(saved_tv) genres.tv = [];  
            Lampa.Api.partPersons = noop;  
            Lampa.Api.partKeywords = noop;  
            var result = original_main(params, function(results){  
                if(saved_movie) genres.movie = saved_movie;  
                if(saved_tv) genres.tv = saved_tv;  
                Lampa.Api.partPersons = original_persons;  
                Lampa.Api.partKeywords = original_keywords;  
                results = (results || []).filter(function(line){  
                    return line && line.title !== Lampa.Lang.translate('title_trend_week');  
                });  
                var status = new Lampa.Status(4);  
                var lines = [];  
                status.onComplite = function(){  
                    var insertAt = results.length;  
                    for(var i = 0; i < results.length; i++){  
                        if(results[i] && results[i].title === Lampa.Lang.translate('title_popular_movie')){ insertAt = i; break; }  
                    }  
                    var extra = lines.filter(Boolean);  
                    results.splice.apply(results, [insertAt, 0].concat(extra));  
                    oncomplite(results);  
                };  
                cubLine(function(line){ lines[0] = line; status.append('cub', true); });  
                kpLine('TOP_POPULAR_ALL', 'Сейчас смотрят Кинопоиск')(function(line){ lines[1] = line; status.append('kp1', true); });  
                kpLine('TOP_250_MOVIES', 'Топ 250 фильмов Кинопоиск')(function(line){ lines[2] = line; status.append('kp2', true); });  
                kpLine('TOP_250_TV_SHOWS', 'Топ 250 сериалов Кинопоиск')(function(line){ lines[3] = line; status.append('kp3', true); });  
            }, onerror);  
            return result;  
        };  
    }  
    function initPlugin(){  
        Lampa.Component.add('kinopoisk_category', categoryComponent(kpLoader));  
        Lampa.Component.add('cub_now_watching_category', categoryComponent(cubLoader));  
        patchMain();  
    }  
    if(window.appready) initPlugin();  
    else Lampa.Listener.follow('app', function(e){ if(e.type === 'ready') initPlugin(); });  
})();

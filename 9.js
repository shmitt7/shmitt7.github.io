(function () {  
    function start() {  
        if (window.anti_dmca_plugin) return;  
        window.anti_dmca_plugin = true;  
        window.lampa_settings = window.lampa_settings || {};  
        try {  
            Object.defineProperty(window.lampa_settings, 'dcma', {  
                configurable: true,  
                get: function () { return false; },  
                set: function () {}  
            });  
        } catch (e) {}  
        var cub = Lampa.Api.sources.cub;  
        var tmdb = Lampa.Api.sources.tmdb;  
        var cubFull = cub.full;  
        cub.full = function (params, oncomplete, onerror) {  
            var fallback = function () {  
                tmdb.full(params, oncomplete, onerror);  
            };  
            cubFull.call(cub, params, function (data) {  
                if (!data || !data.movie || data.movie.blocked) fallback();  
                else oncomplete(data);  
            }, fallback);  
        };  
    }  
    if (window.appready) start();  
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });  
})();

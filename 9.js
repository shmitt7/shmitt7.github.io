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
        var origFull = Lampa.Api.full;  
        Lampa.Api.full = function (params, oncomplete, onerror) {  
            var retry = function () {  
                var p = Object.assign({}, params, { source: 'tmdb' });  
                origFull.call(Lampa.Api, p, oncomplete, onerror);  
            };  
            origFull.call(Lampa.Api, params, function (data) {  
                if (data && data.movie && data.movie.blocked) retry();  
                else oncomplete(data);  
            }, function (status) {  
                if (status && status.blocked) retry();  
                else onerror(status);  
            });  
        };  
    }  
    if (window.appready) start();  
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });  
})();

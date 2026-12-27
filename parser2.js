(function() {  
    if (window.torrentParser) return;  
    window.torrentParser = true;  
    var JACKETT_SERVERS = [  
        'jac.red',  
        'jac.black',  
        'jacred.stream=pp',  
        'jr.maxvol.pro',  
        'http://87.120.84.218:8443=777',  
        'jac-red.ru',  
        'ru.jac.black',  
        'ru.jacred.stream=pp',  
        'jacred.freebie.tom.ru=1',  
        'nmjc.duckdns.org'  
    ];  
    var restoreState = null;  
    var restoreTimer = null;  
    var bookmarksTimer = null;  
    function parseServer(s) {  
        var p = s.split('=');  
        return { url: p[0], key: p[1] || '' };  
    }  
    function clearRestore() {  
        clearTimeout(restoreTimer);  
        restoreTimer = null;  
    }  
    function doRestore() {  
        if (!restoreState) return;  
        Lampa.Storage.set('jackett_url', restoreState.url);  
        Lampa.Storage.set('jackett_key', restoreState.key);  
        Lampa.Storage.set('jackett_interview', restoreState.interview);  
        restoreState = null;  
        clearRestore();  
    }  
    function switchServer(serverString) {  
        var activity = Lampa.Activity.active();  
        if (!activity) return;  
        var srv = parseServer(serverString);  
        doRestore();  
        restoreState = {  
            url: Lampa.Storage.get('jackett_url', ''),  
            key: Lampa.Storage.get('jackett_key', ''),  
            interview: Lampa.Storage.get('jackett_interview', '')  
        };  
        Lampa.Storage.set('jackett_url', srv.url);  
        Lampa.Storage.set('jackett_key', srv.key);  
        Lampa.Storage.set('jackett_interview', 'healthy');  
        Lampa.Activity.replace({  
            url: '',  
            title: 'Торренты - ' + srv.url,  
            component: 'torrents',  
            search: activity.search,  
            movie: activity.movie,  
            page: 1  
        }, true);  
        clearRestore();  
        restoreTimer = setTimeout(doRestore, 1000 * 15);  
    }  
    function showServerSelector() {  
        var mainServer = Lampa.Storage.get('jackett_main_server', '');  
        Lampa.Select.show({  
            title: '',  
            items: [{ title: 'Короткий тап - поиск | Долгий тап - сделать основным', separator: true }].concat(JACKETT_SERVERS.map(function(s, i) {  
                var srv = parseServer(s);  
                return {  
                    title: (i + 1) + '. ' + srv.url + (srv.key ? ' (' + srv.key + ')' : '') + (mainServer === s ? ' ★' : ''),  
                    serverString: s  
                };  
            })),  
            onSelect: function(sel) {  
                if (sel && sel.serverString) switchServer(sel.serverString);  
            },  
            onLong: function(sel) {  
                if (!sel || !sel.serverString) return;  
                var srv = parseServer(sel.serverString);  
                doRestore();  
                Lampa.Storage.set('jackett_url', srv.url);  
                Lampa.Storage.set('jackett_key', srv.key);  
                Lampa.Storage.set('jackett_main_server', sel.serverString);  
                showServerSelector();  
            },  
            onBack: function() {  
                Lampa.Controller.toggle('head');  
            }  
        });  
    }  
    function addBookmarksButton(e) {  
        if (e.component !== 'bookmarks' || e.type !== 'start') return;  
        clearTimeout(bookmarksTimer);  
        bookmarksTimer = setTimeout(function() {  
            var line = document.querySelector('.activity--active .items-line');  
            if (!line) return;  
            var body = line.querySelector('.scroll__body');  
            if (!body) return;  
            if (body.querySelector('.torrents-btn')) return;  
            var btn = document.createElement('div');  
            btn.className = 'register layer--render layer--visible register--line selector torrents-btn';  
            btn.setAttribute('data-action', 'mytorrents');  
            var name = document.createElement('div');  
            name.className = 'register__name';  
            name.textContent = 'Торренты';  
            btn.appendChild(name);  
            var counter = document.createElement('div');  
            counter.className = 'register__counter';  
            btn.appendChild(counter);  
            $(btn).on('hover:enter', function() {  
                Lampa.Router.call('mytorrents', { title: 'Торренты' });  
            });  
            body.appendChild(btn);  
            Lampa.Controller.collectionAppend($(btn));  
            Lampa.Torserver.my(function(r) {  
                counter.textContent = r.length;  
            }, function() {  
                counter.textContent = 0;  
            });  
        }, 0);  
    }  
    function addHeaderButton() {  
        var icon = Lampa.Head.addIcon('<svg><use xlink:href="#sprite-torrent"></use></svg>', showServerSelector);  
        icon.addClass('jackett-servers-selector');  
        icon.hide();  
        Lampa.Listener.follow('activity', function(e) {  
            if (e.type === 'start') clearTimeout(bookmarksTimer);  
            addBookmarksButton(e);  
            if (e.type !== 'start') return;  
            var isTorrents = e.component === 'torrents';  
            icon[isTorrents ? 'show' : 'hide']();  
            if (!isTorrents) return;  
            var movie = e.object && e.object.movie;  
            var activeEl = document.querySelector('.activity--active');  
            if (activeEl) activeEl.classList.toggle('torrents--serial', !!(movie && movie.number_of_seasons));  
        });  
        document.head.insertAdjacentHTML('beforeend', '<style>.torrent-item__seeds span,.torrent-item__grabs span{font-weight:800;font-size:1.25em}.torrent-list .watched-history{display:none}.torrents--serial .torrent-list .watched-history{display:flex}</style>');  
    }  
    if (Lampa.Manifest && Lampa.Manifest.plugins) {  
        Lampa.Manifest.plugins = {  
            type: 'video',  
            name: 'Парсер',  
            subtitle: 'Смотреть торрент',  
            onContextMenu: function() {},  
            onContextLauch: function(object) {  
                Lampa.Activity.push({ component: 'torrents', search: object.title, movie: object, clarification: true });  
            }  
        };  
    }  
    if (window.appready) addHeaderButton();  
    else Lampa.Listener.follow('app', function(e) {  
        if (e.type === 'ready') addHeaderButton();  
    });  
})();

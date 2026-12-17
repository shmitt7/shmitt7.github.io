(function() {  
    if (window.cleanTweaks) return;  
    window.cleanTweaks = true;  
  
    // === Флаги отключения встроенных плагинов (НОВОЕ) ===  
    // Работают только если ваш плагин загружается РАНЬШЕ встроенных.  
    // Если плагин всё равно появляется — значит он загрузился первым, флаг не поможет.  
    window.plugin_shots_ready = true;      // шортсы (короткие видео) — у вас уже было  
    window.plugin_client_dnla = true;      // НОВОЕ: DLNA-клиент. Уберите, если транслируете на ТВ через DLNA  
    window.plugin_iptv_ready = true;       // НОВОЕ: IPTV. Уберите, если смотрите IPTV  
    window.plugin_record_ready = true;     // НОВОЕ: запись эфира/радио. Уберите, если пользуетесь записью  
    window.plugin_snow_ready = true;       // НОВОЕ: новогодний снег и гирлянда  
    window.plugin_halloween_ready = true;  // НОВОЕ: хэллоуинское оформление  
  
    Object.assign(window.lampa_settings || (window.lampa_settings = {}), {  
        torrents_use: true,  
        feed: false,  
        services: false,   // это также блокирует загрузку плагинов /plugin/sport и /plugin/tsarea с cub.red  
        lang_use: false,  
        white_use: false,  
        read_only: false,  
        demo: false  
        // iptv: true,    // НОВОЕ (опционально): не скачивать вообще /plugin/shots, /plugin/sport, /plugin/tsarea.  
                         // Раскомментируйте, если IPTV точно не нужен — тогда скрипты даже не загрузятся с сервера  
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
        friends: true,     // НОВОЕ: кнопка «Друзья» в шапке + рекомендации друзей в уведомлениях  
        kinopoisk: true    // НОВОЕ: кнопка «Смотреть на Кинопоиске» в карточках из списка CUB  
        // reactions: true,        // НОВОЕ (опционально): реакции в карточке и плеере  
        // discuss: true,          // НОВОЕ (опционально): обсуждения/комментарии CUB  
        // trailers: true,         // НОВОЕ (опционально): трейлеры в карточке  
        // install_proxy: true     // НОВОЕ (опционально): НЕ включайте, если нужен TMDB-прокси для ru/by  
    });  
  
    function hideItems() {  
        $('.menu .menu__item[data-action="catalog"],.menu .menu__item[data-action="relise"],.menu .menu__item[data-action="timetable"],.menu .menu__item[data-action="about"],.menu .menu__item[data-action="mytorrents"]').remove();  
        var editItem = $('.menu [data-action="edit"]').detach();  
        if (editItem.length) $('.menu .nosort:first .menu__list').append(editItem); // НОВОЕ: guard на случай, если пункт «Редактировать» отсутствует  
        var lastNosort = $('.menu .nosort:last');  
        lastNosort.prev('.menu__split').remove();  
        lastNosort.remove();  
    }  
  
    function run() {  
        document.head.insertAdjacentHTML('beforeend', '<style>.head .open--broadcast,.head .open--profile,.head .notice--icon{display:none!important}.button--options{display:none!important}</style>');  
        hideItems();  
        Lampa.Listener.follow('menu', function(event) {  
            if (event.type === 'end') hideItems();  
        });  
    }  
  
    if (window.appready) run();  
    else Lampa.Listener.follow('app', function(event) {  
        if (event.type === 'ready') run();  
    });  
})();    

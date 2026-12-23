(function () {  
    if (window.interfaceLampa) return;  
    window.interfaceLampa = true;  
    var menuCss = [  
        ':root{--fm-top:0px;--fm-bg:#262829;--fm-blur:none}',  
        'body.black--style{--fm-bg:#000}',  
        'body.glass--style{--fm-bg:rgba(0,0,0,.3);--fm-blur:blur(.8em)}',  
        'body.glass--style-opacity--medium{--fm-bg:rgba(20,20,20,.6);--fm-blur:blur(.5em)}',  
        'body.glass--style-opacity--blacked{--fm-bg:rgba(20,20,20,.9);--fm-blur:blur(.3em)}',  
        'body.iface-mod .wrap__left{position:fixed!important;margin-left:0!important;padding-top:0!important;height:auto!important;top:var(--fm-top)!important;left:1em!important;width:auto!important;min-width:15em!important;max-width:32em!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;transform:translate3d(calc(-100% - 2em),0,0)!important;overflow:hidden!important;contain:layout style!important;will-change:transform!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',  
        'body.iface-mod .wrap__left>.scroll{height:auto!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;overflow:hidden!important}',  
        'body.iface-mod .wrap__left .scroll--mask{-webkit-mask-image:none!important;mask-image:none!important}',  
        'body.iface-mod .wrap__left .scroll--mask .scroll__content{padding:0!important}',  
        'body.iface-mod .wrap__left .menu__list{padding-left:0!important}',  
        'body.iface-mod .wrap__left .menu__text{white-space:nowrap!important;padding-right:.6em!important}',  
        'body.iface-mod.menu--open .wrap__left{transform:translate3d(0,0,0)!important}',  
        'body.iface-mod.menu--open .wrap__content{transform:translate3d(0,0,0)!important}',  
        'body.iface-mod .wrap__left--hidden{visibility:visible!important}',  
        'body.iface-mod .settings__content,body.iface-mod .selectbox__content{top:.5em!important;bottom:.5em!important;height:auto!important;max-height:calc(100vh - 1em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',  
        'body.iface-mod.settings--open .settings__content,body.iface-mod.selectbox--open .selectbox__content{transform:translate3d(calc(-100% - .5em),0,0)!important}',  
        'body.iface-mod .settings__head,body.iface-mod .selectbox__head{flex-shrink:0!important}',  
        'body.iface-mod .settings__body,body.iface-mod .selectbox__body{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important}',  
        'body.iface-mod .settings__content .scroll,body.iface-mod .selectbox__content .scroll{flex:1 1 auto!important;min-height:0!important;height:auto!important}',  
        'body.iface-mod .settings__content .scroll--mask .scroll__content,body.iface-mod .selectbox__content .scroll--mask .scroll__content{padding-bottom:.5em!important}',  
        'body.iface-mod .modal__content{border:2px solid rgba(255,255,255,.25)!important;border-radius:1em!important}',  
        'body.iface-mod.black--style .modal__content{background:#000!important}'  
    ].join('');  
    var css = [  
        'body.iface-mod .card[data-list-card]{height:auto!important}',  
        'body.iface-mod .card[data-list-card] .card__view{margin-bottom:0!important}',  
        'body.iface-mod .card[data-list-card] .card__title{display:none!important}',  
        'body.iface-mod .card[data-list-card] .card__age{display:none!important}',  
        'body.iface-mod .card[data-list-card] .card__promo{display:none!important}',  
        'body.iface-mod .card[data-list-card] .card-watched{display:none!important}',  
        'body.iface-mod .card[data-list-card] .card__marker{display:none!important}',  
        'body.iface-mod .card[data-list-card] .card__view{background:#1a1a1a;border-radius:1em}',  
        'body.iface-mod .card[data-list-card] .card__icons{top:0.5em!important;left:auto!important;right:0.5em!important;justify-content:flex-end!important}',  
        'body.iface-mod .card[data-list-card] .card__icons-inner{background:none!important;border-radius:0!important;flex-direction:column!important}',  
        'body.iface-mod .card[data-list-card] .card__icons-inner>.card__icon{margin-bottom:0.2em}',  
        'body.iface-mod .card[data-list-card] .card__icon{filter:drop-shadow(0 1px 4px rgba(0,0,0,1)) drop-shadow(0 0 8px rgba(0,0,0,0.9))!important}',  
        'body.iface-mod .card__overlay{position:absolute;left:0;right:0;bottom:0;padding:0.3em 0.3em 0.15em 0.3em;background:rgb(40,40,40);border-radius:0.5em 0.5em 1em 1em;box-shadow:0 0.1em 0.2em rgba(0,0,0,0.4);z-index:1;pointer-events:none;display:flex;flex-direction:column}',  
        'body.iface-mod .card__overlay-title{font-size:1.3em;font-weight:600;line-height:1.2;color:#fff;overflow:hidden;margin-bottom:0.1em;display:-webkit-box;-webkit-line-clamp:2;line-clamp:2;-webkit-box-orient:vertical;word-break:normal;overflow-wrap:break-word;padding-bottom:0.08em}',  
        'body.iface-mod .card--wide .card__overlay-title{font-size:1.2em;-webkit-line-clamp:1;line-clamp:1}',  
        'body.iface-mod .card__status-row{display:flex;align-items:baseline;margin-bottom:0.1em;line-height:1;overflow:hidden;white-space:nowrap;min-width:0}',  
        'body.iface-mod .card__status-row:empty{display:none}',  
        'body.iface-mod .card__status-row .card__status{position:static!important;background:none!important;padding:0!important;font-size:0.9em!important;display:flex!important;align-items:baseline!important;pointer-events:none;white-space:nowrap}',  
        'body.iface-mod .card__status-row .card__status .tvs-icon{font-size:1.1em;margin-right:0.2em;flex-shrink:0}',  
        'body.iface-mod .card__status-row .card__status .tvs-text{font-size:0.9em;font-weight:500;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex-shrink:1;min-width:0}',  
        'body.iface-mod .card__badge{display:flex;flex-wrap:nowrap;align-items:center;line-height:1;width:100%;overflow:hidden}',  
        'body.iface-mod .card__badge-year{font-size:0.9em;line-height:1;color:#aaa;flex-shrink:0}',  
        'body.iface-mod .card__badge .card__type{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:0.4em;color:#aaa;line-height:1;font-size:0.9em;position:static!important;background:none!important;padding:0!important}',  
        'body.iface-mod .card__badge-right{display:flex;align-items:center;flex-shrink:0;margin-left:auto}',  
        'body.iface-mod .card__badge-right>*+*{margin-left:0.4em}',  
        'body.iface-mod .card__badge-right .card__quality{position:static!important;padding:0!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;border-radius:0!important}',  
        'body.iface-mod .card__badge-right .card__quality>div{display:inline}',  
        'body.iface-mod .card__badge-right .card__vote{position:static!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;padding:0!important;border-radius:0!important}',  
        'body.iface-mod .card[data-list-card] .card__status-row .card__status,body.iface-mod .card[data-list-card] .card__badge .card__type,body.iface-mod .card[data-list-card] .card__badge-right .card__quality,body.iface-mod .card[data-list-card] .card__badge-right .card__vote{visibility:visible!important}',  
        'body.iface-mod .card__status-row .card__status,body.iface-mod .card__badge .card__type,body.iface-mod .card__badge-right .card__quality,body.iface-mod .card__badge-right .card__vote{visibility:visible!important}'  
    ].join('');  
    var allGenres = {  
        28: 'Боевик', 12: 'Приключения', 16: 'Мультфильм', 35: 'Комедия',  
        80: 'Криминал', 99: 'Документальный', 18: 'Драма', 10751: 'Семейный',  
        14: 'Фэнтези', 36: 'История', 27: 'Ужасы', 10402: 'Музыка',  
        9648: 'Детектив', 10749: 'Мелодрама', 878: 'Фантастика',  
        10770: 'Телефильм', 53: 'Триллер', 10752: 'Военный', 37: 'Вестерн',  
        10759: 'Экшен и Приключения', 10762: 'Детский', 10763: 'Новости',  
        10764: 'Реалити-шоу', 10765: 'НФ и Фэнтези', 10766: 'Мыльная опера',  
        10767: 'Ток-шоу', 10768: 'Война и Политика'  
    };  
    var CACHE_LIFE = 1440;  
    var inFlight = {};  
    var intersectionObserver = null;  
    var mutationObserver = null;  
    var destroyed = false;  
    var started = false;  
    var request = new Lampa.Reguest();  
    function initFloatingMenu() {  
        if (!Lampa.Platform.screen('tv')) return;  
        if (!document.getElementById('floating-menu-plugin')) {  
            document.head.insertAdjacentHTML('beforeend', '<style id="floating-menu-plugin">' + menuCss + '</style>');  
        }  
        var headElement;  
        function update() {  
            if (!headElement || !headElement.isConnected) headElement = document.querySelector('.head');  
            var headHeight = headElement ? headElement.getBoundingClientRect().height : 0;  
            document.documentElement.style.setProperty('--fm-top', headHeight + 'px');  
        }  
        Lampa.Listener.follow('resize_end', update);  
        Lampa.Storage.listener.follow('change', function (e) {  
            if (e.name === 'interface_size') update();  
        });  
        update();  
    }  
    function relocateExisting(card) {  
        var statusRow = card.querySelector('.card__status-row');  
        var badge = card.querySelector('.card__badge');  
        var badgeRight = card.querySelector('.card__badge-right');  
        if (!statusRow || !badge || !badgeRight) return;  
        var status = card.querySelector('.card__status');  
        var type = card.querySelector('.card__type');  
        var quality = card.querySelector('.card__quality');  
        var vote = card.querySelector('.card__vote');  
        if (status && status.parentNode !== statusRow) statusRow.appendChild(status);  
        if (type && type.parentNode !== badge) badge.insertBefore(type, badgeRight);  
        if (quality && (quality.parentNode !== badgeRight || quality.nextSibling !== vote)) {  
            badgeRight.insertBefore(quality, vote && vote.parentNode === badgeRight ? vote : null);  
        }  
        if (vote && vote.parentNode !== badgeRight) badgeRight.appendChild(vote);  
    }  
    function getTitle(card) {  
        var data = card.card_data || {};  
        var titleEl = card.querySelector('.card__title');  
        return data.title || data.name || (titleEl ? titleEl.textContent : '') || '';  
    }  
    function getYear(card) {  
        var data = card.card_data || {};  
        var year = ((data.release_date || data.first_air_date || data.release_year || '') + '').slice(0, 4);  
        if (!year) {  
            var ageEl = card.querySelector('.card__age');  
            if (ageEl) year = (ageEl.textContent.match(/\d{4}/) || [''])[0];  
        }  
        return year;  
    }  
    function processOverlay(card) {  
        if (destroyed) return;  
        var view = card.querySelector('.card__view');  
        if (!view || view.querySelector('.card__overlay')) return;  
        var overlay = document.createElement('div');  
        overlay.className = 'card__overlay';  
        var overlayTitle = document.createElement('div');  
        overlayTitle.className = 'card__overlay-title';  
        var statusRow = document.createElement('div');  
        statusRow.className = 'card__status-row';  
        var badge = document.createElement('div');  
        badge.className = 'card__badge';  
        var year = getYear(card);  
        if (year) {  
            var yearEl = document.createElement('span');  
            yearEl.className = 'card__badge-year';  
            yearEl.textContent = year;  
            badge.appendChild(yearEl);  
        }  
        var badgeRight = document.createElement('div');  
        badgeRight.className = 'card__badge-right';  
        badge.appendChild(badgeRight);  
        overlay.appendChild(overlayTitle);  
        overlay.appendChild(statusRow);  
        overlay.appendChild(badge);  
        view.appendChild(overlay);  
        var title = getTitle(card);  
        if (title) overlayTitle.textContent = title;  
        else overlayTitle.style.display = 'none';  
        relocateExisting(card);  
    }  
    function getLabel(d) {  
        if (!d || d.profile_path !== undefined || d.known_for_department) return '';  
        var isTv = !!(d.name || d.original_name);  
        var ids = Array.isArray(d.genres)  
            ? d.genres.map(function (g) { return (g && typeof g === 'object') ? g.id : g; })  
            : (d.genre_ids || []);  
        var isAnimation = ids.indexOf(16) !== -1;  
        if (isAnimation && d.original_language === 'ja') return 'Аниме';  
        if (ids.indexOf(10763) !== -1) return 'Новости';  
        if (ids.indexOf(10767) !== -1) return 'Ток-шоу';  
        if (ids.indexOf(10764) !== -1) return 'Реалити-шоу';  
        if (ids.indexOf(99) !== -1) return 'Документальный';  
        if (ids.indexOf(10766) !== -1) return 'Мыльная опера';  
        if (isAnimation) return isTv ? 'Мультсериал' : 'Мультфильм';  
        return allGenres[ids[0]] || (isTv ? 'Сериал' : 'Фильм');  
    }  
    function processLabel(card) {  
        if (destroyed || !card.card_data) return;  
        [].forEach.call(card.querySelectorAll('.card__type'), function (el) {  
            if (el.textContent === 'TV') el.parentNode.removeChild(el);  
        });  
        if (card.querySelector('.card__type')) return;  
        var view = card.querySelector('.card__view');  
        if (!view) return;  
        var label = getLabel(card.card_data);  
        if (!label) return;  
        var el = document.createElement('div');  
        el.className = 'card__type';  
        el.textContent = label;  
        var badge = card.querySelector('.card__badge');  
        var badgeRight = card.querySelector('.card__badge-right');  
        if (badge && badgeRight) badge.insertBefore(el, badgeRight);  
        else view.appendChild(el);  
    }  
    function daysUntil(dateStr) {  
        if (!dateStr) return -1;  
        var today = new Date();  
        today.setHours(0, 0, 0, 0);  
        var time = Lampa.Utils.parseToDate(dateStr).getTime();  
        if (isNaN(time)) return -1;  
        return Math.round((time - today.getTime()) / 86400000);  
    }  
    function formatDateLabel(dateStr, prefix) {  
        if (!dateStr) return prefix ? 'Премьера' : null;  
        var parts = dateStr.split('-');  
        if (parts.length === 1 && parts[0].length === 4) return prefix + parts[0];  
        if (parts.length === 2) return prefix + parts[1] + '.' + parts[0].slice(2);  
        var days = daysUntil(dateStr);  
        if (days <= 0) return prefix ? prefix + parts[2] + '.' + parts[1] + '.' + parts[0].slice(2) : null;  
        if (days <= 30) return prefix + days + 'дн.';  
        return prefix + parts[2] + '.' + parts[1] + '.' + parts[0].slice(2);  
    }  
    function nextEpisodeSuffix(next) {  
        if (!next || !next.air_date) return '';  
        var parts = next.air_date.split('-');  
        if (parts.length === 1 && parts[0].length === 4) return ' | ' + parts[0];  
        if (parts.length === 2) return ' | ' + parts[1] + '.' + parts[0].slice(2);  
        var days = daysUntil(next.air_date);  
        if (days < 0) return '';  
        if (days <= 30) return ' | ' + days + 'дн.';  
        return ' | ' + parts[2] + '.' + parts[1] + '.' + parts[0].slice(2);  
    }  
    function buildEpisodeText(info) {  
        var last = info.last_episode_to_air;  
        var next = info.next_episode_to_air;  
        var seasons = info.seasons || [];  
        if (!last && seasons.length) {  
            var today = new Date();  
            today.setHours(0, 0, 0, 0);  
            var lastSeason = null;  
            var i;  
            for (i = 0; i < seasons.length; i++) {  
                var s = seasons[i];  
                if (s.season_number > 0 && s.episode_count > 0 && s.air_date) {  
                    var t = Lampa.Utils.parseToDate(s.air_date).getTime();  
                    if (!isNaN(t) && t <= today.getTime() && (!lastSeason || s.season_number > lastSeason.season_number)) {  
                        lastSeason = s;  
                    }  
                }  
            }  
            if (!lastSeason) {  
                for (i = 0; i < seasons.length; i++) {  
                    var s2 = seasons[i];  
                    if (s2.season_number > 0 && s2.episode_count > 0 && (!lastSeason || s2.season_number > lastSeason.season_number)) {  
                        lastSeason = s2;  
                    }  
                }  
            }  
            if (lastSeason) last = { season_number: lastSeason.season_number, episode_number: lastSeason.episode_count };  
        }  
        if (!last) return null;  
        var currentSeason = last.season_number;  
        var airedTotal = 0;  
        for (var k = 0; k < seasons.length; k++) {  
            var season = seasons[k];  
            if (season.season_number > 0 && season.season_number < currentSeason) airedTotal += season.episode_count;  
        }  
        airedTotal += last.episode_number;  
        var seasonPart = 'S' + currentSeason;  
        var episodePart = 'E' + airedTotal;  
        if (next) {  
            var totalEpisodes = info.number_of_episodes;  
            if (next.season_number > currentSeason) {  
                seasonPart += '/S' + next.season_number;  
                if (totalEpisodes && totalEpisodes > airedTotal) episodePart += '/E' + totalEpisodes;  
            } else if (next.season_number === currentSeason && totalEpisodes && totalEpisodes > airedTotal) {  
                episodePart += '/E' + totalEpisodes;  
            }  
        }  
        return seasonPart + ':' + episodePart + nextEpisodeSuffix(next);  
    }  
    function getTVLabelInfo(info) {  
        var next = info.next_episode_to_air;  
        var status = info.status;  
        var episodeText = buildEpisodeText(info);  
        var notAiredYet = info.first_air_date && daysUntil(info.first_air_date) > 0;  
        var year = (info.first_air_date || '').split('-')[0];  
        if (!episodeText || notAiredYet) {  
            if (status === 'Returning Series' || (notAiredYet && status === 'In Production')) {  
                if (notAiredYet && info.first_air_date) return { text: formatDateLabel(info.first_air_date, 'Премьера '), icon: '✦', color: '#E040FB' };  
                var dateLabel = formatDateLabel(info.first_air_date, '');  
                return { text: dateLabel || 'Онгоинг', icon: '▶', color: '#00E676' };  
            }  
            if (status === 'In Production') {  
                if (!info.first_air_date) return { text: 'В производстве', icon: '❱', color: '#E040FB' };  
                return { text: formatDateLabel(info.first_air_date, 'Премьера '), icon: '✦', color: '#E040FB' };  
            }  
            if (status === 'Planned') return { text: 'Запланировано' + (year ? ' ' + year : ''), icon: '❱', color: '#E040FB' };  
            if (status === 'Ended') return { text: 'Завершён', icon: '✔', color: '#FFD740' };  
            if (status === 'Canceled') return { text: 'Отменён', icon: '✘', color: '#FF5252' };  
            if (status === 'Pilot') return { text: 'Пилот', icon: '✔', color: '#FFD740' };  
            return null;  
        }  
        if (status === 'Returning Series' || status === 'In Production') {  
            var nextDays = (next && next.air_date) ? daysUntil(next.air_date) : 999;  
            if (nextDays >= 0 && nextDays <= 8) return { text: episodeText, icon: '▶', color: '#00E676' };  
            return { text: episodeText, icon: '⏯︎', color: '#40C4FF' };  
        }  
        if (status === 'Ended') return { text: episodeText, icon: '✔', color: '#FFD740' };  
        if (status === 'Canceled') return { text: episodeText, icon: '✘', color: '#FF5252' };  
        if (status === 'Pilot') return { text: 'Пилот', icon: '✔', color: '#FFD740' };  
        if (status === 'Planned') return { text: 'Запланировано' + (year ? ' ' + year : ''), icon: '❱', color: '#E040FB' };  
        return { text: episodeText, icon: '⏯︎', color: '#40C4FF' };  
    }  
    function getMovieLabelInfo(info) {  
        var status = info.status;  
        var releaseDate = info.release_date;  
        var year = (releaseDate || '').split('-')[0];  
        if (status === 'Rumored') return { text: 'По слухам' + (year ? ' ' + year : ''), icon: '❱', color: '#E040FB' };  
        if (status === 'Planned') return { text: 'Запланировано' + (year ? ' ' + year : ''), icon: '❱', color: '#E040FB' };  
        if (status === 'In Production' || status === 'Post Production') {  
            if (!releaseDate) return { text: 'В производстве', icon: '❱', color: '#E040FB' };  
            return { text: formatDateLabel(releaseDate, 'Премьера '), icon: '✦', color: '#E040FB' };  
        }  
        if (status === 'Canceled') return { text: 'Отменён', icon: '✘', color: '#FF5252' };  
        return null;  
    }  
    function renderStatusLabel(cardElem, labelInfo) {  
        if (destroyed) return;  
        var viewElem = cardElem.querySelector('.card__view');  
        if (!viewElem) return;  
        var label = document.createElement('div');  
        label.className = 'card__status';  
        var iconSpan = document.createElement('span');  
        iconSpan.className = 'tvs-icon';  
        iconSpan.style.color = labelInfo.color;  
        iconSpan.textContent = labelInfo.icon;  
        var textSpan = document.createElement('span');  
        textSpan.className = 'tvs-text';  
        textSpan.textContent = labelInfo.text;  
        label.appendChild(iconSpan);  
        label.appendChild(textSpan);  
        var statusRow = cardElem.querySelector('.card__status-row');  
        if (statusRow) statusRow.appendChild(label);  
        else viewElem.appendChild(label);  
    }  
    function applyLabel(cardElem, info, isTV) {  
        if (destroyed || cardElem._tvsDone) return;  
        cardElem._tvsDone = true;  
        if (!info || !cardElem.card_data || cardElem.card_data.id !== info.id) return;  
        var labelInfo = isTV ? getTVLabelInfo(info) : getMovieLabelInfo(info);  
        if (!labelInfo || !labelInfo.text) return;  
        renderStatusLabel(cardElem, labelInfo);  
    }  
    function isPersonCard(data) {  
        return !!(data.known_for_department !== undefined || (data.profile_path && !data.poster_path && !data.backdrop_path));  
    }  
    function loadCardStatus(cardElem, data) {  
        if (destroyed || cardElem._tvsDone) return;  
        if (isPersonCard(data)) { cardElem._tvsDone = true; return; }  
        var isTV = !!(data.original_name || data.first_air_date);  
        var canRequest = isTV || data.release_date || data.original_title;  
        if (!canRequest) { cardElem._tvsDone = true; return; }  
        var cacheKey = (isTV ? 'tv' : 'movie') + '_' + data.id;  
        if (inFlight[cacheKey]) {  
            inFlight[cacheKey].push(cardElem);  
            return;  
        }  
        inFlight[cacheKey] = [cardElem];  
        request.silent(  
            Lampa.TMDB.api((isTV ? 'tv/' : 'movie/') + data.id + '?api_key=' + Lampa.TMDB.key()),  
            function (resp) {  
                var queue = inFlight[cacheKey] || [];  
                delete inFlight[cacheKey];  
                for (var i = 0; i < queue.length; i++) applyLabel(queue[i], resp, isTV);  
            },  
            function () {  
                var queue = inFlight[cacheKey] || [];  
                delete inFlight[cacheKey];  
                for (var i = 0; i < queue.length; i++) queue[i]._tvsDone = true;  
            },  
            false,  
            { cache: { life: CACHE_LIFE }, timeout: 10000 }  
        );  
    }  
    function handleCard(card) {  
        if (destroyed || card._tvsAttached) return;  
        card._tvsAttached = true;  
        processLabel(card);  
        if (intersectionObserver) intersectionObserver.observe(card);  
        else if (card.card_data) loadCardStatus(card, card.card_data);  
        if (card.getAttribute('data-list-card')) return;  
        card.setAttribute('data-list-card', '1');  
        processOverlay(card);  
    }  
    function findParentCard(node) {  
        var el = node.parentNode;  
        while (el && el !== document.body) {  
            if (el.classList && el.classList.contains('card')) return el;  
            el = el.parentNode;  
        }  
        return null;  
    }  
    function initCards() {  
        if (destroyed) return;  
        if (typeof IntersectionObserver !== 'undefined' && !intersectionObserver) {  
            intersectionObserver = new IntersectionObserver(function (entries) {  
                if (destroyed) return;  
                for (var i = 0; i < entries.length; i++) {  
                    var entry = entries[i];  
                    if (!entry.isIntersecting) continue;  
                    var cardElem = entry.target;  
                    intersectionObserver.unobserve(cardElem);  
                    if (cardElem.card_data) loadCardStatus(cardElem, cardElem.card_data);  
                }  
            }, { threshold: 0.1, rootMargin: '200px' });  
        }  
        if (!mutationObserver) {  
            mutationObserver = new MutationObserver(function (mutations) {  
                if (destroyed) return;  
                for (var i = 0; i < mutations.length; i++) {  
                    var addedNodes = mutations[i].addedNodes;  
                    for (var j = 0; j < addedNodes.length; j++) {  
                        var node = addedNodes[j];  
                        if (node.nodeType !== 1) continue;  
                        if (node.classList && node.classList.contains('card')) {  
                            handleCard(node);  
                        } else {  
                            var parentCard = findParentCard(node);  
                            if (parentCard && parentCard.getAttribute('data-list-card')) relocateExisting(parentCard);  
                        }  
                        if (node.querySelectorAll) [].forEach.call(node.querySelectorAll('.card'), handleCard);  
                    }  
                }  
            });  
        }  
        mutationObserver.observe(document.body, { childList: true, subtree: true });  
        [].forEach.call(document.querySelectorAll('.card'), handleCard);  
    }  
    function destroyCards() {  
        destroyed = true;  
        started = false;  
        inFlight = {};  
        if (mutationObserver) { mutationObserver.disconnect(); mutationObserver = null; }  
        if (intersectionObserver) { intersectionObserver.disconnect(); intersectionObserver = null; }  
        document.body.classList.remove('iface-mod');  
        var styleCards = document.getElementById('floating-cards-plugin');  
        if (styleCards) styleCards.parentNode.removeChild(styleCards);  
        var styleMenu = document.getElementById('floating-menu-plugin');  
        if (styleMenu) styleMenu.parentNode.removeChild(styleMenu);  
        document.documentElement.style.removeProperty('--fm-top');  
        [].forEach.call(document.querySelectorAll('.card__overlay'), function (el) { el.parentNode.removeChild(el); });  
        [].forEach.call(document.querySelectorAll('.card[data-list-card]'), function (el) { el.removeAttribute('data-list-card'); });  
    }  
    function start() {  
        if (started) return;  
        started = true;  
        destroyed = false;  
        document.body.classList.add('iface-mod');  
        if (!document.getElementById('floating-cards-plugin')) {  
            document.head.insertAdjacentHTML('beforeend', '<style id="floating-cards-plugin">' + css + '</style>');  
        }  
        initFloatingMenu();  
        initCards();  
    }  
    Lampa.Listener.follow('app', function (e) {  
        if (e.type === 'ready') start();  
        if (e.type === 'destroy') destroyCards();  
    });  
    if (window.appready) start();  
})();

(function () {  
    if (window.interfaceLampa) return;  
    window.interfaceLampa = true;  
    var menuCss = [  
        ':root{--fm-top:0px;--fm-bg:#262829;--fm-blur:none}',  
        'body.black--style{--fm-bg:#000}',  
        'body.glass--style{--fm-bg:rgba(0,0,0,.3);--fm-blur:blur(.8em)}',  
        'body.glass--style-opacity--medium{--fm-bg:rgba(20,20,20,.6);--fm-blur:blur(.5em)}',  
        'body.glass--style-opacity--blacked{--fm-bg:rgba(20,20,20,.9);--fm-blur:blur(.3em)}',  
        '.wrap__left{position:fixed!important;margin-left:0!important;padding-top:0!important;height:auto!important;top:var(--fm-top)!important;left:1em!important;width:auto!important;min-width:15em!important;max-width:32em!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;transform:translate3d(calc(-100% - 2em),0,0)!important;overflow:hidden!important;contain:layout style!important;will-change:transform!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',  
        '.wrap__left>.scroll{height:auto!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;overflow:hidden!important}',  
        '.wrap__left .scroll--mask{-webkit-mask-image:none!important;mask-image:none!important}',  
        '.wrap__left .scroll--mask .scroll__content{padding:0!important}',  
        '.wrap__left .menu__list{padding-left:0!important}',  
        '.wrap__left .menu__text{white-space:nowrap!important;padding-right:.6em!important}',  
        'body.menu--open .wrap__left{transform:translate3d(0,0,0)!important}',  
        'body.menu--open .wrap__content{transform:translate3d(0,0,0)!important}',  
        '.wrap__left--hidden{visibility:visible!important}',  
        '.settings__content,.selectbox__content{top:.5em!important;bottom:.5em!important;height:auto!important;max-height:calc(100vh - 1em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',  
        'body.settings--open .settings__content,body.selectbox--open .selectbox__content{transform:translate3d(calc(-100% - .5em),0,0)!important}',  
        '.settings__head,.selectbox__head{flex-shrink:0!important}',  
        '.settings__body,.selectbox__body{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important}',  
        '.settings__content .scroll,.selectbox__content .scroll{flex:1 1 auto!important;min-height:0!important;height:auto!important}',  
        '.settings__content .scroll--mask .scroll__content,.selectbox__content .scroll--mask .scroll__content{padding-bottom:.5em!important}',  
        '.modal__content{border:2px solid rgba(255,255,255,.25)!important;border-radius:1em!important}',  
        'body.black--style .modal__content{background:#000!important}'  
    ].join('');  
    var css = [  
        '.card[data-list-card]{height:auto!important}',  
        '.card[data-list-card] .card__view{margin-bottom:0!important}',  
        '.card[data-list-card] .card__title{display:none!important}',  
        '.card[data-list-card] .card__age{display:none!important}',  
        '.card[data-list-card] .card__promo{display:none!important}',  
        '.card[data-list-card] .card-watched{display:none!important}',  
        '.card[data-list-card] .card__marker{display:none!important}',  
        '.card__view{background:#1a1a1a;border-radius:1em}',  
        '.card__icons{top:0.5em!important;left:auto!important;right:0.5em!important;justify-content:flex-end!important}',  
        '.card__icons-inner{background:none!important;border-radius:0!important;flex-direction:column!important}',  
        '.card__icons-inner>.card__icon{margin-bottom:0.2em}',  
        '.card__icon{filter:drop-shadow(0 1px 4px rgba(0,0,0,1)) drop-shadow(0 0 8px rgba(0,0,0,0.9))!important}',  
        '.card__overlay{position:absolute;left:0;right:0;bottom:0;padding:0.3em 0.3em 0.15em 0.3em;background:rgb(40,40,40);border-radius:0.5em 0.5em 1em 1em;box-shadow:0 0.1em 0.2em rgba(0,0,0,0.4);z-index:1;pointer-events:none;display:flex;flex-direction:column}',  
        '.card__overlay-title{font-size:1.3em;font-weight:600;line-height:1.2;color:#fff;overflow:hidden;margin-bottom:0.1em;max-height:2.6em;word-break:normal;overflow-wrap:break-word;padding-bottom:0.08em}',  
        '.card--wide .card__overlay-title{font-size:1.2em}',  
        '.card__status-row{display:flex;align-items:baseline;margin-bottom:0.1em;line-height:1;overflow:hidden;white-space:nowrap;min-width:0}',  
        '.card__status-row:empty{display:none}',  
        '.card__status-row .card__status{position:static!important;left:auto!important;top:auto!important;bottom:auto!important;background:none!important;padding:0!important;border-radius:0!important;font-size:0.9em!important;display:flex!important;align-items:baseline!important;pointer-events:none;white-space:nowrap}',  
        '.card__status-row .card__status .tvs-icon{font-size:1.1em;margin-right:0.2em;flex-shrink:0}',  
        '.card__status-row .card__status .tvs-text{font-size:0.9em;font-weight:500;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex-shrink:1;min-width:0}',  
        '.card__badge{display:flex;flex-wrap:nowrap;align-items:center;line-height:1;width:100%;overflow:hidden;margin-top:auto}',  
        '.card__badge-year{font-size:0.9em;line-height:1;color:#aaa;flex-shrink:0}',  
        '.card__badge-genre,.card__badge .card__type{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:0.4em;color:#aaa;line-height:1;font-size:0.9em}',  
        '.card__badge-year+.card__badge-genre::before,.card__badge-year+.card__type::before{content:none}',  
        '.card__badge .card__type{position:static!important;top:auto!important;left:auto!important;background:none!important;padding:0!important;border-radius:0!important;font-size:0.9em!important;line-height:1!important;color:#aaa!important}',  
        '.card__badge-right{display:flex;align-items:center;flex-shrink:0;margin-left:auto}',  
        '.card__badge-right>*+*{margin-left:0.4em}',  
        '.card__badge-right .card__quality{position:static!important;left:auto!important;bottom:auto!important;padding:0!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;border-radius:0!important}',  
        '.card__badge-right .card__quality>div{display:inline}',  
        '.card__badge-right .card__vote{position:static!important;right:auto!important;bottom:auto!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;padding:0!important;border-radius:0!important}',  
        '.card__status,.card__type,.card__quality,.card__vote{visibility:hidden!important}',  
        '.card__status-row .card__status,.card__badge .card__type,.card__badge-right .card__quality,.card__badge-right .card__vote{visibility:visible!important}',  
        '.card__type--movie{background:#1565C0!important;color:#fff!important}',  
        '.card__status{position:absolute;left:-0.8em;top:3.5em;padding:0.4em 0.4em;background:rgba(0,0,0,0.8);border-radius:0.3em;font-size:0.8em;display:flex;align-items:baseline;line-height:1;z-index:1;pointer-events:none;white-space:nowrap}',  
        '.card__status .tvs-icon{font-size:1.2em;margin-right:0.3em;transform:translateY(0.05em)}',  
        '.card__status .tvs-text{font-size:1em;font-weight:600;color:#ffffff;letter-spacing:0.03em;line-height:1}'  
    ].join('');  
    var BATCH_DELAY = 30;  
    var WAIT_TICK = 250;  
    var WAIT_TIMEOUT = 10000;  
    var CACHE_LIMIT = 200;  
    var CACHE_LIFE = 1440;  
    var allGenres = {  
        28: 'Боевик', 12: 'Приключения', 35: 'Комедия', 80: 'Криминал',  
        18: 'Драма', 10751: 'Семейный', 14: 'Фэнтези', 36: 'История',  
        27: 'Ужасы', 10402: 'Музыка', 9648: 'Детектив', 10749: 'Мелодрама',  
        878: 'Фантастика', 10770: 'Телефильм', 53: 'Триллер', 10752: 'Военный',  
        37: 'Вестерн', 10759: 'Экшен', 10762: 'Детский',  
        10765: 'НФ и Фэнтези', 10768: 'Война и Политика'  
    };  
    function LRUCache(limit) {  
        this.limit = limit;  
        this.map = new Map();  
    }  
    LRUCache.prototype.has = function (key) {  
        return this.map.has(key);  
    };  
    LRUCache.prototype.get = function (key) {  
        if (!this.map.has(key)) return undefined;  
        var val = this.map.get(key);  
        this.map.delete(key);  
        this.map.set(key, val);  
        return val;  
    };  
    LRUCache.prototype.set = function (key, val) {  
        if (this.map.has(key)) this.map.delete(key);  
        this.map.set(key, val);  
        if (this.map.size > this.limit) {  
            this.map.delete(this.map.keys().next().value);  
        }  
    };  
    var statusCache = new LRUCache(CACHE_LIMIT);  
    var inFlight = {};  
    var pendingCards = [];  
    var pendingTimer = null;  
    var waitingCards = [];  
    var waitingTimer = null;  
    var intersectionObserver = null;  
    var mutationObserver = null;  
    var destroyed = false;  
    var started = false;  
    var listenerRefs = [];  
    function regListener(emitter, name, handler) {  
        if (!emitter || typeof emitter.follow !== 'function') return;  
        emitter.follow(name, handler);  
        listenerRefs.push({ emitter: emitter, name: name, handler: handler });  
    }  
    function clearListeners() {  
        for (var i = 0; i < listenerRefs.length; i++) {  
            var ref = listenerRefs[i];  
            try {  
                if (ref.emitter && typeof ref.emitter.remove === 'function') {  
                    ref.emitter.remove(ref.name, ref.handler);  
                }  
            } catch (e) {}  
        }  
        listenerRefs = [];  
    }  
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
        function lockSetting(name) {  
            if (Lampa.Storage.get(name)) Lampa.Storage.set(name, false);  
        }  
        lockSetting('menu_always');  
        lockSetting('light_version');  
        regListener(Lampa.Settings.listener, 'open', function (e) {  
            if (!e.body) return;  
            e.body.find('[data-name="menu_always"],[data-name="light_version"]').remove();  
        });  
        regListener(Lampa.Listener, 'resize_end', function () { update(); });  
        regListener(Lampa.Storage.listener, 'change', function (e) {  
            if (e.name === 'interface_size') update();  
            if ((e.name === 'menu_always' || e.name === 'light_version') && e.value) {  
                Lampa.Storage.set(e.name, false);  
            }  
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
    function clampTitle(el, title, attempt) {  
        if (destroyed || !el.isConnected) return;  
        attempt = attempt || 0;  
        el.textContent = title;  
        // если элемент ещё не отрисован — повторить на следующем кадре  
        if (!el.clientHeight && attempt < 5) {  
            requestAnimationFrame(function () { clampTitle(el, title, attempt + 1); });  
            return;  
        }  
        if (el.scrollHeight <= el.clientHeight + 2) return;  
        // режем по одному символу с конца, пока не влезет в две строки  
        var t = title;  
        var guard = title.length;  
        while (t.length && guard-- > 0) {  
            t = t.slice(0, -1);  
            el.textContent = t;  
            if (el.scrollHeight <= el.clientHeight + 2) return;  
        }  
        el.textContent = '';  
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
        var frag = document.createDocumentFragment();  
        frag.appendChild(overlayTitle);  
        frag.appendChild(statusRow);  
        frag.appendChild(badge);  
        overlay.appendChild(frag);  
        view.appendChild(overlay);  
        var title = getTitle(card);  
        if (title) clampTitle(overlayTitle, title);  
        else overlayTitle.style.display = 'none';  
        relocateExisting(card);  
    }  
    function getLabel(d) {  
        if (!d || d.profile_path !== undefined || d.known_for_department) return '';  
        var isTv = !!d.name;  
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
        el.className = 'card__type ' + (card.card_data.name ? 'card__type--tv' : 'card__type--movie');  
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
    function formatDateLabel(dateStr) {  
        if (!dateStr) return null;  
        var parts = dateStr.split('-');  
        if (parts.length === 1 && parts[0].length === 4) return parts[0];  
        if (parts.length === 2) return parts[1] + '.' + parts[0].slice(2);  
        var days = daysUntil(dateStr);  
        if (days <= 0) return null;  
        if (days <= 30) return 'Премьера ' + days + 'дн.';  
        return parts[2] + '.' + parts[1] + '.' + parts[0].slice(2);  
    }  
    function formatPremiereLabel(dateStr) {  
        if (!dateStr) return 'Премьера';  
        var parts = dateStr.split('-');  
        if (parts.length === 1 && parts[0].length === 4) return 'Премьера ' + parts[0];  
        if (parts.length === 2) return 'Премьера ' + parts[1] + '.' + parts[0].slice(2);  
        var days = daysUntil(dateStr);  
        if (days > 0 && days <= 30) return 'Премьера ' + days + 'дн.';  
        return 'Премьера ' + parts[2] + '.' + parts[1] + '.' + parts[0].slice(2);  
    }  
    function formatYearLabel(dateStr) {  
        if (!dateStr) return null;  
        return dateStr.split('-')[0];  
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
            for (var i = 0; i < seasons.length; i++) {  
                var s = seasons[i];  
                if (s.season_number > 0 && s.episode_count > 0 && s.air_date) {  
                    var t = Lampa.Utils.parseToDate(s.air_date).getTime();  
                    if (!isNaN(t) && t <= today.getTime() &&  
                        (!lastSeason || s.season_number > lastSeason.season_number)) {  
                        lastSeason = s;  
                    }  
                }  
            }  
            if (!lastSeason) {  
                for (var j = 0; j < seasons.length; j++) {  
                    var s2 = seasons[j];  
                    if (s2.season_number > 0 && s2.episode_count > 0 &&  
                        (!lastSeason || s2.season_number > lastSeason.season_number)) {  
                        lastSeason = s2;  
                    }  
                }  
            }  
            if (lastSeason) {  
                last = { season_number: lastSeason.season_number, episode_number: lastSeason.episode_count };  
            }  
        }  
        if (!last) return null;  
        var currentSeason = last.season_number;  
        var airedTotal = 0;  
        for (var k = 0; k < seasons.length; k++) {  
            var season = seasons[k];  
            if (season.season_number > 0 && season.season_number < currentSeason) {  
                airedTotal += season.episode_count;  
            }  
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
        if (!episodeText || notAiredYet) {  
            if (status === 'Returning Series' || (notAiredYet && status === 'In Production')) {  
                if (notAiredYet && info.first_air_date) {  
                    return { text: formatPremiereLabel(info.first_air_date), icon: '✦', color: '#E040FB' };  
                }  
                var dateLabel = formatDateLabel(info.first_air_date);  
                return { text: dateLabel || 'Онгоинг', icon: '▶', color: '#00E676' };  
            }  
            if (status === 'In Production') {  
                if (!info.first_air_date) return { text: 'В производстве', icon: '❱', color: '#E040FB' };  
                return { text: formatPremiereLabel(info.first_air_date), icon: '✦', color: '#E040FB' };  
            }  
            if (status === 'Planned') {  
                var year = formatYearLabel(info.first_air_date);  
                return { text: 'Запланировано' + (year ? ' ' + year : ''), icon: '❱', color: '#E040FB' };  
            }  
            if (status === 'Ended') return { text: 'Завершён', icon: '✔', color: '#FFD740' };  
            if (status === 'Canceled') return { text: 'Отменён', icon: '✘', color: '#FF5252' };  
            if (status === 'Pilot') return { text: 'Пилот', icon: '✔', color: '#FFD740' };  
            return null;  
        }  
        if (status === 'Returning Series' || status === 'In Production') {  
            var nextDays = (next && next.air_date) ? daysUntil(next.air_date) : 999;  
            if (nextDays >= 0 && nextDays <= 8) {  
                return { text: episodeText, icon: '▶', color: '#00E676' };  
            }  
            return { text: episodeText, icon: '⏯︎', color: '#40C4FF' };  
        }  
        if (status === 'Ended') return { text: episodeText, icon: '✔', color: '#FFD740' };  
        if (status === 'Canceled') return { text: episodeText, icon: '✘', color: '#FF5252' };  
        if (status === 'Pilot') return { text: 'Пилот', icon: '✔', color: '#FFD740' };  
        if (status === 'Planned') {  
            var year2 = formatYearLabel(info.first_air_date);  
            return { text: 'Запланировано' + (year2 ? ' ' + year2 : ''), icon: '❱', color: '#E040FB' };  
        }  
        return { text: episodeText, icon: '⏯︎', color: '#40C4FF' };  
    }  
    function getMovieLabelInfo(info) {  
        var status = info.status;  
        var releaseDate = info.release_date;  
        if (status === 'Rumored') {  
            var year = formatYearLabel(releaseDate);  
            return { text: 'По слухам' + (year ? ' ' + year : ''), icon: '❱', color: '#E040FB' };  
        }  
        if (status === 'Planned') {  
            var year2 = formatYearLabel(releaseDate);  
            return { text: 'Запланировано' + (year2 ? ' ' + year2 : ''), icon: '❱', color: '#E040FB' };  
        }  
        if (status === 'In Production' || status === 'Post Production') {  
            if (!releaseDate) return { text: 'В производстве', icon: '❱', color: '#E040FB' };  
            return { text: formatPremiereLabel(releaseDate), icon: '✦', color: '#E040FB' };  
        }  
        if (status === 'Released') return null;  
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
        if (!cardElem.card_data || cardElem.card_data.id !== info.id) return;  
        cardElem._tvsDone = true;  
        var labelInfo = isTV ? getTVLabelInfo(info) : getMovieLabelInfo(info);  
        var cacheKey = (isTV ? 'tv' : 'movie') + '_' + info.id;  
        statusCache.set(cacheKey, labelInfo || null);  
        if (!labelInfo || !labelInfo.text) return;  
        renderStatusLabel(cardElem, labelInfo);  
    }  
    function isPersonCard(data) {  
        return !!(data.known_for_department !== undefined ||  
            (data.profile_path && !data.poster_path && !data.backdrop_path));  
    }  
    function flushInFlight(cacheKey, resp, isTV) {  
        var queue = inFlight[cacheKey];  
        delete inFlight[cacheKey];  
        if (!queue) return;  
        for (var i = 0; i < queue.length; i++) {  
            var cardElem = queue[i];  
            if (destroyed || !resp || !resp.id) continue;  
            applyLabel(cardElem, resp, isTV);  
        }  
    }  
    function loadCardStatus(cardElem, data) {  
        if (destroyed || cardElem._tvsDone) return;  
        if (isPersonCard(data)) { cardElem._tvsDone = true; return; }  
        var isTV = !!(data.original_name || data.first_air_date);  
        var cacheKey = (isTV ? 'tv' : 'movie') + '_' + data.id;  
        if (statusCache.has(cacheKey)) {  
            cardElem._tvsDone = true;  
            var cached = statusCache.get(cacheKey);  
            if (cached && cached.text) renderStatusLabel(cardElem, cached);  
            return;  
        }  
        var canRequest = isTV || data.release_date || data.original_title;  
        if (!canRequest) { cardElem._tvsDone = true; return; }  
        if (inFlight[cacheKey]) {  
            inFlight[cacheKey].push(cardElem);  
            return;  
        }  
        inFlight[cacheKey] = [cardElem];  
        new Lampa.Reguest().silent(  
            Lampa.TMDB.api((isTV ? 'tv/' : 'movie/') + data.id + '?api_key=' + Lampa.TMDB.key()),  
            function (resp) {  
                flushInFlight(cacheKey, resp, isTV);  
            },  
            function () {  
                flushInFlight(cacheKey, null, isTV);  
            },  
            false,  
            { cache: { life: CACHE_LIFE }, timeout: 10000 }  
        );  
    }  
    function onCardDataReady(cardElem) {  
        if (destroyed) return;  
        processLabel(cardElem);  
        loadCardStatus(cardElem, cardElem.card_data);  
    }  
    function queueWaitingCard(cardElem) {  
        if (destroyed || cardElem._tvsWait) return;  
        cardElem._tvsWait = true;  
        cardElem._tvsWaitSince = Date.now();  
        waitingCards.push(cardElem);  
        if (!waitingTimer) {  
            waitingTimer = setInterval(function () {  
                var now = Date.now();  
                for (var i = waitingCards.length - 1; i >= 0; i--) {  
                    var card = waitingCards[i];  
                    if (destroyed || card._tvsDone || !card.isConnected || now - card._tvsWaitSince > WAIT_TIMEOUT) {  
                        card._tvsWait = false;  
                        if (intersectionObserver) intersectionObserver.unobserve(card);  
                        waitingCards.splice(i, 1);  
                        continue;  
                    }  
                    if (card.card_data) {  
                        card._tvsWait = false;  
                        if (intersectionObserver) intersectionObserver.unobserve(card);  
                        waitingCards.splice(i, 1);  
                        onCardDataReady(card);  
                    }  
                }  
                if (!waitingCards.length) {  
                    clearInterval(waitingTimer);  
                    waitingTimer = null;  
                }  
            }, WAIT_TICK);  
        }  
    }  
    function observeCardStatus(cardElem) {  
        if (cardElem._tvsAttached) return;  
        cardElem._tvsAttached = true;  
        if (intersectionObserver) {  
            intersectionObserver.observe(cardElem);  
        } else if (cardElem.card_data) {  
            onCardDataReady(cardElem);  
        } else {  
            queueWaitingCard(cardElem);  
        }  
    }  
    function resetCard(card) {  
        var overlay = card.querySelector('.card__overlay');  
        if (overlay) overlay.parentNode.removeChild(overlay);  
        [].forEach.call(card.querySelectorAll('.card__status'), function (el) { el.parentNode.removeChild(el); });  
        [].forEach.call(card.querySelectorAll('.card__type'), function (el) { el.parentNode.removeChild(el); });  
        card._tvsDone = false;  
        card._tvsAttached = false;  
        card._tvsWait = false;  
        card.removeAttribute('data-list-card');  
    }  
    function handleCard(card) {  
        if (destroyed) return;  
        var dataId = card.card_data && card.card_data.id;  
        if (card._csDataId !== undefined && dataId && card._csDataId !== dataId) resetCard(card);  
        if (dataId) card._csDataId = dataId;  
        processLabel(card);  
        observeCardStatus(card);  
        if (card.getAttribute('data-list-card')) return;  
        card.setAttribute('data-list-card', '1');  
        pendingCards.push(card);  
        if (!pendingTimer) {  
            pendingTimer = setTimeout(function () {  
                pendingTimer = null;  
                if (destroyed) return;  
                var batch = pendingCards;  
                pendingCards = [];  
                for (var i = 0; i < batch.length; i++) processOverlay(batch[i]);  
            }, BATCH_DELAY);  
        }  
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
                    if (cardElem._tvsDone) {  
                        intersectionObserver.unobserve(cardElem);  
                        continue;  
                    }  
                    if (cardElem.card_data) {  
                        intersectionObserver.unobserve(cardElem);  
                        onCardDataReady(cardElem);  
                    } else {  
                        queueWaitingCard(cardElem);  
                    }  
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
                            if (parentCard && parentCard.getAttribute('data-list-card')) {  
                                relocateExisting(parentCard);  
                            }  
                        }  
                        if (node.querySelectorAll) {  
                            [].forEach.call(node.querySelectorAll('.card'), handleCard);  
                        }  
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
        clearTimeout(pendingTimer);  
        pendingTimer = null;  
        pendingCards = [];  
        clearInterval(waitingTimer);  
        waitingTimer = null;  
        waitingCards = [];  
        inFlight = {};  
        if (mutationObserver) { mutationObserver.disconnect(); mutationObserver = null; }  
        if (intersectionObserver) { intersectionObserver.disconnect(); intersectionObserver = null; }  
        clearListeners();  
        var styleCards = document.getElementById('floating-cards-plugin');  
        if (styleCards) styleCards.parentNode.removeChild(styleCards);  
        var styleMenu = document.getElementById('floating-menu-plugin');  
        if (styleMenu) styleMenu.parentNode.removeChild(styleMenu);  
        document.documentElement.style.removeProperty('--fm-top');  
    }  
    function start() {  
        if (started) return;  
        started = true;  
        destroyed = false;  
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

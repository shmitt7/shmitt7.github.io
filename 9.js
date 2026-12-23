(function () {
    if (window.interfaceLampa) return;
    window.interfaceLampa = true;
    var active = false;
    var isTV = false;
    var network = new Lampa.Reguest();

    var menuCss = [
        ':root{--fm-top:0px;--fm-bg:#262829;--fm-blur:none}',
        'body.black--style{--fm-bg:#000}',
        'body.glass--style{--fm-bg:rgba(0,0,0,.3);--fm-blur:blur(.8em)}',
        'body.glass--style-opacity--medium{--fm-bg:rgba(20,20,20,.6);--fm-blur:blur(.5em)}',
        'body.glass--style-opacity--blacked{--fm-bg:rgba(20,20,20,.9);--fm-blur:blur(.3em)}',
        'body.iface .wrap__left{position:fixed!important;margin-left:0!important;padding-top:0!important;height:auto!important;top:var(--fm-top)!important;left:1em!important;width:auto!important;min-width:15em!important;max-width:32em!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;transform:translate3d(calc(-100% - 2em),0,0)!important;overflow:hidden!important;contain:layout style!important;will-change:transform!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',
        'body.iface .wrap__left>.scroll{height:auto!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;overflow:hidden!important}',
        'body.iface .wrap__left .scroll--mask{-webkit-mask-image:none!important;mask-image:none!important}',
        'body.iface .wrap__left .scroll--mask .scroll__content{padding:0!important}',
        'body.iface .wrap__left .menu__list{padding-left:0!important}',
        'body.iface .wrap__left .menu__text{white-space:nowrap!important;padding-right:.6em!important}',
        'body.iface.menu--open .wrap__left{transform:translate3d(0,0,0)!important}',
        'body.iface.menu--open .wrap__content{transform:translate3d(0,0,0)!important}',
        'body.iface .wrap__left--hidden{visibility:visible!important}',
        'body.iface .settings__content,body.iface .selectbox__content{top:.5em!important;bottom:.5em!important;height:auto!important;max-height:calc(100vh - 1em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',
        'body.iface.settings--open .settings__content,body.iface.selectbox--open .selectbox__content{transform:translate3d(calc(-100% - .5em),0,0)!important}',
        'body.iface .settings__head,body.iface .selectbox__head{flex-shrink:0!important}',
        'body.iface .settings__body,body.iface .selectbox__body{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important}',
        'body.iface .settings__content .scroll,body.iface .selectbox__content .scroll{flex:1 1 auto!important;min-height:0!important;height:auto!important}',
        'body.iface .settings__content .scroll--mask .scroll__content,body.iface .selectbox__content .scroll--mask .scroll__content{padding-bottom:.5em!important}',
        'body.iface .modal__content{border:2px solid rgba(255,255,255,.25)!important;border-radius:1em!important}',
        'body.iface.black--style .modal__content{background:#000!important}'
    ].join('');

    var cardCss = [
        'body.iface .card[data-list-card]{height:auto!important}',
        'body.iface .card[data-list-card] .card__view{margin-bottom:0!important;background:#1a1a1a;border-radius:1em}',
        'body.iface .card[data-list-card] .card__title,body.iface .card[data-list-card] .card__age,body.iface .card[data-list-card] .card__promo,body.iface .card[data-list-card] .card-watched,body.iface .card[data-list-card] .card__marker{display:none!important}',
        'body.iface .card[data-list-card] .card__icons{top:0.5em!important;left:auto!important;right:0.5em!important;justify-content:flex-end!important}',
        'body.iface .card[data-list-card] .card__icons-inner{background:none!important;border-radius:0!important;flex-direction:column!important}',
        'body.iface .card[data-list-card] .card__icons-inner>.card__icon{margin-bottom:0.2em}',
        'body.iface .card[data-list-card] .card__icon{filter:drop-shadow(0 1px 4px rgba(0,0,0,1)) drop-shadow(0 0 8px rgba(0,0,0,0.9))!important}',
        'body.iface .card__overlay{position:absolute;left:0;right:0;bottom:0;padding:0.3em 0.3em 0.15em 0.3em;background:rgb(40,40,40);border-radius:0.5em 0.5em 1em 1em;box-shadow:0 0.1em 0.2em rgba(0,0,0,0.4);z-index:1;pointer-events:none;display:flex;flex-direction:column}',
        'body.iface .card__overlay-title{font-size:1.3em;font-weight:600;line-height:1.2;color:#fff;overflow:hidden;margin-bottom:0.1em;display:-webkit-box;-webkit-line-clamp:2;line-clamp:2;-webkit-box-orient:vertical;word-break:normal;overflow-wrap:break-word;padding-bottom:0.08em}',
        'body.iface .card--wide .card__overlay-title{font-size:1.2em;-webkit-line-clamp:1;line-clamp:1}',
        'body.iface .card__status-row{display:flex;align-items:baseline;margin-bottom:0.1em;line-height:1;overflow:hidden;white-space:nowrap;min-width:0}',
        'body.iface .card__status-row:empty{display:none}',
        'body.iface .card__status-row .card__status{position:static!important;background:none!important;padding:0!important;font-size:0.9em!important;display:flex!important;align-items:baseline!important;pointer-events:none;white-space:nowrap;visibility:visible!important}',
        'body.iface .card__status-row .card__status .tvs-icon{font-size:1.1em;margin-right:0.2em;flex-shrink:0}',
        'body.iface .card__status-row .card__status .tvs-text{font-size:0.9em;font-weight:500;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex-shrink:1;min-width:0}',
        'body.iface .card__badge{display:flex;flex-wrap:nowrap;align-items:center;line-height:1;width:100%;overflow:hidden}',
        'body.iface .card__badge-year{font-size:0.9em;line-height:1;color:#aaa;flex-shrink:0}',
        'body.iface .card__badge .card__type{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:0.4em;color:#aaa;line-height:1;font-size:0.9em;position:static!important;background:none!important;padding:0!important;visibility:visible!important}',
        'body.iface .card__badge-right{display:flex;align-items:center;flex-shrink:0;margin-left:auto}',
        'body.iface .card__badge-right>*+*{margin-left:0.4em}',
        'body.iface .card__badge-right .card__quality{position:static!important;padding:0!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;border-radius:0!important;visibility:visible!important}',
        'body.iface .card__badge-right .card__quality>div{display:inline}',
        'body.iface .card__badge-right .card__vote{position:static!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;padding:0!important;border-radius:0!important;visibility:visible!important}'
    ].join('');

    var fscCss = 'body.fsc--open .full-start__background{position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;width:100vw!important;height:100vh!important;z-index:0!important;object-fit:cover!important;-webkit-mask-image:none!important;mask-image:none!important;pointer-events:none!important;filter:none!important;opacity:0;transition:opacity 0.5s ease-in-out;}body.fsc--open .full-start__background.loaded{opacity:0.8!important;}body.fsc--open .full-start__background.dim{opacity:0!important;transition:opacity 0s!important;}body.fsc--open:not(.fsc--scrolled) .background{opacity:0!important;transition:none!important;}body.fsc--open.fsc--scrolled .background{opacity:1!important;transition:opacity 0.4s!important;}body.fsc--open:not(.fsc--scrolled) .head{background:transparent!important;}body.fsc--open .full-start-new{position:relative!important;overflow:visible!important;}body.fsc--open .full-start-new__body{min-height:calc(100vh - 6em)!important;align-items:stretch!important;justify-content:center!important;overflow:visible!important;}body.fsc--open .full-start-new__right{display:flex!important;flex-direction:column!important;min-height:calc(100vh - 6em)!important;justify-content:flex-end!important;align-items:center!important;text-align:center!important;padding-bottom:0.8em!important;overflow:visible!important;position:relative!important;}body.fsc--open.fsc--scrolled .full-start-new__right{min-height:0!important;}body.fsc--open .full-start-new__left{display:none!important;}body.fsc--open .full-start-new__right>*:not(.fsc-main):not(.fsc-poster-fallback):not(.fsc-reactions-badge){display:none!important;}.fsc-main{display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;margin-bottom:0.2em!important;width:100%!important;}body.fsc--open.fsc--scrolled .fsc-main{display:none!important;}body.fsc--open .full-start-new__title{text-align:center!important;max-width:100%!important;text-shadow:0 2px 12px rgba(0,0,0,0.95)!important;margin-bottom:0.15em!important;display:block!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;-webkit-line-clamp:unset!important;line-clamp:unset!important;}body.fsc--open .full-start-new__title.fsc-title-split{white-space:normal!important;text-overflow:clip!important;display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;line-clamp:2!important;}.fsc-logo{max-width:18em!important;max-height:5em!important;object-fit:contain!important;}.fsc-center-row{display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;margin-bottom:0.2em!important;}.fsc-serial-badge{display:inline-flex!important;align-items:center!important;height:1.5em!important;padding:0 0.5em!important;background:rgba(0,0,0,0.65)!important;color:#fff!important;font-size:1.25em!important;font-weight:600!important;border-radius:0.35em!important;white-space:nowrap!important;box-sizing:border-box!important;border:1px solid rgba(255,255,255,0.2)!important;margin:0.05em!important;text-shadow:none!important;}.fsc-poster-fallback{flex:1 1 0!important;min-height:0!important;max-width:60%!important;object-fit:cover!important;object-position:center top!important;margin-bottom:0.5em!important;border-radius:1em!important;}.fsc-react-icon{width:1em!important;height:1em!important;flex-shrink:0!important;}.fsc-reactions-badge{position:absolute!important;bottom:1em!important;right:0!important;z-index:10!important;}body.fsc--open.fsc--scrolled .fsc-reactions-badge{display:none!important;}body.fsc--open .fsc-main .full-start-new__buttons{margin-top:0.5em!important;}';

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
    var TITLE_SEPS = [': ', ' - ', ' \u2013', ' \u2014'];
    var logoCache = {};
    var logoCacheSize = 0;
    var logoInFlight = {};

    function daysUntil(dateStr) {
        if (!dateStr) return -1;
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        var time = Lampa.Utils.parseToDate(dateStr).getTime();
        if (isNaN(time)) return -1;
        return Math.round((time - today.getTime()) / 86400000);
    }
    function tvStatusLabel(status) {
        return Lampa.Lang.translate('tv_status_' + status.toLowerCase().replace(/ /g, '_'));
    }
    function escapeHtml(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    function formatRuntime(minutesTotal) {
        if (!minutesTotal || minutesTotal <= 0) return '';
        var hours = Math.floor(minutesTotal / 60);
        return (hours > 0 ? hours + '\u0447 ' : '') + (minutesTotal % 60) + '\u043C';
    }
    function formatBudget(budget) {
        if (!budget || budget <= 0) return '';
        if (budget >= 1000000000) return Math.round(budget / 100000000) / 10 + ' \u043C\u043B\u0440\u0434 $';
        if (budget >= 1000000) return Math.round(budget / 1000000) + ' \u043C\u043B\u043D $';
        return Math.round(budget / 1000) + ' \u0442\u044B\u0441 $';
    }
    function splitTitle(text) {
        if (!text || text.length <= 30) return null;
        for (var i = 0; i < TITLE_SEPS.length; i++) {
            var sep = TITLE_SEPS[i];
            var idx = text.indexOf(sep);
            if (idx > 2 && idx + sep.length < text.length - 2) {
                var part2 = text.slice(idx + sep.length);
                if (part2.length >= 3) return [text.slice(0, idx), part2];
            }
        }
        return null;
    }
    function genreIdsOf(d) {
        return Array.isArray(d.genres)
            ? d.genres.map(function (g) { return (g && typeof g === 'object') ? g.id : g; })
            : (d.genre_ids || []);
    }
    function priorityLabel(d, isTv) {
        var ids = genreIdsOf(d);
        var isAnimation = ids.indexOf(16) !== -1;
        if (isAnimation && d.original_language === 'ja') return 'Аниме';
        if (ids.indexOf(10763) !== -1) return 'Новости';
        if (ids.indexOf(10767) !== -1) return 'Ток-шоу';
        if (ids.indexOf(10764) !== -1) return 'Реалити-шоу';
        if (ids.indexOf(99) !== -1) return 'Документальный';
        if (ids.indexOf(10766) !== -1) return 'Мыльная опера';
        if (isAnimation) return isTv ? 'Мультсериал' : 'Мультфильм';
        return '';
    }
    function genreLabels(movie, max) {
        var isTv = !!(movie.name || movie.original_name || movie.first_air_date);
        var priority = priorityLabel(movie, isTv);
        var skip16 = priority === 'Аниме' || priority === 'Мультсериал' || priority === 'Мультфильм';
        var result = priority ? [priority] : [];
        var genres = movie.genres || [];
        for (var i = 0; i < genres.length && result.length < (max || 2); i++) {
            var g = genres[i];
            if (!g) continue;
            if (skip16 && (typeof g === 'object' ? g.id : g) === 16) continue;
            var name = Lampa.Utils.capitalizeFirstLetter(typeof g === 'object' ? g.name : g);
            if (name && result.indexOf(name) === -1) result.push(name);
        }
        return result;
    }
    function buildReactionsEl(reactionsData, badgeClass, iconClass) {
        if (!Lampa.Storage.field('card_interfice_reactions') ||
            (window.lampa_settings && window.lampa_settings.disable_features && window.lampa_settings.disable_features.reactions)) return null;
        if (!reactionsData || !reactionsData.result || !reactionsData.result.length) return null;
        var map = {};
        reactionsData.result.forEach(function (r) { map[r.type] = r.counter || 0; });
        var think = map['think'] || 0;
        var thinkPos = Math.floor(think / 2);
        var pos = (map['fire'] || 0) + (map['nice'] || 0) + thinkPos;
        var neg = (map['bore'] || 0) + (map['shit'] || 0) + (think - thinkPos);
        if (!pos && !neg) return null;
        var base = Lampa.Utils.protocol() + Lampa.Manifest.cub_domain + '/img/reactions/';
        var el = $('<span class="' + badgeClass + '"></span>');
        el.html(
            '<span style="display:inline-flex;align-items:center;' + (pos > neg ? 'color:#6fcf6f' : 'color:#fff') + '"><img class="' + iconClass + '" src="' + base + 'fire.svg" style="margin-right:0.2em">' + Lampa.Utils.bigNumberToShort(pos) + '</span>' +
            '<span style="color:#fff;margin:0 0.3em">\u2022</span>' +
            '<span style="display:inline-flex;align-items:center;' + (neg > pos ? 'color:#e05555' : 'color:#fff') + '"><img class="' + iconClass + '" src="' + base + 'shit.svg" style="margin-right:0.2em">' + Lampa.Utils.bigNumberToShort(neg) + '</span>'
        );
        return el;
    }
    function pollEl(isValid, render, selector, extract, onFound) {
        var attempt = 0;
        function tick() {
            if (!isValid() || attempt > 30) return;
            var el = render.find(selector);
            if (el.length) {
                var val = extract(el);
                if (val !== null && val !== undefined) onFound(val);
                return;
            }
            attempt++;
            setTimeout(tick, 500);
        }
        tick();
    }
    function fetchImages(mediaType, id, cb) {
        var cacheKey = mediaType + '_' + id;
        if (logoCache[cacheKey] !== undefined) { cb(logoCache[cacheKey]); return; }
        if (logoInFlight[cacheKey]) { logoInFlight[cacheKey].push(cb); return; }
        logoInFlight[cacheKey] = [cb];
        network.silent(
            Lampa.TMDB.api(mediaType + '/' + id + '/images?api_key=' + Lampa.TMDB.key() + '&language=ru&include_image_language=ru,null'),
            function (data) {
                var logos = (data && data.logos || []).filter(function (l) {
                    return l.file_path && l.file_path.slice(-4) !== '.svg' && l.iso_639_1 === 'ru';
                }).sort(function (a, b) { return (b.vote_average || 0) - (a.vote_average || 0); });
                var posters = (data && data.posters || []).filter(function (p) {
                    return p.file_path && p.file_path.slice(-4) !== '.svg' && p.iso_639_1 === null;
                }).sort(function (a, b) { return (b.vote_average || 0) - (a.vote_average || 0); });
                if (logoCacheSize > 200) { logoCache = {}; logoCacheSize = 0; }
                var result = {
                    logo: logos.length ? Lampa.TMDB.image('t/p/original' + logos[0].file_path) : null,
                    poster: posters.length ? Lampa.TMDB.image('t/p/original' + posters[0].file_path) : null
                };
                logoCache[cacheKey] = result;
                logoCacheSize++;
                var queue = logoInFlight[cacheKey] || [];
                delete logoInFlight[cacheKey];
                for (var i = 0; i < queue.length; i++) queue[i](result);
            },
            function () {
                var queue = logoInFlight[cacheKey] || [];
                delete logoInFlight[cacheKey];
                for (var i = 0; i < queue.length; i++) queue[i](null);
            },
            false,
            { cache: { life: 1440 }, timeout: 10000 }
        );
    }
    function tvProgress(movie) {
        var last = movie.last_episode_to_air;
        var currentSeason = last ? last.season_number : 0;
        var airedTotal = 0;
        if (movie.seasons && last) {
            for (var i = 0; i < movie.seasons.length; i++) {
                var s = movie.seasons[i];
                if (s.season_number > 0 && s.season_number < currentSeason) airedTotal += s.episode_count || 0;
            }
            airedTotal += last.episode_number || 0;
        }
        return { season: currentSeason, aired: airedTotal };
    }
    function nextEpisodeText(movie) {
        var next = movie.next_episode_to_air;
        if (!next || !next.air_date) return '';
        var daysLeft = Math.ceil((Lampa.Utils.parseToDate(next.air_date).getTime() - Date.now()) / 86400000);
        if (daysLeft <= 0) return '';
        return Lampa.Lang.translate('full_next_episode') + ': ' +
            Lampa.Utils.parseTime(next.air_date).short + ' / ' +
            Lampa.Lang.translate('full_episode_days_left') + ': ' + daysLeft;
    }
    function tvStatusParts(movie) {
        var parts = [];
        var progress = tvProgress(movie);
        var totalSeasons = movie.number_of_seasons || 0;
        var totalEpisodes = movie.number_of_episodes || 0;
        var nextText = nextEpisodeText(movie);
        if (movie.status && !(movie.status === 'Returning Series' && nextText)) parts.push(tvStatusLabel(movie.status));
        if (totalSeasons > 0) parts.push(Lampa.Lang.translate('title_seasons') + ': ' + (progress.season > 0 && progress.season < totalSeasons ? progress.season + '/' + totalSeasons : totalSeasons));
        if (totalEpisodes > 0) parts.push(Lampa.Lang.translate('title_episodes') + ': ' + (progress.aired > 0 && progress.aired < totalEpisodes ? progress.aired + '/' + totalEpisodes : totalEpisodes));
        if (nextText) parts.push(nextText);
        return parts;
    }

    var fmRegistered = false;
    function initFloatingMenu() {
        if (!isTV) return;
        if (!document.getElementById('interface-lampa-menu'))
            document.head.insertAdjacentHTML('beforeend', '<style id="interface-lampa-menu">' + menuCss + '</style>');
        if (fmRegistered) return;
        fmRegistered = true;
        var headElement;
        function update() {
            if (!headElement || !headElement.isConnected) headElement = document.querySelector('.head');
            document.documentElement.style.setProperty('--fm-top', (headElement ? headElement.getBoundingClientRect().height : 0) + 'px');
        }
        Lampa.Listener.follow('resize_end', update);
        Lampa.Storage.listener.follow('change', function (e) {
            if (e.name === 'interface_size') update();
        });
        update();
    }

    var cardsActive = false;
    var inFlight = {};
    var mutationObserver = null;

    function relocateExisting(card) {
        var view = card.querySelector('.card__view');
        if (!view) return;
        var statusRow = card.querySelector('.card__status-row');
        var badge = card.querySelector('.card__badge');
        var badgeRight = card.querySelector('.card__badge-right');
        if (!statusRow || !badge || !badgeRight) return;
        var status = view.querySelector(':scope>.card__status');
        var type = view.querySelector(':scope>.card__type');
        var quality = view.querySelector(':scope>.card__quality');
        var vote = view.querySelector(':scope>.card__vote');
        if (status) statusRow.appendChild(status);
        if (type) badge.insertBefore(type, badgeRight);
        if (quality) badgeRight.insertBefore(quality, vote && vote.parentNode === badgeRight ? vote : null);
        if (vote) badgeRight.appendChild(vote);
    }
    function processOverlay(card) {
        if (!cardsActive) return;
        var view = card.querySelector('.card__view');
        if (!view || view.querySelector('.card__overlay')) return;
        var data = card.card_data || {};
        var overlay = document.createElement('div');
        overlay.className = 'card__overlay';
        var overlayTitle = document.createElement('div');
        overlayTitle.className = 'card__overlay-title';
        var statusRow = document.createElement('div');
        statusRow.className = 'card__status-row';
        var badge = document.createElement('div');
        badge.className = 'card__badge';
        var year = ((data.release_date || data.first_air_date || data.release_year || '') + '').slice(0, 4);
        if (year && year !== '0000') {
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
        var title = data.title || data.name || '';
        if (title) overlayTitle.textContent = title;
        else overlayTitle.style.display = 'none';
        relocateExisting(card);
    }
    function getCardLabel(d) {
        if (!d || d.profile_path !== undefined || d.known_for_department) return '';
        var isTv = !!(d.name || d.original_name);
        return priorityLabel(d, isTv) || allGenres[genreIdsOf(d)[0]] || (isTv ? 'Сериал' : 'Фильм');
    }
    function processLabel(card) {
        if (!cardsActive || !card.card_data) return;
        [].forEach.call(card.querySelectorAll('.card__type'), function (el) {
            if (el.textContent === 'TV') el.parentNode.removeChild(el);
        });
        if (card.querySelector('.card__type')) return;
        var view = card.querySelector('.card__view');
        if (!view) return;
        var label = getCardLabel(card.card_data);
        if (!label) return;
        var el = document.createElement('div');
        el.className = 'card__type';
        el.textContent = label;
        var badge = card.querySelector('.card__badge');
        var badgeRight = card.querySelector('.card__badge-right');
        if (badge && badgeRight) badge.insertBefore(el, badgeRight);
        else view.appendChild(el);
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
                    if (!isNaN(t) && t <= today.getTime() && (!lastSeason || s.season_number > lastSeason.season_number)) lastSeason = s;
                }
            }
            if (!lastSeason) {
                for (i = 0; i < seasons.length; i++) {
                    var s2 = seasons[i];
                    if (s2.season_number > 0 && s2.episode_count > 0 && (!lastSeason || s2.season_number > lastSeason.season_number)) lastSeason = s2;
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
                return { text: formatDateLabel(info.first_air_date, '') || 'Онгоинг', icon: '▶', color: '#00E676' };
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
    function applyLabel(cardElem, info, isTvCard) {
        if (!cardsActive || cardElem._tvsDone) return;
        cardElem._tvsDone = true;
        if (!info || !cardElem.card_data || cardElem.card_data.id !== info.id) return;
        var labelInfo = isTvCard ? getTVLabelInfo(info) : getMovieLabelInfo(info);
        if (!labelInfo || !labelInfo.text) return;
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
    function loadCardStatus(cardElem, data) {
        if (!cardsActive || cardElem._tvsDone) return;
        if (data.known_for_department !== undefined || (data.profile_path && !data.poster_path && !data.backdrop_path)) {
            cardElem._tvsDone = true;
            return;
        }
        var isTvCard = !!(data.original_name || data.first_air_date);
        if (!(isTvCard || data.release_date || data.original_title)) { cardElem._tvsDone = true; return; }
        var cacheKey = (isTvCard ? 'tv' : 'movie') + '_' + data.id;
        if (inFlight[cacheKey]) { inFlight[cacheKey].push(cardElem); return; }
        inFlight[cacheKey] = [cardElem];
        network.silent(
            Lampa.TMDB.api((isTvCard ? 'tv/' : 'movie/') + data.id + '?api_key=' + Lampa.TMDB.key()),
            function (resp) {
                var queue = inFlight[cacheKey] || [];
                delete inFlight[cacheKey];
                for (var i = 0; i < queue.length; i++) applyLabel(queue[i], resp, isTvCard);
            },
            function () {
                var queue = inFlight[cacheKey] || [];
                delete inFlight[cacheKey];
                for (var i = 0; i < queue.length; i++) queue[i]._tvsDone = true;
            },
            false,
            { cache: { life: 1440 }, timeout: 10000 }
        );
    }
    function onCardVisible() {
        this.removeEventListener('visible', onCardVisible);
        if (!cardsActive || this._tvsDone) return;
        if (this.card_data) loadCardStatus(this, this.card_data);
    }
    function handleCard(card) {
        if (!cardsActive || card._tvsAttached) return;
        card._tvsAttached = true;
        if (!card.getAttribute('data-list-card')) {
            card.setAttribute('data-list-card', '1');
            processOverlay(card);
        }
        processLabel(card);
        if (card.called_visible) {
            if (card.card_data) loadCardStatus(card, card.card_data);
        } else {
            card.addEventListener('visible', onCardVisible);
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
    function processNode(node) {
        if (node.nodeType !== 1 || !node.isConnected) return;
        if (node.classList && node.classList.contains('card')) handleCard(node);
        else {
            var parentCard = findParentCard(node);
            if (parentCard && parentCard.getAttribute('data-list-card')) relocateExisting(parentCard);
        }
        if (node.querySelectorAll) [].forEach.call(node.querySelectorAll('.card'), handleCard);
    }
    function initCards() {
        cardsActive = true;
        if (!mutationObserver) {
            mutationObserver = new MutationObserver(function (mutations) {
                if (!cardsActive) return;
                for (var i = 0; i < mutations.length; i++) {
                    var addedNodes = mutations[i].addedNodes;
                    for (var j = 0; j < addedNodes.length; j++) processNode(addedNodes[j]);
                }
            });
        }
        mutationObserver.observe(document.body, { childList: true, subtree: true });
        [].forEach.call(document.querySelectorAll('.card'), handleCard);
    }
    function destroyCards() {
        cardsActive = false;
        inFlight = {};
        if (mutationObserver) { mutationObserver.disconnect(); mutationObserver = null; }
        [].forEach.call(document.querySelectorAll('.card__overlay'), function (el) { el.parentNode.removeChild(el); });
        [].forEach.call(document.querySelectorAll('.card__status, .card__type'), function (el) { el.parentNode.removeChild(el); });
        [].forEach.call(document.querySelectorAll('.card[data-list-card]'), function (el) {
            el.removeAttribute('data-list-card');
            el._tvsAttached = false;
            el._tvsDone = false;
        });
    }

    var wb = { active: false, renderTimer: null, focusTimer: null, lastBtn: null };
    var WB_ICONS = {
        play: '<svg width="24" height="24" viewBox="0 0 48 48"><path fill="#3B82F6" d="M16.5 7.4C13 5.5 8.6 7.4 8.6 11.6v24.8c0 4.2 4.4 6.1 7.9 4.2l21.8-12.4c3.5-2 3.5-6.4 0-8.4z"/></svg>',
        '.view--torrent': '<svg width="24" height="24" viewBox="0 0 48 48"><path fill="#4caf50" d="M23.501,44.125c11.016,0,20-8.984,20-20c0-11.015-8.984-20-20-20c-11.016,0-20,8.985-20,20C3.501,35.141,12.485,44.125,23.501,44.125z"/><path fill="#fff" d="M43.252,27.114C39.718,25.992,38.055,19.625,34,11l-7,1.077c1.615,4.905,8.781,16.872,0.728,18.853C20.825,32.722,17.573,20.519,15,14l-8,2l10.178,27.081c1.991,0.67,4.112,1.044,6.323,1.044c0.982,0,1.941-0.094,2.885-0.232l-4.443-8.376c6.868,1.552,12.308-0.869,12.962-6.203c1.727,2.29,4.089,3.183,6.734,3.172C42.419,30.807,42.965,29.006,43.252,27.114z"/></svg>',
        '.view--trailer': '<svg width="24" height="24" viewBox="0 0 48 48"><path d="M47.044 12.3709C46.7726 11.3497 46.2378 10.4178 45.493 9.66822C44.7483 8.91869 43.8197 8.37791 42.8003 8.1C39.0476 7.09091 24.0476 7.09091 24.0476 7.09091C24.0476 7.09091 9.04761 7.09091 5.29488 8.1C4.27547 8.37791 3.34693 8.91869 2.60218 9.66822C1.85744 10.4178 1.32262 11.3497 1.05124 12.3709C0.0476075 16.14 0.0476074 24 0.0476074 24C0.0476074 24 0.0476075 31.86 1.05124 35.6291C1.32262 36.6503 1.85744 37.5822 2.60218 38.3318C3.34693 39.0813 4.27547 39.6221 5.29488 39.9C9.04761 40.9091 24.0476 40.9091 24.0476 40.9091C24.0476 40.9091 39.0476 40.9091 42.8003 39.9C43.8197 39.6221 44.7483 39.0813 45.493 38.3318C46.2378 37.5822 46.7726 36.6503 47.044 35.6291C48.0476 31.86 48.0476 24 48.0476 24C48.0476 24 48.0476 16.14 47.044 12.3709Z" fill="#FF0302"/><path d="M19.1385 31.1373V16.8628L31.684 24.0001L19.1385 31.1373Z" fill="#FEFEFE"/></svg>'
    };
    function wbSetIcon(btn, svg) {
        var old = btn.find('svg');
        if (old.length) old.replaceWith(svg);
    }
    function wbTrackFocus(el) {
        el.on('hover:focus hover:hover hover:touch', function (ev) { wb.lastBtn = ev.target; });
    }
    function wbMakeClone(src, selector) {
        var clon = src.clone();
        clon.removeClass('hide').addClass('selector button--extracted');
        clon.on('hover:enter', function () { src.trigger('hover:enter'); });
        wbTrackFocus(clon);
        wbSetIcon(clon, WB_ICONS[selector]);
        return clon;
    }
    function wbMakePlayClone(card, play) {
        var clon = play.clone();
        clon.removeClass('hide button--play').addClass('selector button--extracted');
        clon.off();
        wbTrackFocus(clon);
        clon.on('hover:enter', function () {
            var btns = card.find('.buttons--container > .button--menu-item');
            if (!btns.length) return;
            if (btns.length === 1) { btns.trigger('hover:enter'); return; }
            var items = [];
            btns.each(function () {
                var icon = $(this).find('svg').prop('outerHTML');
                items.push({
                    title: $(this).text(),
                    subtitle: $(this).data('subtitle'),
                    template: icon ? 'selectbox_icon' : 'selectbox_item',
                    icon: icon,
                    btn: $(this)
                });
            });
            Lampa.Select.show({
                title: Lampa.Lang.translate('settings_rest_source'),
                items: items,
                onSelect: function (a) { a.btn.trigger('hover:enter'); },
                onBack: function () { Lampa.Controller.toggle('content'); }
            });
        });
        wbSetIcon(clon, WB_ICONS.play);
        return clon;
    }
    function wbBuildButtons(card) {
        var cont = card.find('.full-start-new__buttons');
        if (!cont.length) return;
        var play = cont.find('.button--play').not('.button--extracted').first();
        if (!play.length) return;
        if (Lampa.Storage.get('full_btn_priority')) Lampa.Storage.set('full_btn_priority', '');
        card.find('.full-start-new__buttons .button--priority').remove();
        cont.find('.button--extracted').remove();
        var torrent = card.find('.buttons--container > .view--torrent').first();
        var trailer = card.find('.buttons--container > .view--trailer').first();
        var firstBtn = null;
        if (torrent.length && !torrent.hasClass('hide')) {
            var tclon = wbMakeClone(torrent, '.view--torrent');
            play.before(tclon);
            firstBtn = tclon;
        }
        var pclone = wbMakePlayClone(card, play);
        play.before(pclone);
        if (!firstBtn) firstBtn = pclone;
        if (trailer.length && !trailer.hasClass('hide')) {
            var rclon = wbMakeClone(trailer, '.view--trailer');
            pclone.after(rclon);
        }
        card.find('.buttons--container > .full-start__button').not('.view--torrent, .view--trailer').filter(function () {
            return !$(this).hasClass('hide');
        }).addClass('button--menu-item');
        card.find('.buttons--container > .full-start__button').addClass('hide');
        play.addClass('hide');
        if (wb.focusTimer) clearTimeout(wb.focusTimer);
        wb.focusTimer = setTimeout(function () {
            wb.focusTimer = null;
            if (!wb.active) return;
            Lampa.Controller.collectionSet(cont);
            var saved = (wb.lastBtn && $.contains(cont[0], wb.lastBtn)) ? wb.lastBtn : null;
            Lampa.Controller.collectionFocus(saved || firstBtn[0], cont);
        }, 50);
    }
    function wbOnFull(e) {
        var act = e.object && e.object.activity;
        if (!act) return;
        var card = $(act.render());
        if (wb.renderTimer) clearTimeout(wb.renderTimer);
        wb.renderTimer = setTimeout(function () {
            wb.renderTimer = null;
            if (wb.active) wbBuildButtons(card);
        }, 100);
    }
    function destroyWatchButtons() {
        wb.active = false;
        if (wb.renderTimer) clearTimeout(wb.renderTimer);
        if (wb.focusTimer) clearTimeout(wb.focusTimer);
        wb.renderTimer = null;
        wb.focusTimer = null;
        wb.lastBtn = null;
    }

    var fcm = { active: false, styleEl: null, currentToken: null };
    function fcmApplyThemeStyle(gradientPercent) {
        var computed = getComputedStyle(document.body).backgroundColor;
        var match = computed && computed.match(/(\d+),\s*(\d+),\s*(\d+)/);
        var baseRgb = match ? match[1] + ',' + match[2] + ',' + match[3] : (Lampa.Storage.field('black_style') ? '0,0,0' : '29,31,32');
        var gp = gradientPercent || 32;
        if (!fcm.styleEl || !fcm.styleEl.isConnected) {
            fcm.styleEl = document.createElement('style');
            fcm.styleEl.id = 'interface-lampa-fcm';
            document.head.appendChild(fcm.styleEl);
        }
        fcm.styleEl.textContent =
            'body.fcm--open .full-start-new__poster{position:relative!important;overflow:hidden!important;padding-bottom:150%!important;background:transparent!important;}' +
            'body.fcm--open .full-start-new__img{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;object-fit:cover!important;}' +
            'body.fcm--open .full--poster.fcm-loading{opacity:0!important;}' +
            'body.fcm--open .full-start-new__poster::after{content:""!important;position:absolute!important;left:0!important;right:0!important;bottom:0!important;height:' + gp + '%!important;background:linear-gradient(to bottom,rgba(' + baseRgb + ',0) 0%,rgba(' + baseRgb + ',1) 100%)!important;pointer-events:none!important;z-index:1!important;}' +
            'body.fcm--open .full-start-new__right{position:relative!important;z-index:2!important;border-radius:0!important;background:transparent!important;padding-top:0.6em!important;display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;}' +
            'body.fcm--open .full-start-new__right>*:not(.fcm-row):not(.full-start-new__buttons){display:none!important;}' +
            '.fcm-row{width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:.35em;}' +
            '.fcm-row:empty{display:none;}' +
            '.fcm-row--title{margin-bottom:.15em;}' +
            '.fcm-title-text{font-size:2em;font-weight:600;line-height:1.15;text-shadow:0 2px 10px rgba(0,0,0,.9);}' +
            '.fcm-logo{max-width:16em;max-height:4.5em;object-fit:contain;}' +
            '.fcm-tagline{font-size:1.15em;opacity:.85;text-shadow:0 2px 8px rgba(0,0,0,.9);}' +
            '.fcm-badge{display:inline-flex;align-items:center;min-height:1.6em;padding:0 .55em;background:rgba(255,255,255,.08);color:#fff;font-size:1.05em;font-weight:600;border-radius:.35em;white-space:nowrap;border:1px solid rgba(255,255,255,.2);margin:.12em;box-sizing:border-box;}' +
            '.fcm-row--next-episode .fcm-badge{max-width:92%;white-space:normal;text-align:center;}' +
            '.fcm-react-icon{width:1em;height:1em;flex-shrink:0;}' +
            'body.fcm--open .full-start-new__buttons{margin-top:.6em!important;order:99!important;}';
    }
    function fcmOnFull(e) {
        var fullComp = e.link;
        var token = fcm.currentToken = {};
        $('body').addClass('fcm--open');
        setTimeout(function () {
            if (fcm.currentToken !== token) return;
            var render = fullComp.render ? fullComp.render() : fullComp.activity.render();
            var right = render.find('.full-start-new__right');
            if (!right.length) return;
            var movie = (e.data && e.data.movie) || {};
            var isTvCard = !!movie.name;
            var mediaType = isTvCard ? 'tv' : 'movie';
            var posterImg = render.find('.full--poster')[0];
            if (posterImg) posterImg.classList.add('fcm-loading');
            var titleSpan = $('<span class="fcm-title-text"></span>');
            var rowTitle = $('<div class="fcm-row fcm-row--title"></div>').append(titleSpan);
            var rowTagline = $('<div class="fcm-row fcm-row--tagline"></div>');
            if (movie.tagline) rowTagline.append($('<span class="fcm-tagline"></span>').text(movie.tagline));
            var rowStatus = $('<div class="fcm-row fcm-row--status"></div>');
            var rowNext = $('<div class="fcm-row fcm-row--next-episode"></div>');
            if (isTvCard) {
                var parts = tvStatusParts(movie);
                var nextText = nextEpisodeText(movie);
                if (nextText) {
                    parts.pop();
                    rowNext.append($('<span class="fcm-badge"></span>').text(nextText));
                }
                if (parts.length) rowStatus.append($('<span class="fcm-badge"></span>').text(parts.join(' \u2022 ')));
            }
            var relise = (movie.release_date || movie.first_air_date || '') + '';
            var infoParts = [];
            if (relise) infoParts.push(relise.slice(0, 4));
            var runtimeRaw = (movie.episode_run_time || [])[0] || movie.runtime || 0;
            if (runtimeRaw > 0) infoParts.push(formatRuntime(runtimeRaw));
            var countries = (movie.production_countries || []).slice(0, 2).map(function (c) {
                var key = 'country_' + (c.iso_3166_1 || '').toLowerCase();
                var t = Lampa.Lang.translate(key);
                return (t && t !== key) ? t : c.name;
            }).filter(Boolean);
            if (countries.length) infoParts.push(countries.join(', '));
            var rowInfo = $('<div class="fcm-row fcm-row--info"></div>');
            if (infoParts.length) rowInfo.append($('<span class="fcm-badge"></span>').text(infoParts.join(' \u2022 ')));
            var rowMeta = $('<div class="fcm-row fcm-row--meta"></div>');
            if (!isTvCard && movie.status) {
                var metaParts = [tvStatusLabel(movie.status)];
                if (movie.status.toLowerCase() !== 'released' && movie.release_date)
                    metaParts.push(Lampa.Utils.parseTime(movie.release_date).short);
                var budget = formatBudget(movie.budget);
                if (budget) metaParts.push(budget);
                rowMeta.append($('<span class="fcm-badge"></span>').text(metaParts.join(' \u2022 ')));
            }
            var genres = genreLabels(movie, 2);
            var rowGenre = $('<div class="fcm-row fcm-row--genre"></div>');
            if (genres.length) rowGenre.append($('<span class="fcm-badge"></span>').text(genres.join(', ')));
            var rateEl = $('<span class="fcm-badge"></span>');
            var rowRate = $('<div class="fcm-row fcm-row--rate"></div>').append(rateEl);
            var ratings = { tmdb: movie.vote_average ? parseFloat(movie.vote_average) : 0, kp: 0, imdb: 0 };
            function rebuildRate() {
                var p = [];
                if (ratings.kp >= 1) p.push(ratings.kp.toFixed(1) + ' KP');
                if (ratings.imdb >= 1) p.push(ratings.imdb.toFixed(1) + ' IMDB');
                if (ratings.tmdb >= 1) p.push(ratings.tmdb.toFixed(1) + ' TMDB');
                rateEl.text(p.join(' \u2022 '));
                if (!p.length) rowRate.hide();
            }
            rebuildRate();
            var valid = function () { return fcm.currentToken === token; };
            pollEl(valid, render, '.rate--kp:not(.hide)', function (el) {
                var v = parseFloat(el.find('> div').eq(0).text().replace(',', '.'));
                return (!isNaN(v) && v > 0) ? v : null;
            }, function (v) { ratings.kp = v; rebuildRate(); });
            pollEl(valid, render, '.rate--imdb:not(.hide)', function (el) {
                var v = parseFloat(el.find('> div').eq(0).text().replace(',', '.'));
                return (!isNaN(v) && v > 0) ? v : null;
            }, function (v) { ratings.imdb = v; rebuildRate(); });
            var reactEl = buildReactionsEl(e.data && e.data.reactions, 'fcm-badge fcm-reactions-badge', 'fcm-react-icon');
            var rowReact = $('<div class="fcm-row fcm-row--reactions"></div>');
            if (reactEl) rowReact.append(reactEl);
            right.find('.fcm-row').remove();
            right.append(rowTitle).append(rowTagline).append(rowStatus).append(rowNext).append(rowInfo).append(rowMeta).append(rowGenre).append(rowRate).append(rowReact);
            var buttons = render.find('.full-start-new__buttons');
            if (buttons.length) right.append(buttons);
            var titleText = movie.title || movie.name || '';
            var split = splitTitle(titleText);
            titleSpan.text(titleText);
            if (split) titleSpan.html(escapeHtml(split[0]) + '<br>' + escapeHtml(split[1]));
            if (movie.id) {
                fetchImages(mediaType, movie.id, function (imgs) {
                    if (fcm.currentToken !== token || !imgs) return;
                    if (imgs.logo) titleSpan.html('<img class="fcm-logo" src="' + imgs.logo + '" alt="">');
                    if (imgs.poster && posterImg) {
                        var applyPoster = function () {
                            posterImg.src = imgs.poster;
                            posterImg.classList.remove('fcm-loading');
                        };
                        if (posterImg.src) applyPoster();
                        else pollEl(valid, render, '.full--poster[src]', function (el) { return true; }, applyPoster);
                    } else if (posterImg) {
                        posterImg.classList.remove('fcm-loading');
                    }
                });
            } else if (posterImg) {
                posterImg.classList.remove('fcm-loading');
            }
        }, 0);
    }
    function destroyFullCardMobile() {
        fcm.active = false;
        fcm.currentToken = null;
        $('body').removeClass('fcm--open');
    }

    var fsc = { active: false, currentToken: null, currentFullComp: null, fullTimer: null };
    function fscOnFull(e) {
        var fullComp = e.link;
        var token = fsc.currentToken = {};
        fsc.currentFullComp = fullComp;
        $('body').addClass('fsc--open').removeClass('fsc--scrolled');
        if (!Lampa.Storage.field('card_interfice_cover')) $('body').removeClass('card--no-cover');
        if (fsc.fullTimer) clearTimeout(fsc.fullTimer);
        fsc.fullTimer = setTimeout(function () {
            fsc.fullTimer = null;
            if (fsc.currentToken !== token) return;
            var render = fullComp.render();
            var right = render.find('.full-start-new__right');
            var title = render.find('.full-start-new__title');
            var buttons = render.find('.full-start-new__buttons');
            if (!right.length || !title.length || !buttons.length) return;
            var movie = e.data.movie || {};
            var isTvCard = !!movie.first_air_date;
            var mediaType = isTvCard ? 'tv' : 'movie';
            var relDate = movie.release_date || movie.first_air_date || '';
            var year = relDate ? relDate.slice(0, 4) : '';
            var runtimeRaw = (movie.episode_run_time || [])[0] || movie.runtime || 0;  
            var runtime = runtimeRaw > 0 ? formatRuntime(runtimeRaw) : '';  
            var pg = render.find('.full-start__pg').not('.hide').text().trim();  
            var countries = (movie.production_countries || []).slice(0, 2).map(function (c) {  
                var key = 'country_' + (c.iso_3166_1 || '').toLowerCase();  
                var t = Lampa.Lang.translate(key);  
                return (t && t !== key) ? t : (c.iso_3166_1 || '');  
            }).filter(Boolean);  
            var genres = genreLabels(movie, 2);  
            var tmdbRating = movie.vote_average ? parseFloat(movie.vote_average) : 0;  
            var infoParts = [];  
            if (year) infoParts.push(year);  
            if (runtime) infoParts.push(runtime);  
            if (countries.length) infoParts.push(countries.join(', '));  
            if (genres.length) infoParts.push(genres.join(', '));  
            if (pg) infoParts.push(pg);  
            var currentKP = null;  
            var currentQuality = null;  
            var infoEl = $('<span class="fsc-serial-badge"></span>');  
            function rebuildInfo() {  
                var parts = infoParts.slice();  
                if (currentKP !== null && currentKP >= 1) parts.push(currentKP.toFixed(1) + ' KP');  
                else if (tmdbRating >= 1) parts.push(tmdbRating.toFixed(1) + ' TMDB');  
                if (currentQuality) parts.push(currentQuality);  
                infoEl.text(parts.join(' \u2022 '));  
            }  
            rebuildInfo();  
            var valid = function () { return fsc.currentToken === token; };  
            pollEl(valid, render, '.rate--kp:not(.hide)', function (el) {  
                var v = parseFloat(el.find('> div').eq(0).text().replace(',', '.'));  
                return (!isNaN(v) && v > 0) ? v : null;  
            }, function (v) { currentKP = v; rebuildInfo(); });  
            setTimeout(function () {  
                pollEl(valid, render, '.tag--quality', function (el) {  
                    return el.first().text().trim() || null;  
                }, function (v) { currentQuality = v; rebuildInfo(); });  
            }, 300);  
            var serialEl = null;  
            if (isTvCard) {  
                var serialParts = tvStatusParts(movie);  
                var nextText = nextEpisodeText(movie);  
                if (nextText) serialParts[serialParts.length - 1] = nextText;  
                if (serialParts.length) serialEl = $('<span class="fsc-serial-badge"></span>').text(serialParts.join(' \u2022 '));  
            }  
            var movieStatusEl = null;  
            if (!isTvCard) {  
                var movieStatus = movie.status || '';  
                if (movieStatus && movieStatus.toLowerCase() !== 'released') {  
                    var movieParts = [tvStatusLabel(movieStatus)];  
                    if (movie.release_date) movieParts.push(Lampa.Utils.parseTime(movie.release_date).short);  
                    movieStatusEl = $('<span class="fsc-serial-badge"></span>').text(movieParts.join(' \u2022 '));  
                }  
            }  
            var reactEl = buildReactionsEl(e.data && e.data.reactions, 'fsc-serial-badge fsc-reactions-badge', 'fsc-react-icon');  
            var main = $('<div class="fsc-main"></div>');  
            main.append(title);  
            if (isTvCard && serialEl)  
                main.append($('<div class="fsc-center-row"></div>').append(serialEl));  
            else if (!isTvCard && movieStatusEl)  
                main.append($('<div class="fsc-center-row"></div>').append(movieStatusEl));  
            main.append($('<div class="fsc-center-row"></div>').append(infoEl));  
            main.append(buttons);  
            right.find('.fsc-main, .fsc-reactions-badge, .fsc-poster-fallback').remove();  
            right.append(main);  
            if (reactEl) right.append(reactEl);  
            if (!movie.backdrop_path && movie.poster_path)  
                right.prepend($('<img class="fsc-poster-fallback">').attr('src', Lampa.TMDB.image('t/p/original' + movie.poster_path)));  
            if (movie.id) {  
                var titleText = title.text().trim();  
                var split = splitTitle(titleText);  
                if (split) {  
                    title.html(escapeHtml(split[0]) + '<br>' + escapeHtml(split[1]));  
                    title.addClass('fsc-title-split');  
                }  
                fetchImages(mediaType, movie.id, function (imgs) {  
                    if (fsc.currentToken !== token || !imgs || !imgs.logo) return;  
                    title.html('<img class="fsc-logo" src="' + imgs.logo + '" alt="">');  
                    title.removeClass('fsc-title-split');  
                });  
            }  
            if (fullComp.scroll && !fullComp.scroll._fscWrapped) {  
                fullComp.scroll._fscWrapped = true;  
                var origOnScroll = fullComp.scroll.onScroll;  
                fullComp.scroll.onScroll = function (pos) {  
                    if (origOnScroll) origOnScroll(pos);  
                    $('body').toggleClass('fsc--scrolled', pos > 30);  
                };  
            }  
        }, 0);  
    }  
    function fscOnActivity(e) {  
        if (e.type === 'archive' && e.component === 'full') {  
            $('body').addClass('fsc--open').removeClass('fsc--scrolled');  
            if (!Lampa.Storage.field('card_interfice_cover')) $('body').removeClass('card--no-cover');  
            fsc.currentFullComp = e.object && e.object.activity && e.object.activity.component;  
        }  
        if (e.type === 'destroy' && e.component === 'full') {  
            if (fsc.fullTimer) { clearTimeout(fsc.fullTimer); fsc.fullTimer = null; }  
            var destroyedComp = e.object && e.object.activity && e.object.activity.component;  
            if (destroyedComp && destroyedComp.scroll) destroyedComp.scroll._fscWrapped = false;  
            if (destroyedComp === fsc.currentFullComp) {  
                fsc.currentToken = null;  
                fsc.currentFullComp = null;  
                $('body').removeClass('fsc--open fsc--scrolled');  
                if (!Lampa.Storage.field('card_interfice_cover')) $('body').addClass('card--no-cover');  
            }  
        }  
    }  
    function destroyFullCardTV() {  
        fsc.active = false;  
        fsc.currentToken = null;  
        fsc.currentFullComp = null;  
        if (fsc.fullTimer) { clearTimeout(fsc.fullTimer); fsc.fullTimer = null; }  
        $('body').removeClass('fsc--open fsc--scrolled');  
    }  
  
    function start() {  
        if (active) return;  
        active = true;  
        isTV = Lampa.Platform.screen('tv');  
        document.body.classList.add('iface');  
        if (!document.getElementById('interface-lampa-cards'))  
            document.head.insertAdjacentHTML('beforeend', '<style id="interface-lampa-cards">' + cardCss + '</style>');  
        if (isTV) {  
            if (!document.getElementById('interface-lampa-menu'))  
                document.head.insertAdjacentHTML('beforeend', '<style id="interface-lampa-menu">' + menuCss + '</style>');  
            if (!document.getElementById('interface-lampa-fsc'))  
                document.head.insertAdjacentHTML('beforeend', '<style id="interface-lampa-fsc">' + fscCss + '</style>');  
            initFloatingMenu();  
            fsc.active = true;  
        } else {  
            fcm.active = true;  
            window.lampa_settings = window.lampa_settings || {};  
            window.lampa_settings.blur_poster = false;  
            fcmApplyThemeStyle(32);  
        }  
        wb.active = true;  
        initCards();  
    }  
    function destroy() {  
        if (!active) return;  
        active = false;  
        destroyCards();  
        destroyWatchButtons();  
        destroyFullCardMobile();  
        destroyFullCardTV();  
        document.body.classList.remove('iface', 'fcm--open', 'fsc--open', 'fsc--scrolled');  
        ['interface-lampa-cards', 'interface-lampa-menu', 'interface-lampa-fsc', 'interface-lampa-fcm'].forEach(function (id) {  
            var el = document.getElementById(id);  
            if (el) el.remove();  
        });  
        document.documentElement.style.removeProperty('--fm-top');  
    }  
  
    Lampa.Listener.follow('full', function (e) {  
        if (!active || e.type !== 'complite') return;  
        wbOnFull(e);  
        if (isTV) { if (fsc.active) fscOnFull(e); }  
        else if (fcm.active) fcmOnFull(e);  
    });  
    Lampa.Listener.follow('activity', function (e) {  
        if (fsc.active) fscOnActivity(e);  
        if (e.type === 'destroy' && e.component === 'full') {  
            fcm.currentToken = null;  
            $('body').removeClass('fcm--open');  
        }  
    });  
    Lampa.Controller.listener.follow('toggle', function (e) {  
        if (!wb.active || e.name !== 'full_start' || !wb.lastBtn) return;  
        if (wb.focusTimer) clearTimeout(wb.focusTimer);  
        wb.focusTimer = setTimeout(function () {  
            wb.focusTimer = null;  
            if (!wb.active) return;  
            if (!$.contains(document.body, wb.lastBtn)) { wb.lastBtn = null; return; }  
            var cont = $(wb.lastBtn).closest('.full-start-new__buttons');  
            if (cont.length) {  
                cont.find('.button--priority').remove();  
                Lampa.Controller.collectionSet(cont);  
                Lampa.Controller.collectionFocus(wb.lastBtn, cont);  
            }  
        }, 60);  
    });  
    Lampa.Storage.listener.follow('change', function (e) {  
        if (!active) return;  
        if (e.name === 'interface_size') updateFmTop();  
        if (fcm.active && (e.name === 'black_style' || e.name === 'cub_theme')) fcmApplyThemeStyle(32);  
    });  
    Lampa.Listener.follow('resize_end', function () {  
        if (active && isTV) updateFmTop();  
    });  
    Lampa.Listener.follow('app', function (e) {  
        if (e.type === 'ready') start();  
        if (e.type === 'destroy') destroy();  
    });  
    if (window.appready) start();  
})();

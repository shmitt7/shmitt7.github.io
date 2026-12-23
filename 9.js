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
  
    var fscCss = 'body.fsc--open .full-start__background{position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;width:100vw!important;height:100vh!important;z-index:0!important;object-fit:cover!important;-webkit-mask-image:none!important;mask-image:none!important;pointer-events:none!important;filter:none!important;opacity:0;transition:opacity 0.5s ease-in-out}body.fsc--open .full-start__background.loaded{opacity:0.8!important}body.fsc--open .full-start__background.dim{opacity:0!important;transition:opacity 0s!important}body.fsc--open:not(.fsc--scrolled) .background{opacity:0!important;transition:none!important}body.fsc--open.fsc--scrolled .background{opacity:1!important;transition:opacity 0.4s!important}body.fsc--open:not(.fsc--scrolled) .head{background:transparent!important}body.fsc--open .full-start-new{position:relative!important;overflow:visible!important}body.fsc--open .full-start-new__body{min-height:calc(100vh - 6em)!important;align-items:stretch!important;justify-content:center!important;overflow:visible!important}body.fsc--open .full-start-new__right{display:flex!important;flex-direction:column!important;min-height:calc(100vh - 6em)!important;justify-content:flex-end!important;align-items:center!important;text-align:center!important;padding-bottom:0.8em!important;overflow:visible!important;position:relative!important}body.fsc--open.fsc--scrolled .full-start-new__right{min-height:0!important}body.fsc--open .full-start-new__left{display:none!important}body.fsc--open .full-start-new__right>*:not(.fsc-main):not(.fsc-poster-fallback):not(.fsc-reactions-badge){display:none!important}.fsc-main{display:flex!important;flex-direction:column!important;align-items:center!important;width:100%!important}.fsc-center-row{display:flex;justify-content:center;margin-bottom:0.3em}.fsc-center-row:empty{display:none}.fsc-serial-badge{display:inline-flex;align-items:center;padding:0.25em 0.7em;background:rgba(0,0,0,0.45);color:#fff;font-size:1.05em;font-weight:500;border-radius:0.4em;white-space:nowrap}.fsc-reactions-badge{margin-top:0.4em}.fsc-react-icon{width:1em;height:1em;flex-shrink:0;margin-right:0.3em}.fsc-logo{max-width:20em;max-height:6em;object-fit:contain}.fsc-poster-fallback{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);max-width:14em;border-radius:0.6em;z-index:-1;opacity:0.9}body.fsc--open .full-start-new__title{text-align:center!important;font-size:2.2em!important;line-height:1.15!important}body.fsc--open .full-start-new__title.fsc-title-split span{display:block}body.fsc--open .full-start-new__buttons{justify-content:center!important}';  
  
    var allGenres = {  
        28:'Боевик',12:'Приключения',16:'Мультфильм',35:'Комедия',80:'Криминал',  
        99:'Документальный',18:'Драма',10751:'Семейный',14:'Фэнтези',36:'История',  
        27:'Ужасы',10402:'Музыка',9648:'Детектив',10749:'Мелодрама',878:'Фантастика',  
        10770:'Телефильм',53:'Триллер',10752:'Военный',37:'Вестерн',10759:'Экшен',  
        10762:'Детский',10763:'Новости',10764:'Реалити-шоу',10765:'НФ и Фэнтези',  
        10766:'Мыльная опера',10767:'Ток-шоу',10768:'Война и Политика'  
    };  
    var TITLE_SEPS = [': ', ' - ', ' \u2013', ' \u2014'];  
    var MONTHS = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];  
  
    function daysUntil(dateStr) {  
        var d = Lampa.Utils.parseToDate(dateStr);  
        return d ? Math.ceil((d.getTime() - Date.now()) / 86400000) : 999;  
    }  
    function formatDateLabel(dateStr, prefix) {  
        var d = Lampa.Utils.parseToDate(dateStr);  
        if (!d) return '';  
        return (prefix || '') + d.getDate() + ' ' + MONTHS[d.getMonth()];  
    }  
    function tvStatusLabel(status) {  
        return Lampa.Lang.translate('tv_status_' + (status || '').toLowerCase().replace(/ /g, '_'));  
    }  
    function formatRuntime(min) {  
        if (!min || min <= 0) return '';  
        var h = Math.floor(min / 60);  
        return (h > 0 ? h + '\u0447 ' : '') + (min % 60) + '\u043C';  
    }  
    function formatBudget(b) {  
        if (!b || b <= 0) return '';  
        if (b >= 1000000000) return Math.round(b / 100000000) / 10 + ' \u043C\u043B\u0440\u0434 $';  
        if (b >= 1000000) return Math.round(b / 1000000) + ' \u043C\u043B\u043D $';  
        return Math.round(b / 1000) + ' \u0442\u044B\u0441 $';  
    }  
    function genreLabels(movie, max) {  
        var result = [];  
        (movie.genres || []).forEach(function (g) {  
            if (!g || result.length >= (max || 2)) return;  
            var name = Lampa.Utils.capitalizeFirstLetter(typeof g === 'object' ? g.name : g);  
            if (name && result.indexOf(name) === -1) result.push(name);  
        });  
        if (!result.length && movie.genre_ids) {  
            movie.genre_ids.forEach(function (id) {  
                if (result.length < (max || 2) && allGenres[id]) result.push(allGenres[id]);  
            });  
        }  
        return result;  
    }  
    function splitTitle(text) {  
        if (!text || text.length <= 30) return null;  
        for (var i = 0; i < TITLE_SEPS.length; i++) {  
            var sep = TITLE_SEPS[i];  
            var idx = text.indexOf(sep);  
            if (idx > 2 && idx + sep.length < text.length - 2) {  
                var p2 = text.slice(idx + sep.length);  
                if (p2.length >= 3) return [text.slice(0, idx), p2];  
            }  
        }  
        return null;  
    }  
    function escapeHtml(s) {  
        return (s + '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');  
    }  
    function pollEl(valid, render, selector, extract, onFound, attempt) {  
        attempt = attempt || 0;  
        if (!valid() || attempt > 30) return;  
        var el = render.find(selector);  
        if (el.length) {  
            var val = extract(el);  
            if (val !== null && val !== undefined) onFound(val);  
        } else {  
            setTimeout(function () { pollEl(valid, render, selector, extract, onFound, attempt + 1); }, 500);  
        }  
    }  
    function buildReactionsEl(reactions, badgeClass, iconClass) {  
        if (!Lampa.Storage.field('card_interfice_reactions')) return null;  
        if (window.lampa_settings && window.lampa_settings.disable_features && window.lampa_settings.disable_features.reactions) return null;  
        if (!reactions || !reactions.length) return null;  
        var el = $('<span class="' + badgeClass + '"></span>');  
        var added = 0;  
        reactions.forEach(function (r) {  
            if (!r || !r.url || added >= 3) return;  
            el.append($('<img class="' + iconClass + '">').attr('src', r.url));  
            if (r.counter) el.append(document.createTextNode(' ' + Lampa.Utils.bigNumberToShort(r.counter) + ' '));  
            added++;  
        });  
        return added ? el : null;  
    }  
    function tvStatusParts(movie) {  
        var parts = [];  
        var lastEp = movie.last_episode_to_air;  
        var curSeason = lastEp ? lastEp.season_number : 0;  
        var totalSeasons = movie.number_of_seasons || 0;  
        var totalEpisodes = movie.number_of_episodes || 0;  
        var aired = 0;  
        if (movie.seasons && lastEp) {  
            for (var i = 0; i < movie.seasons.length; i++) {  
                var s = movie.seasons[i];  
                if (s.season_number > 0 && s.season_number < curSeason) aired += s.episode_count || 0;  
            }  
            aired += lastEp.episode_number || 0;  
        }  
        var hasNext = false;  
        var next = movie.next_episode_to_air;  
        if (next && next.air_date && daysUntil(next.air_date) > 0) hasNext = true;  
        var status = movie.status || '';  
        if (status && !(status === 'Returning Series' && hasNext)) parts.push(tvStatusLabel(status));  
        if (totalSeasons > 0)  
            parts.push(Lampa.Lang.translate('title_seasons') + ': ' + ((curSeason > 0 && curSeason < totalSeasons) ? curSeason + '/' + totalSeasons : totalSeasons));  
        if (totalEpisodes > 0)  
            parts.push(Lampa.Lang.translate('title_episodes') + ': ' + ((aired > 0 && aired < totalEpisodes) ? aired + '/' + totalEpisodes : totalEpisodes));  
        if (hasNext)  
            parts.push(Lampa.Lang.translate('full_next_episode') + ': ' + Lampa.Utils.parseTime(next.air_date).short + ' / ' + Lampa.Lang.translate('full_episode_days_left') + ': ' + daysUntil(next.air_date));  
        return parts;  
    }  
    function buildInfoParts(movie, render) {  
        var parts = [];  
        var rel = (movie.release_date || movie.first_air_date || '') + '';  
        if (rel) parts.push(rel.slice(0, 4));  
        var rt = (movie.episode_run_time || [])[0] || movie.runtime || 0;  
        if (rt > 0) parts.push(formatRuntime(rt));  
        var countries = (movie.production_countries || []).slice(0, 2).map(function (c) {  
            var key = 'country_' + (c.iso_3166_1 || '').toLowerCase();  
            var t = Lampa.Lang.translate(key);  
            return (t && t !== key) ? t : (c.name || c.iso_3166_1 || '');  
        }).filter(Boolean);  
        if (countries.length) parts.push(countries.join(', '));  
        var genres = genreLabels(movie, 2);  
        if (genres.length) parts.push(genres.join(', '));  
        if (render) {  
            var pg = render.find('.full-start__pg').not('.hide').first().text().trim();  
            if (pg) parts.push(pg);  
        }  
        return parts;  
    }  
  
    var imgCache = {};  
    var imgCacheSize = 0;  
    var imgInFlight = {};  
    function pickRuLogo(logos) {  
        var ru = (logos || []).filter(function (l) {  
            return l.file_path && l.file_path.slice(-4) !== '.svg' && l.iso_639_1 === 'ru';  
        }).sort(function (a, b) { return (b.vote_average || 0) - (a.vote_average || 0); });  
        return ru.length ? Lampa.TMDB.image('t/p/original' + ru[0].file_path) : null;  
    }  
    function pickTextlessPoster(posters) {  
        var tl = (posters || []).filter(function (p) {  
            return p.file_path && p.file_path.slice(-4) !== '.svg' && p.iso_639_1 === null;  
        }).sort(function (a, b) { return (b.vote_average || 0) - (a.vote_average || 0); });  
        return tl.length ? Lampa.TMDB.image('t/p/original' + tl[0].file_path) : null;  
    }  
    function fetchImages(mediaType, id, cb) {  
        var key = mediaType + '_' + id;  
        if (imgCache[key] !== undefined) { cb(imgCache[key]); return; }  
        if (imgInFlight[key]) { imgInFlight[key].push(cb); return; }  
        imgInFlight[key] = [cb];  
        network.silent(  
            Lampa.TMDB.api(mediaType + '/' + id + '/images?api_key=' + Lampa.TMDB.key() + '&language=ru&include_image_language=ru,null'),  
            function (data) {  
                if (imgCacheSize > 200) { imgCache = {}; imgCacheSize = 0; }  
                imgCache[key] = { logo: pickRuLogo(data && data.logos), poster: pickTextlessPoster(data && data.posters) };  
                imgCacheSize++;  
                var q = imgInFlight[key] || [];  
                delete imgInFlight[key];  
                for (var i = 0; i < q.length; i++) q[i](imgCache[key]);  
            },  
            function () {  
                var q = imgInFlight[key] || [];  
                delete imgInFlight[key];  
                for (var i = 0; i < q.length; i++) q[i](null);  
            },  
            false,  
            { cache: { life: 1440 }, timeout: 10000 }  
        );  
    }  
  
    var fmHead = null;  
    function updateFmTop() {  
        if (!fmHead || !fmHead.isConnected) fmHead = document.querySelector('.head');  
        document.documentElement.style.setProperty('--fm-top', (fmHead ? fmHead.getBoundingClientRect().height : 0) + 'px');  
    }  
  
    var cards = { observer: null, inFlight: {} };  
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
        if (status && status.parentNode !== statusRow) statusRow.appendChild(status);  
        if (type && type.parentNode !== badge) badge.insertBefore(type, badgeRight);  
        if (quality && quality.parentNode !== badgeRight) badgeRight.insertBefore(quality, vote && vote.parentNode === badgeRight ? vote : null);  
        if (vote && vote.parentNode !== badgeRight) badgeRight.appendChild(vote);  
    }  
    function processOverlay(card) {  
        var view = card.querySelector('.card__view');  
        if (!view || view.querySelector('.card__overlay')) return;  
        var overlay = document.createElement('div');  
        overlay.className = 'card__overlay';  
        var title = document.createElement('div');  
        title.className = 'card__overlay-title';  
        var data = card.card_data || {};  
        var titleEl = card.querySelector('.card__title');  
        title.textContent = data.title || data.name || (titleEl ? titleEl.textContent : '') || '';  
        overlay.appendChild(title);  
        var statusRow = document.createElement('div');  
        statusRow.className = 'card__status-row';  
        overlay.appendChild(statusRow);  
        var badge = document.createElement('div');  
        badge.className = 'card__badge';  
        var year = ((data.release_date || data.first_air_date || data.release_year || '') + '').slice(0, 4);  
        if (!year) {  
            var ageEl = card.querySelector('.card__age');  
            if (ageEl) year = (ageEl.textContent.match(/\d{4}/) || [''])[0];  
        }  
        if (year) {  
            var yearEl = document.createElement('span');  
            yearEl.className = 'card__badge-year';  
            yearEl.textContent = year;  
            badge.appendChild(yearEl);  
        }  
        var genreEl = document.createElement('span');  
        genreEl.className = 'card__badge-genre';  
        var gids = data.genre_ids || [];  
        var gtext = [];  
        for (var i = 0; i < gids.length && gtext.length < 2; i++) {  
            if (allGenres[gids[i]]) gtext.push(allGenres[gids[i]]);  
        }  
        genreEl.textContent = gtext.join(', ');  
        badge.appendChild(genreEl);  
        var badgeRight = document.createElement('div');  
        badgeRight.className = 'card__badge-right';  
        badge.appendChild(badgeRight);  
        overlay.appendChild(badge);  
        view.appendChild(overlay);  
        relocateExisting(card);  
    }  
    function getTVLabelInfo(info) {  
        var status = info.status;  
        var last = info.last_episode_to_air;  
        var next = info.next_episode_to_air;  
        var episodeText = '';  
        if (last && last.season_number)  
            episodeText = 'S' + last.season_number + 'E' + last.episode_number;  
        var notAiredYet = info.first_air_date && daysUntil(info.first_air_date) > 0;  
        var year = (info.first_air_date || '').split('-')[0];  
        if (!episodeText || notAiredYet) {  
            if (status === 'Returning Series' || (notAiredYet && status === 'In Production')) {  
                if (notAiredYet && info.first_air_date) return { text: formatDateLabel(info.first_air_date, 'Премьера '), icon: '✦', color: '#E040FB' };  
                var dl = formatDateLabel(info.first_air_date, '');  
                return { text: dl || 'Онгоинг', icon: '▶', color: '#00E676' };  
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
            var nd = (next && next.air_date) ? daysUntil(next.air_date) : 999;  
            if (nd >= 0 && nd <= 8) return { text: episodeText, icon: '▶', color: '#00E676' };  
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
        var rd = info.release_date;  
        var year = (rd || '').split('-')[0];  
        if (status === 'Rumored') return { text: 'По слухам' + (year ? ' ' + year : ''), icon: '❱', color: '#E040FB' };  
        if (status === 'Planned') return { text: 'Запланировано' + (year ? ' ' + year : ''), icon: '❱', color: '#E040FB' };  
        if (status === 'In Production' || status === 'Post Production') {  
            if (!rd) return { text: 'В производстве', icon: '❱', color: '#E040FB' };  
            return { text: formatDateLabel(rd, 'Премьера '), icon: '✦', color: '#E040FB' };  
        }  
        if (status === 'Canceled') return { text: 'Отменён', icon: '✘', color: '#FF5252' };  
        return null;  
    }  
    function applyLabel(card, info, isTvCard) {  
        if (!active || card._tvsDone) return;  
        card._tvsDone = true;  
        if (!info || !card.card_data || card.card_data.id !== info.id) return;  
        var li = isTvCard ? getTVLabelInfo(info) : getMovieLabelInfo(info);  
        if (!li || !li.text) return;  
        var view = card.querySelector('.card__view');  
        if (!view) return;  
        var label = document.createElement('div');  
        label.className = 'card__status';  
        var icon = document.createElement('span');  
        icon.className = 'tvs-icon';  
        icon.style.color = li.color;  
        icon.textContent = li.icon;  
        var text = document.createElement('span');  
        text.className = 'tvs-text';  
        text.textContent = li.text;  
        label.appendChild(icon);  
        label.appendChild(text);  
        var statusRow = card.querySelector('.card__status-row');  
        if (statusRow) statusRow.appendChild(label);  
        else view.appendChild(label);  
    }  
    function loadCardStatus(card, data) {  
        if (!active || card._tvsDone) return;  
        if (data.known_for_department !== undefined || (data.profile_path && !data.poster_path && !data.backdrop_path)) {  
            card._tvsDone = true;  
            return;  
        }  
        var isTvCard = !!(data.original_name || data.first_air_date);  
        if (!(isTvCard || data.release_date || data.original_title)) { card._tvsDone = true; return; }  
        var key = (isTvCard ? 'tv' : 'movie') + '_' + data.id;  
        if (cards.inFlight[key]) { cards.inFlight[key].push(card); return; }  
        cards.inFlight[key] = [card];  
        network.silent(  
            Lampa.TMDB.api((isTvCard ? 'tv/' : 'movie/') + data.id + '?api_key=' + Lampa.TMDB.key()),  
            function (resp) {  
                var q = cards.inFlight[key] || [];  
                delete cards.inFlight[key];  
                for (var i = 0; i < q.length; i++) applyLabel(q[i], resp, isTvCard);  
            },  
            function () {  
                var q = cards.inFlight[key] || [];  
                delete cards.inFlight[key];  
                for (var i = 0; i < q.length; i++) q[i]._tvsDone = true;  
            },  
            false,  
            { cache: { life: 1440 }, timeout: 10000 }  
        );  
    }  
    function onCardVisible() {  
        this.removeEventListener('visible', onCardVisible);  
        if (!active || this._tvsDone) return;  
        if (this.card_data) loadCardStatus(this, this.card_data);  
    }  
    function resetCard(card) {  
        var overlay = card.querySelector('.card__overlay');  
        if (overlay) overlay.remove();  
        [].forEach.call(card.querySelectorAll('.card__status'), function (el) { el.remove(); });  
        card._tvsDone = false;  
        card._tvsAttached = false;  
        card.removeAttribute('data-list-card');  
    }  
    function handleCard(card) {  
        if (!active) return;  
        var dataId = card.card_data && card.card_data.id;  
        if (card._csDataId !== undefined && dataId && card._csDataId !== dataId) resetCard(card);  
        if (dataId) card._csDataId = dataId;  
        if (card._tvsAttached) return;  
        card._tvsAttached = true;  
        if (!card.getAttribute('data-list-card')) {  
            card.setAttribute('data-list-card', '1');  
            processOverlay(card);  
        }  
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
            var p = findParentCard(node);  
            if (p && p.getAttribute('data-list-card')) relocateExisting(p);  
        }  
        if (node.querySelectorAll) [].forEach.call(node.querySelectorAll('.card'), handleCard);  
    }  
    function initCards() {  
        if (!cards.observer) {  
            cards.observer = new MutationObserver(function (mutations) {  
                if (!active) return;  
                for (var i = 0; i < mutations.length; i++) {  
                    var added = mutations[i].addedNodes;  
                    for (var j = 0; j < added.length; j++) processNode(added[j]);  
                }  
            });  
        }  
        cards.observer.observe(document.body, { childList: true, subtree: true });  
        [].forEach.call(document.querySelectorAll('.card'), handleCard);  
    }  
    function destroyCards() {  
        cards.inFlight = {};  
        if (cards.observer) { cards.observer.disconnect(); cards.observer = null; }  
        [].forEach.call(document.querySelectorAll('.card__overlay'), function (el) { el.remove(); });  
        [].forEach.call(document.querySelectorAll('.card__status'), function (el) { el.remove(); });  
        [].forEach.call(document.querySelectorAll('.card[data-list-card]'), function (el) {  
            el.removeAttribute('data-list-card');  
            el._tvsAttached = false;  
            el._tvsDone = false;  
            delete el._csDataId;  
        });  
    }  
  
    var WB_ICONS = {  
        play: '<svg width="24" height="24" viewBox="0 0 48 48"><path fill="#3B82F6" d="M16.5 7.4C13 5.5 8.6 7.4 8.6 11.6v24.8c0 4.2 4.4 6.1 7.9 4.2l21.8-12.4c3.5-2 3.5-6.4 0-8.4z"/></svg>',  
        '.view--torrent': '<svg width="24" height="24" viewBox="0 0 48 48"><path fill="#4caf50" d="M23.501,44.125c11.016,0,20-8.984,20-20c0-11.015-8.984-20-20-20c-11.016,0-20,8.985-20,20C3.501,35.141,12.485,44.125,23.501,44.125z"/><path fill="#fff" d="M43.252,27.114C39.718,25.992,38.055,19.625,34,11l-7,1.077c1.615,4.905,8.781,16.872,0.728,18.853C20.825,32.722,17.573,20.519,15,14l-8,2l10.178,27.081c1.991,0.67,4.112,1.044,6.323,1.044c0.982,0,1.941-0.094,2.885-0.232l-4.443-8.376c6.868,1.552,12.308-0.869,12.962-6.203c1.727,2.29,4.089,3.183,6.734,3.172C42.419,30.807,42.965,29.006,43.252,27.114z"/></svg>',  
        '.view--trailer': '<svg width="24" height="24" viewBox="0 0 48 48"><path d="M47.044 12.3709C46.7726 11.3497 46.2378 10.4178 45.493 9.66822C44.7483 8.91869 43.8197 8.37791 42.8003 8.1C39.0476 7.09091 24.0476 7.09091 24.0476 7.09091C24.0476 7.09091 9.04761 7.09091 5.29488 8.1C4.27547 8.37791 3.34693 8.91869 2.60218 9.66822C1.85744 10.4178 1.32262 11.3497 1.05124 12.3709C0.0476075 16.14 0.0476074 24 0.0476074 24C0.0476074 24 0.0476075 31.86 1.05124 35.6291C1.32262 36.6503 1.85744 37.5822 2.60218 38.3318C3.34693 39.0813 4.27547 39.6221 5.29488 39.9C9.04761 40.9091 24.0476 40.9091 24.0476 40.9091C24.0476 40.9091 39.0476 40.9091 42.8003 39.9C43.8197 39.6221 44.7483 39.0813 45.493 38.3318C46.2378 37.5822 46.7726 36.6503 47.044 35.6291C48.0476 31.86 48.0476 24 48.0476 24C48.0476 24 48.0476 16.14 47.044 12.3709Z" fill="#FF0302"/><path d="M19.1385 31.1373V16.8628L31.684 24.0001L19.1385 31.1373Z" fill="#FEFEFE"/></svg>'  
    };  
    var wb = { active: false, renderTimer: null, focusTimer: null, lastBtn: null };  
    function wbSetIcon(btn, svg) {  
        var old = btn.find('svg');  
        if (old.length) old.replaceWith(svg);  
    }  
    function wbTrackFocus(el, start) {  
        el.on('hover:focus hover:hover hover:touch', function (ev) {  
            if (start) start.last = ev.target;  
            wb.lastBtn = ev.target;  
        });  
    }  
    function wbClone(src, selector, start) {  
        var clon = src.clone();  
        clon.removeClass('hide').addClass('selector button--extracted');  
        clon.on('hover:enter', function () { src.trigger('hover:enter'); });  
        wbTrackFocus(clon, start);  
        wbSetIcon(clon, WB_ICONS[selector]);  
        return clon;  
    }  
    function wbPlayClone(card, play, start) {  
        var clon = play.clone();  
        clon.removeClass('hide button--play').addClass('selector button--extracted');  
        clon.off();  
        wbTrackFocus(clon, start);  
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
    function wbOnFull(e) {  
        var act = e.object && e.object.activity;  
        if (!act) return;  
        var start = e.link && e.link.items && e.link.items[0];  
        var card = $(act.render());  
        if (wb.renderTimer) clearTimeout(wb.renderTimer);  
        wb.renderTimer = setTimeout(function () {  
            wb.renderTimer = null;  
            if (!wb.active) return;  
            var cont = card.find('.full-start-new__buttons');  
            var play = cont.find('.button--play').not('.button--extracted').first();  
            if (!cont.length || !play.length) return;  
            if (Lampa.Storage.get('full_btn_priority')) Lampa.Storage.set('full_btn_priority', '');  
            card.find('.full-start-new__buttons .button--priority').remove();  
            cont.find('.button--extracted').remove();  
            var torrent = card.find('.buttons--container > .view--torrent').first();  
            var trailer = card.find('.buttons--container > .view--trailer').first();  
            var firstBtn = null;  
            if (torrent.length && !torrent.hasClass('hide')) {  
                var tc = wbClone(torrent, '.view--torrent', start);  
                play.before(tc);  
                firstBtn = tc;  
            }  
            var pc = wbPlayClone(card, play, start);  
            play.before(pc);  
            if (!firstBtn) firstBtn = pc;  
            if (trailer.length && !trailer.hasClass('hide')) {  
                var rc = wbClone(trailer, '.view--trailer', start);  
                pc.after(rc);  
            }  
            card.find('.buttons--container > .full-start__button').not('.view--torrent, .view--trailer').filter(function () {  
                return !$(this).hasClass('hide');  
            }).addClass('button--menu-item');  
            card.find('.buttons--container > .full-start__button').addClass('hide');  
            play.addClass('hide');  
            if (wb.focusTimer) clearTimeout(wb.focusTimer);  
            wb.focusTimer = setTimeout(function () {  
                wb.focusTimer = null;  
                Lampa.Controller.collectionSet(cont);  
                var saved = (wb.lastBtn && $.contains(cont[0], wb.lastBtn)) ? wb.lastBtn : null;  
                Lampa.Controller.collectionFocus(saved || firstBtn[0], cont);  
            }, 50);  
        }, 100);  
    }  
    function destroyWatchButtons() {  
        wb.active = false;  
        if (wb.renderTimer) { clearTimeout(wb.renderTimer); wb.renderTimer = null; }  
        if (wb.focusTimer) { clearTimeout(wb.focusTimer); wb.focusTimer = null; }  
        wb.lastBtn = null;  
    }  
  
    var fcm = { active: false, currentToken: null, styleEl: null };  
    function fcmApplyThemeStyle(gp) {  
        var computed = getComputedStyle(document.body).backgroundColor;  
        var m = computed && computed.match(/(\d+),\s*(\d+),\s*(\d+)/);  
        var rgb = m ? m[1] + ',' + m[2] + ',' + m[3] : (Lampa.Storage.field('black_style') ? '0,0,0' : '29,31,32');  
        gp = gp || 32;  
        if (!fcm.styleEl || !fcm.styleEl.isConnected) {  
            fcm.styleEl = document.createElement('style');  
            fcm.styleEl.id = 'interface-lampa-fcm';  
            document.head.appendChild(fcm.styleEl);  
        }  
        fcm.styleEl.textContent =  
            'body.fcm--open .full-start-new__poster{position:relative!important;overflow:hidden!important;padding-bottom:150%!important;background:transparent!important}' +  
            'body.fcm--open .full-start-new__img{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;object-fit:cover!important}' +  
            'body.fcm--open .full--poster.fcm-loading{opacity:0!important}' +  
            'body.fcm--open .full-start-new__poster::after{content:""!important;position:absolute!important;left:0!important;right:0!important;bottom:0!important;height:' + gp + '%!important;background:linear-gradient(to bottom,rgba(' + rgb + ',0) 0%,rgba(' + rgb + ',1) 100%)!important;pointer-events:none!important;z-index:1!important}' +  
            'body.fcm--open .full-start-new__right{position:relative!important;z-index:2!important;border-radius:0!important;background:transparent!important;padding-top:0.6em!important;display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important}' +  
            'body.fcm--open .full-start-new__right>*:not(.fcm-row):not(.full-start-new__buttons){display:none!important}' +  
            '.fcm-row{width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:.35em}' +  
            '.fcm-row:empty{display:none}' +  
            '.fcm-row--title{margin-bottom:.15em}' +  
            '.fcm-title-text{font-size:2em;font-weight:600;line-height:1.15;text-shadow:0 2px 10px rgba(0,0,0,.9)}' +  
            '.fcm-logo{max-width:16em;max-height:4.5em;object-fit:contain}' +  
            '.fcm-tagline{font-size:1.15em;opacity:.85;text-shadow:0 2px 8px rgba(0,0,0,.9)}' +  
            '.fcm-badge{display:inline-flex;align-items:center;min-height:1.6em;padding:0 .55em;background:rgba(255,255,255,.08);color:#fff;font-size:1.05em;font-weight:600;border-radius:.35em;white-space:nowrap;border:1px solid rgba(255,255,255,.2);margin:.12em;box-sizing:border-box}' +  
            '.fcm-row--next-episode .fcm-badge{max-width:92%;white-space:normal;text-align:center}' +  
            '.fcm-react-icon{width:1em;height:1em;flex-shrink:0}' +  
            'body.fcm--open .full-start-new__buttons{margin-top:.6em!important;order:99!important}';  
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
                var next = movie.next_episode_to_air;  
                var hasNext = next && next.air_date && daysUntil(next.air_date) > 0;  
                if (hasNext) {  
                    rowNext.append($('<span class="fcm-badge"></span>').text(parts.pop()));  
                }  
                if (parts.length) rowStatus.append($('<span class="fcm-badge"></span>').text(parts.join(' \u2022 ')));  
            }  
            var rowInfo = $('<div class="fcm-row fcm-row--info"></div>');  
            var infoParts = buildInfoParts(movie, null);  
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
            var extractRate = function (el) {  
                var v = parseFloat(el.find('> div').eq(0).text().replace(',', '.'));  
                return (!isNaN(v) && v > 0) ? v : null;  
            };  
            pollEl(valid, render, '.rate--kp:not(.hide)', extractRate, function (v) { ratings.kp = v; rebuildRate(); });  
            pollEl(valid, render, '.rate--imdb:not(.hide)', extractRate, function (v) { ratings.imdb = v; rebuildRate(); });  
            var reactEl = buildReactionsEl(e.data && e.data.reactions, 'fcm-badge fcm-reactions-badge', 'fcm-react-icon');  
            var rowReact = $('<div class="fcm-row fcm-row--reactions"></div>');  
            if (reactEl) rowReact.append(reactEl);  
            right.find('.fcm-row').remove();  
            right.append(rowTitle).append(rowTagline).append(rowStatus).append(rowNext).append(rowInfo).append(rowMeta).append(rowRate).append(rowReact);  
            var buttons = render.find('.full-start-new__buttons');  
            if (buttons.length) right.append(buttons);  
            var titleText = movie.title || movie.name || '';  
            var split = splitTitle(titleText);  
            if (split) titleSpan.html(escapeHtml(split[0]) + '<br>' + escapeHtml(split[1]));  
            else titleSpan.text(titleText);  
            if (movie.id) {  
                fetchImages(mediaType, movie.id, function (imgs) {  
                    if (fcm.currentToken !== token) return;  
                    if (imgs && imgs.logo) titleSpan.html('<img class="fcm-logo" src="' + imgs.logo + '" alt="">');  
                    if (posterImg) {  
                        if (imgs && imgs.poster) {  
                            var applyPoster = function () {  
                                posterImg.src = imgs.poster;  
                                posterImg.classList.remove('fcm-loading');  
                            };  
                            if (posterImg.src) applyPoster();  
                            else pollEl(valid, render, '.full--poster[src]', function () { return true; }, applyPoster);  
                        } else {  
                            posterImg.classList.remove('fcm-loading');  
                        }  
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
            var tmdbRating = movie.vote_average ? parseFloat(movie.vote_average) : 0;  
            var infoParts = buildInfoParts(movie, render);  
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
                if (serialParts.length) serialEl = $('<span class="fsc-serial-badge"></span>').text(serialParts.join(' \u2022 '));  
            }  
            var movieStatusEl = null;  
            if (!isTvCard) {  
                var ms = movie.status || '';  
                if (ms && ms.toLowerCase() !== 'released') {  
                    var mp = [tvStatusLabel(ms)];  
                    if (movie.release_date) mp.push(Lampa.Utils.parseTime(movie.release_date).short);  
                    movieStatusEl = $('<span class="fsc-serial-badge"></span>').text(mp.join(' \u2022 '));  
                }  
            }  
            var reactEl = buildReactionsEl(e.data && e.data.reactions, 'fsc-serial-badge fsc-reactions-badge', 'fsc-react-icon');  
            var main = $('<div class="fsc-main"></div>');  
            main.append(title);  
            if (isTvCard && serialEl) main.append($('<div class="fsc-center-row"></div>').append(serialEl));  
            else if (!isTvCard && movieStatusEl) main.append($('<div class="fsc-center-row"></div>').append(movieStatusEl));  
            main.append($('<div class="fsc-center-row"></div>').append(infoEl));  
            main.append(buttons);  
            right.find('.fsc-main, .fsc-reactions-badge, .fsc-poster-fallback').remove();  
            right.append(main);  
            if (reactEl) right.append(reactEl);  
            if (!movie.backdrop_path && movie.poster_path)  
                right.prepend($('<img class="fsc-poster-fallback">').attr('src', Lampa.TMDB.image('t/p/original' + movie.poster_path)));  
            if (movie.id) {  
                var split = splitTitle(title.text().trim());  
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
            var dc = e.object && e.object.activity && e.object.activity.component;  
            if (dc && dc.scroll) dc.scroll._fscWrapped = false;  
            if (dc === fsc.currentFullComp) {  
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
            fsc.active = true;  
            updateFmTop();  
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
        if (e.name === 'interface_size' && isTV) updateFmTop();  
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

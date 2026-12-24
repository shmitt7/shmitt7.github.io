(function () {  
    if (window.lampaFullCardPack) return;  
    window.lampaFullCardPack = true;  
    var network = new Lampa.Reguest();  
    var imgCache = {};  
    var isTvPlatform = Lampa.Platform.screen('tv');  
    function cacheSet(key, val) {  
        if (Object.keys(imgCache).length > 200) imgCache = {};  
        imgCache[key] = val;  
    }  
    function escapeHtml(s) {  
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');  
    }  
    function statusLabel(status) {  
        return Lampa.Lang.translate('tv_status_' + status.toLowerCase().replace(/ /g, '_'));  
    }  
    function formatRuntime(min) {  
        if (!min || min <= 0) return '';  
        var h = Math.floor(min / 60);  
        return (h > 0 ? h + 'ч ' : '') + (min % 60) + 'м';  
    }  
    function formatBudget(budget) {  
        if (!budget || budget <= 0) return '';  
        if (budget >= 1000000000) return Math.round(budget / 100000000) / 10 + ' млрд $';  
        if (budget >= 1000000) return Math.round(budget / 1000000) + ' млн $';  
        return Math.round(budget / 1000) + ' тыс $';  
    }  
    function formatDate(dateStr) {  
        var p = (dateStr || '').split('-');  
        return p.length === 3 ? p[2] + '.' + p[1] + '.' + p[0] : dateStr;  
    }  
    function daysUntil(dateStr) {  
        return Math.ceil((Lampa.Utils.parseToDate(dateStr).getTime() - Date.now()) / 86400000);  
    }  
    function buildReactionsEl(reactionsData, badgeClass, iconClass) {  
        if (!Lampa.Storage.field('card_interfice_reactions') || (window.lampa_settings && window.lampa_settings.disable_features && window.lampa_settings.disable_features.reactions)) return null;  
        if (!reactionsData || !reactionsData.result || !reactionsData.result.length) return null;  
        var map = {};  
        reactionsData.result.forEach(function (r) { map[r.type] = r.counter || 0; });  
        var think = map.think || 0;  
        var pos = (map.fire || 0) + (map.nice || 0) + Math.floor(think / 2);  
        var neg = (map.bore || 0) + (map.shit || 0) + Math.ceil(think / 2);  
        if (!pos && !neg) return null;  
        var base = Lampa.Utils.protocol() + Lampa.Manifest.cub_domain + '/img/reactions/';  
        var el = $('<span class="' + badgeClass + '"></span>');  
        el.html('<span style="display:inline-flex;align-items:center;' + (pos > neg ? 'color:#6fcf6f' : 'color:#fff') + '"><img class="' + iconClass + '" src="' + base + 'fire.svg" style="margin-right:0.2em">' + Lampa.Utils.bigNumberToShort(pos) + '</span><span style="color:#fff;margin:0 0.3em">•</span><span style="display:inline-flex;align-items:center;' + (neg > pos ? 'color:#e05555' : 'color:#fff') + '"><img class="' + iconClass + '" src="' + base + 'shit.svg" style="margin-right:0.2em">' + Lampa.Utils.bigNumberToShort(neg) + '</span>');  
        return el;  
    }  
    function pickImage(list, lang) {  
        var filtered = (list || []).filter(function (p) {  
            return p.file_path && p.file_path.slice(-4) !== '.svg' && p.iso_639_1 === lang;  
        }).sort(function (a, b) { return (b.vote_average || 0) - (a.vote_average || 0); });  
        return filtered.length ? Lampa.TMDB.image('t/p/original' + filtered[0].file_path) : null;  
    }  
    function fetchImages(mediaType, id, cb) {  
        var cacheKey = mediaType + '_' + id;  
        if (imgCache[cacheKey] !== undefined) { cb(imgCache[cacheKey]); return; }  
        var url = Lampa.TMDB.api(mediaType + '/' + id + '/images?api_key=' + Lampa.TMDB.key() + '&language=ru&include_image_language=ru,null');  
        network.silent(url, function (data) {  
            cacheSet(cacheKey, { logo: pickImage(data.logos, 'ru'), poster: pickImage(data.posters, null) });  
            cb(imgCache[cacheKey]);  
        }, function () { cb(null); }, false, { cache: { life: 1440 } });  
    }  
    function pollEl(render, isActive, selector, extract, onFound, attempt) {  
        if (!isActive() || attempt > 30) return;  
        var el = render.find(selector);  
        if (el.length) {  
            var val = extract(el);  
            if (val !== null && val !== undefined) onFound(val);  
        } else {  
            setTimeout(function () { pollEl(render, isActive, selector, extract, onFound, attempt + 1); }, 500);  
        }  
    }  
    function extractRate(el) {  
        var v = parseFloat(el.find('> div').eq(0).text().replace(',', '.'));  
        return (!isNaN(v) && v > 0) ? v : null;  
    }  
    function extractText(el) {  
        return el.first().text().trim() || null;  
    }  
    function serialInfo(movie) {  
        var last = movie.last_episode_to_air;  
        var next = movie.next_episode_to_air;  
        var currentSeason = last ? last.season_number : 0;  
        var totalSeasons = movie.number_of_seasons || 0;  
        var totalEpisodes = movie.number_of_episodes || 0;  
        var airedTotal = 0;  
        if (movie.seasons && last) {  
            for (var i = 0; i < movie.seasons.length; i++) {  
                var s = movie.seasons[i];  
                if (s.season_number > 0 && s.season_number < currentSeason) airedTotal += s.episode_count || 0;  
            }  
            airedTotal += last.episode_number || 0;  
        }  
        var hasNext = false;  
        var nextText = '';  
        if (next && next.air_date) {  
            var days = daysUntil(next.air_date);  
            if (days > 0) {  
                hasNext = true;  
                nextText = Lampa.Lang.translate('full_next_episode') + ': ' + Lampa.Utils.parseTime(next.air_date).short + ' / ' + Lampa.Lang.translate('full_episode_days_left') + ': ' + days;  
            }  
        }  
        var parts = [];  
        if (movie.status && !(movie.status === 'Returning Series' && hasNext)) parts.push(statusLabel(movie.status));  
        if (totalSeasons > 0) parts.push(Lampa.Lang.translate('title_seasons') + ': ' + (currentSeason > 0 && currentSeason < totalSeasons ? currentSeason + '/' + totalSeasons : totalSeasons));  
        if (totalEpisodes > 0) parts.push(Lampa.Lang.translate('title_episodes') + ': ' + (airedTotal > 0 && airedTotal < totalEpisodes ? airedTotal + '/' + totalEpisodes : totalEpisodes));  
        return { parts: parts, nextText: nextText, hasNext: hasNext };  
    }  
    var SEPS = [': ', ' - ', ' –', ' —'];  
    function splitTitle(text, minLen) {  
        if (!text || text.length <= (minLen || 30)) return null;  
        for (var i = 0; i < SEPS.length; i++) {  
            var idx = text.indexOf(SEPS[i]);  
            if (idx > 2 && idx + SEPS[i].length < text.length - 2) {  
                var part2 = text.slice(idx + SEPS[i].length);  
                if (part2.length >= 3) return [text.slice(0, idx), part2];  
            }  
        }  
        return null;  
    }  
    var GENRE_PRIORITY = ['аниме', 'мультфильм', 'мультсериал', 'документальный', 'ток-шоу', 'реалити-шоу'];  
    function genreLabels(movie, max) {  
        var names = [];  
        (movie.genres || []).forEach(function (g) {  
            if (!g) return;  
            var name = Lampa.Utils.capitalizeFirstLetter(typeof g === 'object' ? g.name : g);  
            if (name && names.indexOf(name) === -1) names.push(name);  
        });  
        names.sort(function (a, b) {  
            var ai = GENRE_PRIORITY.indexOf(a.toLowerCase());  
            var bi = GENRE_PRIORITY.indexOf(b.toLowerCase());  
            return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);  
        });  
        return names.slice(0, max || 2);  
    }  
    function removeMetadataRows(render) {  
        var titles = [Lampa.Lang.translate('title_moods'), Lampa.Lang.translate('title_metadata'), 'Метаданные', 'Настроение', 'Metadata', 'Moods'];  
        render.find('.items-line').each(function () {  
            var t = $(this).find('.items-line__title').first().text().trim();  
            if (titles.indexOf(t) !== -1) $(this).remove();  
        });  
    }  
    function updateNavOffset() {  
        var nav = document.querySelector('.navigation-bar');  
        var h = 0, w = 0;  
        if (nav) {  
            var rect = nav.getBoundingClientRect();  
            if (rect.width >= window.innerWidth * 0.9) h = rect.height;  
            else w = rect.width;  
        }  
        var st = document.documentElement.style;  
        st.setProperty('--fcm-nav-h', h + 'px');  
        st.setProperty('--fcm-nav-w', w + 'px');  
    }  
    var styleEl = null;  
    function applyStyle() {  
        var computed = getComputedStyle(document.body).backgroundColor;  
        var match = computed && computed.match(/(\d+),\s*(\d+),\s*(\d+)/);  
        var rgb = match ? match[1] + ',' + match[2] + ',' + match[3] : (Lampa.Storage.field('black_style') ? '0,0,0' : '29,31,32');  
        var css = 'body.fcm--open .full-start-new__poster{position:relative!important;overflow:hidden!important;padding-bottom:135%!important;background:transparent!important;}' +  
            'body.fcm--open .full-start-new__img{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;object-fit:cover!important;}' +  
            'body.fcm--open .full--poster.fcm-loading{opacity:0!important;}' +  
            'body.fcm--open .full-start-new__poster .card__type{display:none!important;}' +  
            'body.fcm--open .full-start-new__poster::after{content:""!important;position:absolute!important;left:0!important;right:0!important;bottom:0!important;height:32%!important;background:linear-gradient(to bottom,rgba(' + rgb + ',0) 0%,rgba(' + rgb + ',1) 100%)!important;pointer-events:none!important;z-index:1!important;}' +  
            'body.fcm--open .full-start-new__right{position:relative!important;z-index:2!important;border-radius:0!important;background:transparent!important;padding-top:0.4em!important;display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;}' +  
            'body.fcm--open .full-start-new__right>*:not(.fcm-row):not(.full-start-new__buttons){display:none!important;}' +  
            '.fcm-row{width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:.35em;}' +  
            '.fcm-row:empty{display:none;}' +  
            '.fcm-row--title{margin-bottom:.15em;}' +  
            '.fcm-title-text{font-size:2em;font-weight:600;line-height:1.15;text-shadow:0 2px 10px rgba(0,0,0,.9);}' +  
            '.fcm-logo{max-width:16em;max-height:4.5em;object-fit:contain;}' +  
            '.fcm-tagline{font-size:1.15em;opacity:.85;text-shadow:0 2px 8px rgba(0,0,0,.9);}' +  
            '.fcm-badge{display:inline-flex;align-items:center;min-height:1.7em;padding:0 .6em;background:rgba(255,255,255,.08);color:#fff;font-size:1.05em;font-weight:600;border-radius:.35em;white-space:nowrap;border:1px solid rgba(255,255,255,.2);margin:.12em;box-sizing:border-box;}' +  
            '.fcm-row--next-episode .fcm-badge{max-width:92%;white-space:normal;text-align:center;}' +  
            '.fcm-react-icon{width:1em;height:1em;flex-shrink:0;}' +  
            'body.fcm--open .full-start-new__buttons{position:fixed!important;left:1em!important;right:calc(1em + var(--fcm-nav-w,0px))!important;bottom:calc(var(--fcm-nav-h,0px) + .6em)!important;z-index:50!important;margin-top:0!important;order:99!important;}' +  
            'body.fcm--open .full-descr__left{margin:0 auto!important;text-align:center!important;}' +  
            'body.fcm--open .full-descr__details,body.fcm--open .full-descr__tags{justify-content:center!important;}' +  
            'body.fcm--open .items-line--metadata,body.fcm--open [class*="metadata"],body.fcm--open [class*="mood"]{display:none!important;}';  
        if (!styleEl) {  
            styleEl = document.createElement('style');  
            document.head.appendChild(styleEl);  
        }  
        styleEl.textContent = css;  
    }  
    function initMobile() {  
        window.lampa_settings = window.lampa_settings || {};  
        window.lampa_settings.blur_poster = false;  
        applyStyle();  
        updateNavOffset();  
        Lampa.Storage.listener.follow('change', function (e) {  
            if (e.name === 'black_style' || e.name === 'cub_theme') applyStyle();  
        });  
        Lampa.Listener.follow('resize_end', updateNavOffset);  
        var currentToken = null;  
        Lampa.Listener.follow('full', function (e) {  
            if (e.type !== 'complite') return;  
            var fullComp = e.link;  
            var token = currentToken = {};  
            var isActive = function () { return currentToken === token; };  
            $('body').addClass('fcm--open');  
            var render0 = fullComp.render ? fullComp.render() : fullComp.activity.render();  
            var posterImg0 = render0.find('.full--poster')[0];  
            if (posterImg0) posterImg0.classList.add('fcm-loading');  
            setTimeout(function () {  
                if (!isActive()) return;  
                var render = fullComp.render ? fullComp.render() : fullComp.activity.render();  
                var right = render.find('.full-start-new__right');  
                if (!right.length) return;  
                removeMetadataRows(render);  
                setTimeout(function () { if (isActive()) removeMetadataRows(render); }, 1500);  
                var movie = (e.data && e.data.movie) || {};  
                var isTv = !!movie.name;  
                var posterImg = render.find('.full--poster')[0];  
                var titleSpan = $('<span class="fcm-title-text"></span>');  
                var rowTitle = $('<div class="fcm-row fcm-row--title"></div>').append(titleSpan);  
                var rowTagline = $('<div class="fcm-row fcm-row--tagline"></div>');  
                if (movie.tagline) rowTagline.append($('<span class="fcm-tagline"></span>').text(movie.tagline));  
                var rowStatus = $('<div class="fcm-row fcm-row--status"></div>');  
                var rowNext = $('<div class="fcm-row fcm-row--next-episode"></div>');  
                if (isTv) {  
                    var info = serialInfo(movie);  
                    if (info.parts.length) rowStatus.append($('<span class="fcm-badge"></span>').text(info.parts.join(' • ')));  
                    if (info.nextText) rowNext.append($('<span class="fcm-badge"></span>').text(info.nextText));  
                } else if (movie.status && movie.status !== 'Released') {  
                    var stParts = [statusLabel(movie.status)];  
                    if (movie.release_date) {  
                        var days = daysUntil(movie.release_date);  
                        stParts.push(formatDate(movie.release_date) + (days > 0 ? ' / ' + Lampa.Lang.translate('full_episode_days_left') + ': ' + days : ''));  
                    }  
                    rowStatus.append($('<span class="fcm-badge"></span>').text(stParts.join(' • ')));  
                }  
                var metaParts = [];  
                var year = ((movie.release_date || movie.first_air_date || '') + '').slice(0, 4);  
                if (year) metaParts.push(year);  
                var runtime = formatRuntime(movie.runtime || (movie.episode_run_time && movie.episode_run_time[0]));  
                if (runtime) metaParts.push(runtime);  
                var countries = Lampa.TMDB.parseCountries ? Lampa.TMDB.parseCountries(movie).slice(0, 2) : [];  
                if (countries.length) metaParts.push(countries.join(' • '));  
                var rowMeta = $('<div class="fcm-row fcm-row--meta"></div>');  
                if (metaParts.length) rowMeta.append($('<span class="fcm-badge"></span>').text(metaParts.join(' • ')));  
                var pgBadge = $('<span class="fcm-badge fcm-badge--pg"></span>');  
                rowMeta.append(pgBadge);  
                var pgParts = [];  
                if (!isTv && movie.status === 'Released') pgParts.push(statusLabel('released'));  
                pollEl(render, isActive, '.full-start__pg', extractText, function (pg) {  
                    pgParts.push(pg);  
                    pgBadge.text(pgParts.join(' • '));  
                }, 0);  
                pollEl(render, isActive, '.tag--quality', extractText, function (q) {  
                    pgParts.push(q);  
                    pgBadge.text(pgParts.join(' • '));  
                }, 0);  
                if (!pgParts.length) pgBadge.text(pgParts.join(' • '));  
                var rowRatings = $('<div class="fcm-row fcm-row--ratings"></div>');  
                var rateBadge = $('<span class="fcm-badge"></span>');  
                var rateParts = [];  
                var tmdb = parseFloat((movie.vote_average || 0) + '').toFixed(1);  
                pollEl(render, isActive, '.rate--imdb', extractRate, function (v) {  
                    rateParts.push(v.toFixed(1) + ' IMDB');  
                    rateBadge.text(rateParts.join(' • '));  
                }, 0);  
                pollEl(render, isActive, '.rate--kp', extractRate, function (v) {  
                    rateParts.push(v.toFixed(1) + ' KP');  
                    rateBadge.text(rateParts.join(' • '));  
                }, 0);  
                if (tmdb > 0) rateParts.push(tmdb + ' TMDB');  
                if (rateParts.length) rowRatings.append(rateBadge);  
                var genres = genreLabels(movie, 2);  
                if (genres.length) rowRatings.append($('<span class="fcm-badge"></span>').text(genres.join(', ')));  
                var rowStudios = $('<div class="fcm-row fcm-row--studios"></div>');  
                var studios = (movie.production_companies || []).slice(0, 2).map(function (c) { return c.name; }).filter(Boolean);  
                if (studios.length) rowStudios.append($('<span class="fcm-badge"></span>').text(studios.join(' • ')));  
                var budget = formatBudget(movie.budget);  
                if (budget) rowStudios.append($('<span class="fcm-badge"></span>').text(budget));  
                var reactEl = buildReactionsEl(e.data && e.data.reactions, 'fcm-badge fcm-reactions-badge', 'fcm-react-icon');  
                if (reactEl) rowStudios.append(reactEl);  
                right.prepend(rowStudios);  
                right.prepend(rowRatings);  
                right.prepend(rowMeta);  
                right.prepend(rowNext);  
                right.prepend(rowStatus);  
                right.prepend(rowTagline);  
                right.prepend(rowTitle);  
                var title = movie.title || movie.name || '';  
                var split = splitTitle(title, 30);  
                titleSpan.text(title);  
                if (split) titleSpan.html(escapeHtml(split[0]) + '<br>' + escapeHtml(split[1]));  
                fetchImages(isTv ? 'tv' : 'movie', movie.id, function (imgs) {  
                    if (!isActive() || !imgs) { if (posterImg) posterImg.classList.remove('fcm-loading'); return; }  
                    if (imgs.logo) {  
                        titleSpan.replaceWith($('<img class="fcm-logo">').attr('src', imgs.logo).attr('alt', title));  
                    }  
                    if (imgs.poster && posterImg) {  
                        var pre = new Image();  
                        pre.onload = function () {  
                            if (!isActive()) return;  
                            posterImg.src = imgs.poster;  
                            posterImg.classList.remove('fcm-loading');  
                        };  
                        pre.onerror = function () { posterImg.classList.remove('fcm-loading'); };  
                        pre.src = imgs.poster;  
                    } else if (posterImg) {  
                        posterImg.classList.remove('fcm-loading');  
                    }  
                });  
            }, 0);  
        });  
        Lampa.Listener.follow('activity', function (e) {  
            if (e.type === 'destroy' && e.component === 'full') {  
                currentToken = null;  
                $('body').removeClass('fcm--open');  
            }  
        });  
    }  
    var tvStyleEl = null;  
    function applyTvStyle() {  
        if (tvStyleEl) return;  
        tvStyleEl = document.createElement('style');  
        document.head.appendChild(tvStyleEl);  
        tvStyleEl.textContent = 'body.fsc--open .full-start-new__poster .card__type{display:none!important;}' +  
            'body.fsc--open .full-start-new__right>*:not(.fsc-row):not(.full-start-new__buttons){display:none!important;}' +  
            '.fsc-row{display:flex;flex-wrap:wrap;align-items:center;margin-bottom:.4em;}' +  
            '.fsc-row:empty{display:none;}' +  
            '.fsc-title-text{font-size:1.8em;font-weight:600;line-height:1.15;}' +  
            '.fsc-logo{max-width:14em;max-height:4em;object-fit:contain;}' +  
            '.fsc-tagline{font-size:1.1em;opacity:.85;}' +  
            '.fsc-badge{display:inline-flex;align-items:center;min-height:1.7em;padding:0 .6em;background:rgba(255,255,255,.08);color:#fff;font-size:1.05em;font-weight:600;border-radius:.35em;white-space:nowrap;border:1px solid rgba(255,255,255,.2);margin:.12em;box-sizing:border-box;}' +  
            '.fsc-react-icon{width:1em;height:1em;flex-shrink:0;}' +  
            'body.fsc--open .full-start-new__buttons{margin-top:.6em!important;order:99!important;}' +  
            'body.fsc--open .items-line--metadata,body.fsc--open [class*="metadata"],body.fsc--open [class*="mood"]{display:none!important;}';  
    }  
    function initTV() {  
        applyTvStyle();  
        var currentToken = null;  
        var currentFullComp = null;  
        var fullTimer = null;  
        Lampa.Listener.follow('full', function (e) {  
            if (e.type !== 'complite') return;  
            var fullComp = e.link;  
            var token = currentToken = {};  
            var isActive = function () { return currentToken === token; };  
            $('body').addClass('fsc--open');  
            fullTimer = setTimeout(function () {  
                if (!isActive()) return;  
                var render = fullComp.render ? fullComp.render() : fullComp.activity.render();  
                var right = render.find('.full-start-new__right');  
                if (!right.length) return;  
                removeMetadataRows(render);  
                setTimeout(function () { if (isActive()) removeMetadataRows(render); }, 1500);  
                var movie = (e.data && e.data.movie) || {};  
                var isTv = !!movie.first_air_date;  
                var titleSpan = $('<span class="fsc-title-text"></span>');  
                var rowTitle = $('<div class="fsc-row fsc-row--title"></div>').append(titleSpan);  
                var rowTagline = $('<div class="fsc-row fsc-row--tagline"></div>');  
                if (movie.tagline) rowTagline.append($('<span class="fsc-tagline"></span>').text(movie.tagline));  
                var rowStatus = $('<div class="fsc-row fsc-row--status"></div>');  
                var rowNext = $('<div class="fsc-row fsc-row--next"></div>');  
                if (isTv) {  
                    var info = serialInfo(movie);  
                    if (info.parts.length) rowStatus.append($('<span class="fsc-badge"></span>').text(info.parts.join(' • ')));  
                    if (info.nextText) rowNext.append($('<span class="fsc-badge"></span>').text(info.nextText));  
                } else if (movie.status && movie.status !== 'Released') {  
                    var stParts = [statusLabel(movie.status)];  
                    if (movie.release_date) {  
                        var days = daysUntil(movie.release_date);  
                        stParts.push(formatDate(movie.release_date) + (days > 0 ? ' / ' + Lampa.Lang.translate('full_episode_days_left') + ': ' + days : ''));  
                    }  
                    rowStatus.append($('<span class="fsc-badge"></span>').text(stParts.join(' • ')));  
                }  
                var metaParts = [];  
                var year = ((movie.release_date || movie.first_air_date || '') + '').slice(0, 4);  
                if (year) metaParts.push(year);  
                var runtime = formatRuntime(movie.runtime || (movie.episode_run_time && movie.episode_run_time[0]));  
                if (runtime) metaParts.push(runtime);  
                var countries = Lampa.TMDB.parseCountries ? Lampa.TMDB.parseCountries(movie).slice(0, 2) : [];  
                if (countries.length) metaParts.push(countries.join(' • '));  
                var rowMeta = $('<div class="fsc-row fsc-row--meta"></div>');  
                if (metaParts.length) rowMeta.append($('<span class="fsc-badge"></span>').text(metaParts.join(' • ')));  
                var pgBadge = $('<span class="fsc-badge"></span>');  
                rowMeta.append(pgBadge);  
                var pgParts = [];  
                if (!isTv && movie.status === 'Released') pgParts.push(statusLabel('released'));  
                pollEl(render, isActive, '.full-start__pg', extractText, function (pg) {  
                    pgParts.push(pg);  
                    pgBadge.text(pgParts.join(' • '));  
                }, 0);  
                pollEl(render, isActive, '.tag--quality', extractText, function (q) {  
                    pgParts.push(q);  
                    pgBadge.text(pgParts.join(' • '));  
                }, 0);  
                var rowRatings = $('<div class="fsc-row fsc-row--ratings"></div>');  
                var rateBadge = $('<span class="fsc-badge"></span>');  
                var rateParts = [];  
                var tmdb = parseFloat((movie.vote_average || 0) + '').toFixed(1);  
                pollEl(render, isActive, '.rate--imdb', extractRate, function (v) {  
                    rateParts.push(v.toFixed(1) + ' IMDB');  
                    rateBadge.text(rateParts.join(' • '));  
                }, 0);  
                pollEl(render, isActive, '.rate--kp', extractRate, function (v) {  
                    rateParts.push(v.toFixed(1) + ' KP');  
                    rateBadge.text(rateParts.join(' • '));  
                }, 0);  
                if (tmdb > 0) rateParts.push(tmdb + ' TMDB');  
                if (rateParts.length) rowRatings.append(rateBadge);  
                var genres = genreLabels(movie, 2);  
                if (genres.length) rowRatings.append($('<span class="fsc-badge"></span>').text(genres.join(', ')));  
                var rowStudios = $('<div class="fsc-row fsc-row--studios"></div>');  
                var studios = (movie.production_companies || []).slice(0, 2).map(function (c) { return c.name; }).filter(Boolean);  
                if (studios.length) rowStudios.append($('<span class="fsc-badge"></span>').text(studios.join(' • ')));  
                var budget = formatBudget(movie.budget);  
                if (budget) rowStudios.append($('<span class="fsc-badge"></span>').text(budget));  
                var reactEl = buildReactionsEl(e.data && e.data.reactions, 'fsc-badge fsc-reactions-badge', 'fsc-react-icon');  
                if (reactEl) rowStudios.append(reactEl);  
                right.prepend(rowStudios);  
                right.prepend(rowRatings);  
                right.prepend(rowMeta);  
                right.prepend(rowNext);  
                right.prepend(rowStatus);  
                right.prepend(rowTagline);  
                right.prepend(rowTitle);  
                var title = movie.title || movie.name || '';  
                var split = splitTitle(title, 30);  
                titleSpan.text(title);  
                if (split) titleSpan.html(escapeHtml(split[0]) + '<br>' + escapeHtml(split[1]));  
                fetchImages(isTv ? 'tv' : 'movie', movie.id, function (imgs) {  
                    if (!isActive() || !imgs || !imgs.logo) return;  
                    titleSpan.replaceWith($('<img class="fsc-logo">').attr('src', imgs.logo).attr('alt', title));  
                });  
                if (fullComp.scroll && !fullComp.scroll._fscWrapped) {  
                    fullComp.scroll._fscWrapped = true;  
                    var origOnScroll = fullComp.scroll.onScroll;  
                    fullComp.scroll.onScroll = function (pos) {  
                        if (origOnScroll) origOnScroll(pos);  
                        $('body').toggleClass('fsc--scrolled', pos > 30);  
                    };  
                }  
            }, 0);  
        });  
        Lampa.Listener.follow('activity', function (e) {  
            if (e.type === 'archive' && e.component === 'full') {  
                $('body').addClass('fsc--open').removeClass('fsc--scrolled');  
                if (!Lampa.Storage.field('card_interfice_cover')) $('body').removeClass('card--no-cover');  
                currentFullComp = e.object && e.object.activity && e.object.activity.component;  
            }  
            if (e.type === 'destroy' && e.component === 'full') {  
                clearTimeout(fullTimer);  
                var destroyedComp = e.object && e.object.activity && e.object.activity.component;  
                if (destroyedComp && destroyedComp.scroll) destroyedComp.scroll._fscWrapped = false;  
                if (destroyedComp === currentFullComp) {  
                    currentToken = null;  
                    currentFullComp = null;  
                    $('body').removeClass('fsc--open fsc--scrolled');  
                    if (!Lampa.Storage.field('card_interfice_cover')) $('body').addClass('card--no-cover');  
                }  
            }  
        });  
    }  
    var ICONS = {  
        play: '<svg width="24" height="24" viewBox="0 0 48 48"><path fill="#3B82F6" d="M16.5 7.4C13 5.5 8.6 7.4 8.6 11.6v24.8c0 4.2 4.4 6.1 7.9 4.2l21.8-12.4c3.5-2 3.5-6.4 0-8.4z"/></svg>',  
        '.view--torrent': '<svg width="24" height="24" viewBox="0 0 48 48"><path fill="#4caf50" d="M23.501,44.125c11.016,0,20-8.984,20-20c0-11.015-8.984-20-20-20c-11.016,0-20,8.985-20,20C3.501,35.141,12.485,44.125,23.501,44.125z"/><path fill="#fff" d="M43.252,27.114C39.718,25.992,38.055,19.625,34,11l-7,1.077c1.615,4.905,8.781,16.872,0.728,18.853C20.825,32.722,17.573,20.519,15,14l-8,2l10.178,27.081c1.991,0.67,4.112,1.044,6.323,1.044c0.982,0,1.941-0.094,2.885-0.232l-4.443-8.376c6.868,1.552,12.308-0.869,12.962-6.203c1.727,2.29,4.089,3.183,6.734,3.172C42.419,30.807,42.965,29.006,43.252,27.114z"/></svg>',  
        '.view--trailer': '<svg width="24" height="24" viewBox="0 0 48 48"><path d="M47.044 12.3709C46.7726 11.3497 46.2378 10.4178 45.493 9.66822C44.7483 8.91869 43.8197 8.37791 42.8003 8.1C39.0476 7.09091 24.0476 7.09091 24.0476 7.09091C24.0476 7.09091 9.04761 7.09091 5.29488 8.1C4.27547 8.37791 3.34693 8.91869 2.60218 9.66822C1.85744 10.4178 1.32262 11.3497 1.05124 12.3709C0.0476075 16.14 0.0476074 24 0.0476074 24C0.0476074 24 0.0476075 31.86 1.05124 35.6291C1.32262 36.6503 1.85744 37.5822 2.60218 38.3318C3.34693 39.0813 4.27547 39.6221 5.29488 39.9C9.04761 40.9091 24.0476 40.9091 24.0476 40.9091C24.0476 40.9091 39.0476 40.9091 42.8003 39.9C43.8197 39.6221 44.7483 39.0813 45.493 38.3318C46.2378 37.5822 46.7726 36.6503 47.044 35.6291C48.0476 31.86 48.0476 24 48.0476 24C48.0476 24 48.0476 16.14 47.044 12.3709Z" fill="#FF0302"/><path d="M19.1385 31.1373V16.8628L31.684 24.0001L19.1385 31.1373Z" fill="#FEFEFE"/></svg>'  
    };  
    var renderTimer = null;  
    var focusTimer = null;  
    var lastBtn = null;  
    function trackFocus(el) {  
        el.on('hover:focus hover:hover hover:touch', function (ev) { lastBtn = ev.target; });  
    }  
    function makeClone(src, selector) {  
        var clon = src.clone();  
        clon.removeClass('hide').addClass('selector button--extracted');  
        clon.on('hover:enter', function () { src.trigger('hover:enter'); });  
        trackFocus(clon);  
        var old = clon.find('svg');  
        if (old.length) old.replaceWith(ICONS[selector]);  
        return clon;  
    }  
    function makePlayClone(card, play) {  
        var clon = play.clone();  
        clon.removeClass('hide button--play').addClass('selector button--extracted');  
        clon.off();  
        trackFocus(clon);  
        clon.on('hover:enter', function () {  
            var btns = card.find('.buttons--container > .button--menu-item');  
            if (!btns.length) return;  
            if (btns.length === 1) { btns.trigger('hover:enter'); return; }  
            var items = [];  
            btns.each(function () {  
                var icon = $(this).find('svg').prop('outerHTML');  
                items.push({ title: $(this).text(), subtitle: $(this).data('subtitle'), template: icon ? 'selectbox_icon' : 'selectbox_item', icon: icon, btn: $(this) });  
            });  
            Lampa.Select.show({  
                title: Lampa.Lang.translate('settings_rest_source'),  
                items: items,  
                onSelect: function (a) { a.btn.trigger('hover:enter'); },  
                onBack: function () { Lampa.Controller.toggle('content'); }  
            });  
        });  
        var old = clon.find('svg');  
        if (old.length) old.replaceWith(ICONS.play);  
        return clon;  
    }  
    function buildButtons(card) {  
        var cont = card.find('.full-start-new__buttons');  
        var play = cont.find('.button--play').not('.button--extracted').first();  
        if (!cont.length || !play.length) return;  
        Lampa.Storage.set('full_btn_priority', '');  
        cont.find('.button--priority, .button--extracted').remove();  
        var torrent = card.find('.buttons--container > .view--torrent').first();  
        var trailer = card.find('.buttons--container > .view--trailer').first();  
        var firstBtn = null;  
        if (torrent.length && !torrent.hasClass('hide')) {  
            firstBtn = makeClone(torrent, '.view--torrent');  
            play.before(firstBtn);  
        }  
        var pclone = makePlayClone(card, play);  
        play.before(pclone);  
        if (!firstBtn) firstBtn = pclone;  
        if (trailer.length && !trailer.hasClass('hide')) pclone.after(makeClone(trailer, '.view--trailer'));  
        card.find('.buttons--container > .full-start__button').not('.view--torrent, .view--trailer').filter(function () {  
            return !$(this).hasClass('hide');  
        }).addClass('button--menu-item');  
        card.find('.buttons--container > .full-start__button').addClass('hide');  
        play.addClass('hide');  
        clearTimeout(focusTimer);  
        focusTimer = setTimeout(function () {  
            Lampa.Controller.collectionSet(cont);  
            var saved = (lastBtn && $.contains(cont[0], lastBtn)) ? lastBtn : null;  
            Lampa.Controller.collectionFocus(saved || firstBtn[0], cont);  
        }, 50);  
    }  
    function initButtons() {  
        Lampa.Listener.follow('full', function (e) {  
            if (e.type !== 'complite') return;  
            var act = e.object && e.object.activity;  
            if (!act) return;  
            var card = $(act.render());  
            clearTimeout(renderTimer);  
            renderTimer = setTimeout(function () { buildButtons(card); }, 100);  
        });  
        Lampa.Controller.listener.follow('toggle', function (e) {  
            if (e.name !== 'full_start' || !lastBtn) return;  
            clearTimeout(focusTimer);  
            focusTimer = setTimeout(function () {  
                if (!$.contains(document.body, lastBtn)) { lastBtn = null; return; }  
                var cont = $(lastBtn).closest('.full-start-new__buttons');  
                if (cont.length) {  
                    cont.find('.button--priority').remove();  
                    Lampa.Controller.collectionSet(cont);  
                    Lampa.Controller.collectionFocus(lastBtn, cont);  
                }  
            }, 60);  
        });  
        Lampa.Listener.follow('app', function (e) {  
            if (e.type === 'destroy') {  
                clearTimeout(renderTimer);  
                clearTimeout(focusTimer);  
                lastBtn = null;  
            }  
        });  
    }  
    function init() {  
        if (isTvPlatform) initTV();  
        else initMobile();  
        initButtons();  
    }  
    if (window.appready) init();  
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') init(); });  
})();

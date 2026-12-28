(function () {
    if (window.fullCard) return;
    window.fullCard = true;
    var network = new Lampa.Reguest();
    var isTvScreen = Lampa.Platform.screen('tv');
    var TITLE_SEPARATORS = [': ', ' - ', ' \u2013', ' \u2014'];
    var ICONS = {
        play: '<svg width="24" height="24" viewBox="0 0 48 48"><path fill="#3B82F6" d="M16.5 7.4C13 5.5 8.6 7.4 8.6 11.6v24.8c0 4.2 4.4 6.1 7.9 4.2l21.8-12.4c3.5-2 3.5-6.4 0-8.4z"/></svg>',
        '.view--torrent': '<svg width="24" height="24" viewBox="0 0 48 48"><path fill="#4caf50" d="M23.501,44.125c11.016,0,20-8.984,20-20c0-11.015-8.984-20-20-20c-11.016,0-20,8.985-20,20C3.501,35.141,12.485,44.125,23.501,44.125z"/><path fill="#fff" d="M43.252,27.114C39.718,25.992,38.055,19.625,34,11l-7,1.077c1.615,4.905,8.781,16.872,0.728,18.853C20.825,32.722,17.573,20.519,15,14l-8,2l10.178,27.081c1.991,0.67,4.112,1.044,6.323,1.044c0.982,0,1.941-0.094,2.885-0.232l-4.443-8.376c6.868,1.552,12.308-0.869,12.962-6.203c1.727,2.29,4.089,3.183,6.734,3.172C42.419,30.807,42.965,29.006,43.252,27.114z"/></svg>',
        '.view--trailer': '<svg width="24" height="24" viewBox="0 0 48 48"><path d="M47.044 12.3709C46.7726 11.3497 46.2378 10.4178 45.493 9.66822C44.7483 8.91869 43.8197 8.37791 42.8003 8.1C39.0476 7.09091 24.0476 7.09091 24.0476 7.09091C24.0476 7.09091 9.04761 7.09091 5.29488 8.1C4.27547 8.37791 3.34693 8.91869 2.60218 9.66822C1.85744 10.4178 1.32262 11.3497 1.05124 12.3709C0.0476075 16.14 0.0476074 24 0.0476074 24C0.0476074 24 0.0476075 31.86 1.05124 35.6291C1.32262 36.6503 1.85744 37.5822 2.60218 38.3318C3.34693 39.0813 4.27547 39.6221 5.29488 39.9C9.04761 40.9091 24.0476 40.9091 24.0476 40.9091C24.0476 40.9091 39.0476 40.9091 42.8003 39.9C43.8197 39.6221 44.7483 39.0813 45.493 38.3318C46.2378 37.5822 46.7726 36.6503 47.044 35.6291C48.0476 31.86 48.0476 24 48.0476 24C48.0476 24 48.0476 16.14 47.044 12.3709Z" fill="#FF0302"/><path d="M19.1385 31.1373V16.8628L31.684 24.0001L19.1385 31.1373Z" fill="#FEFEFE"/></svg>'
    };
    function escapeHtml(s) {
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    function joinParts(parts) {
        return parts.filter(Boolean).join(' \u2022 ');
    }
    function makeBadge(text) {
        if (!text) return null;
        return $('<span class="fcu-badge"></span>').text(text);
    }
    function makeRow() {
        var items = [].slice.call(arguments).filter(Boolean);
        if (!items.length) return null;
        return $('<div class="' + (isTvScreen ? 'fcu-center-row' : 'fcu-row') + '"></div>').append(items);
    }
    function makeCompaniesRow(movie) {
        var companies = (movie.production_companies || []).slice(0, 4);
        if (!companies.length) return null;
        var row = $('<div class="fcu-center-row fcu-companies-row"></div>');
        companies.forEach(function (c) {
            if (c.logo_path) {
                row.append($('<img class="fcu-company-logo">')
                    .attr('src', Lampa.TMDB.image('t/p/w300' + c.logo_path))
                    .attr('alt', c.name || ''));
            }
        });
        return row.children().length ? row : null;
    }
    function splitTitle(text) {
        if (!text || text.length <= 30) return null;
        for (var i = 0; i < TITLE_SEPARATORS.length; i++) {
            var sep = TITLE_SEPARATORS[i];
            var idx = text.indexOf(sep);
            if (idx > 2 && idx + sep.length < text.length - 2) {
                var part2 = text.slice(idx + sep.length);
                if (part2.length >= 3) return [text.slice(0, idx), part2];
            }
        }
        return null;
    }
    function getGenreLabels(movie, max) {
        var isTv = !!movie.name;
        var genres = movie.genres || [];
        var ids = genres.map(function (g) { return typeof g === 'object' ? g.id : g; });
        var priority = null;
        if (ids.indexOf(16) !== -1 && movie.original_language === 'ja') priority = 'Аниме';
        else if (ids.indexOf(10763) !== -1) priority = 'Новости';
        else if (ids.indexOf(10767) !== -1) priority = 'Ток-шоу';
        else if (ids.indexOf(10764) !== -1) priority = 'Реалити-шоу';
        else if (ids.indexOf(99) !== -1) priority = 'Документальный';
        else if (ids.indexOf(10766) !== -1) priority = 'Мыльная опера';
        else if (ids.indexOf(16) !== -1) priority = isTv ? 'Мультсериал' : 'Мультфильм';
        var result = [];
        if (priority) result.push(priority);
        for (var i = 0; i < genres.length && result.length < (max || 2); i++) {
            var g = genres[i];
            if (!g) continue;
            var gId = typeof g === 'object' ? g.id : g;
            if (priority && gId === 16) continue;
            var name = Lampa.Utils.capitalizeFirstLetter(typeof g === 'object' ? g.name : g);
            if (name && result.indexOf(name) === -1) result.push(name);
        }
        return result;
    }
    function statusLabel(status) {
        return Lampa.Lang.translate('tv_status_' + status.toLowerCase().replace(/ /g, '_'));
    }
    function formatRuntime(minutesTotal) {
        if (!minutesTotal || minutesTotal <= 0) return '';
        var hours = Math.floor(minutesTotal / 60);
        return (hours > 0 ? hours + 'ч ' : '') + (minutesTotal % 60) + 'м';
    }
    function formatBudget(budget) {
        if (!budget || budget <= 0) return '';
        if (budget >= 1000000000) return Math.round(budget / 100000000) / 10 + ' млрд $';
        if (budget >= 1000000) return Math.round(budget / 1000000) + ' млн $';
        return Math.round(budget / 1000) + ' тыс $';
    }
    function makeReactionsBadge(reactionsData) {
        if (!Lampa.Storage.field('card_interfice_reactions') || (window.lampa_settings && window.lampa_settings.disable_features && window.lampa_settings.disable_features.reactions)) return null;
        if (!reactionsData || !reactionsData.result || !reactionsData.result.length) return null;
        var map = {};
        reactionsData.result.forEach(function (r) { map[r.type] = r.counter || 0; });
        var think = map.think || 0;
        var pos = (map.fire || 0) + (map.nice || 0) + Math.floor(think / 2);
        var neg = (map.bore || 0) + (map.shit || 0) + Math.ceil(think / 2);
        if (!pos && !neg) return null;
        var base = Lampa.Utils.protocol() + Lampa.Manifest.cub_domain + '/img/reactions/';
        var el = $('<span class="fcu-badge fcu-reactions-badge"></span>');
        el.html('<span style="display:inline-flex;align-items:center;' + (pos > neg ? 'color:#6fcf6f' : 'color:#fff') + '"><img class="fcu-react-icon" src="' + base + 'fire.svg" style="margin-right:0.2em">' + Lampa.Utils.bigNumberToShort(pos) + '</span><span style="color:#fff;margin:0 0.3em">\u2022</span><span style="display:inline-flex;align-items:center;' + (neg > pos ? 'color:#e05555' : 'color:#fff') + '"><img class="fcu-react-icon" src="' + base + 'shit.svg" style="margin-right:0.2em">' + Lampa.Utils.bigNumberToShort(neg) + '</span>');
        return el;
    }
    function pickImage(list, lang) {
        var filtered = (list || []).filter(function (p) {
            return p.file_path && p.file_path.slice(-4) !== '.svg' && p.iso_639_1 === lang;
        }).sort(function (a, b) { return (b.vote_average || 0) - (a.vote_average || 0); });
        return filtered.length ? Lampa.TMDB.image('t/p/original' + filtered[0].file_path) : null;
    }
    function getTvProgress(movie) {
        var lastEpisode = movie.last_episode_to_air;
        var currentSeason = lastEpisode ? lastEpisode.season_number : 0;
        var totalSeasons = movie.number_of_seasons || 0;
        var totalEpisodes = movie.number_of_episodes || 0;
        var airedTotal = 0;
        if (movie.seasons && lastEpisode) {
            for (var si = 0; si < movie.seasons.length; si++) {
                var season = movie.seasons[si];
                if (season.season_number > 0 && season.season_number < currentSeason) airedTotal += season.episode_count || 0;
            }
            airedTotal += lastEpisode.episode_number || 0;
        }
        var nextEpisodeText = '';
        var nextEpisode = movie.next_episode_to_air;
        if (nextEpisode && nextEpisode.air_date) {
            var daysLeft = Math.ceil((Lampa.Utils.parseToDate(nextEpisode.air_date).getTime() - Date.now()) / 86400000);
            if (daysLeft > 0) nextEpisodeText = Lampa.Lang.translate('full_next_episode') + ': ' + Lampa.Utils.parseTime(nextEpisode.air_date).short + ' / ' + Lampa.Lang.translate('full_episode_days_left') + ': ' + daysLeft;
        }
        var parts = [];
        if (movie.status && !(movie.status === 'Returning Series' && nextEpisodeText)) parts.push(statusLabel(movie.status));
        if (totalSeasons > 0) parts.push(Lampa.Lang.translate('title_seasons') + ': ' + (currentSeason > 0 && currentSeason < totalSeasons ? currentSeason + '/' + totalSeasons : totalSeasons));
        if (totalEpisodes > 0) parts.push(Lampa.Lang.translate('title_episodes') + ': ' + (airedTotal > 0 && airedTotal < totalEpisodes ? airedTotal + '/' + totalEpisodes : totalEpisodes));
        return { parts: parts, nextEpisodeText: nextEpisodeText };
    }
    function collectCardInfo(movie, isTv) {
        var rel = movie.release_date || movie.first_air_date || '';
        var countries = (movie.production_countries || []).slice(0, 2).map(function (c) {
            var k = 'country_' + (c.iso_3166_1 || '').toLowerCase();
            var t = Lampa.Lang.translate(k);
            return (t && t !== k) ? t : (c.iso_3166_1 || c.name || '');
        }).filter(Boolean);
        var released = !isTv && movie.status && movie.status.toLowerCase() === 'released';
        var upcomingStatus = '';
        if (!isTv && movie.status && !released) {
            upcomingStatus = joinParts([statusLabel(movie.status), movie.release_date && Lampa.Utils.parseTime(movie.release_date).short]);
        }
        return {
            year: rel.slice(0, 4),
            runtime: formatRuntime((movie.episode_run_time || [])[0] || movie.runtime || 0),
            countries: countries.join(', '),
            genres: getGenreLabels(movie, 2).join(', '),
            tmdb: parseFloat(movie.vote_average || 0),
            companies: (movie.production_companies || []).slice(0, 2).map(function (c) { return c.name; }).filter(Boolean).join(', '),
            budget: formatBudget(movie.budget),
            tv: isTv ? getTvProgress(movie) : null,
            releasedLabel: released ? statusLabel(movie.status) : '',
            upcomingStatus: upcomingStatus
        };
    }
    function loadImages(movie, isTv, callback) {
        var url = Lampa.TMDB.api((isTv ? 'tv' : 'movie') + '/' + movie.id + '/images?api_key=' + Lampa.TMDB.key() + '&language=ru&include_image_language=ru,null');
        network.silent(url, function (data) {
            callback({
                logo: pickImage(data.logos, 'ru'),
                poster: pickImage(data.posters, null) || (movie.backdrop_path ? Lampa.TMDB.image('t/p/original' + movie.backdrop_path) : null)
            });
        }, function () { callback({ logo: null, poster: null }); }, false, { cache: { life: 1440 } });
    }
    function readRate(el) {
        var v = parseFloat(el.find('> div').eq(0).text().replace(',', '.'));
        return (!isNaN(v) && v > 0) ? v : null;
    }
    function readText(el) {
        return el.first().text().trim() || null;
    }
    var LATE_FIELDS = [
        { selector: '.rate--kp:not(.hide)', read: readRate, key: 'kp' },
        { selector: '.rate--imdb:not(.hide)', read: readRate, key: 'imdb' },
        { selector: '.full-start__pg:not(.hide)', read: readText, key: 'pg' },
        { selector: '.tag--quality', read: readText, key: 'quality' }
    ];
    function watchLateFields(render, isActive, values, onChange) {
        var pending = LATE_FIELDS.slice();
        var stopped = false;
        function scan() {
            for (var i = pending.length - 1; i >= 0; i--) {
                var job = pending[i];
                var el = render.find(job.selector);
                if (el.length) {
                    pending.splice(i, 1);
                    var val = job.read(el);
                    if (val !== null && val !== undefined) {
                        values[job.key] = val;
                        onChange();
                    }
                }
            }
            if (!pending.length) stop();
        }
        function stop() {
            stopped = true;
            if (observer) observer.disconnect();
            if (fallbackTimer) clearInterval(fallbackTimer);
        }
        var observer = null;
        var fallbackTimer = null;
        if (typeof MutationObserver !== 'undefined' && render[0]) {
            observer = new MutationObserver(function () {
                if (!isActive()) { stop(); return; }
                scan();
            });
            observer.observe(render[0], { childList: true, subtree: true });
        }
        var attempts = 0;
        fallbackTimer = setInterval(function () {
            if (!isActive() || stopped || ++attempts > 30) { stop(); return; }
            scan();
        }, 500);
        scan();
        return { disconnect: stop };
    }
    function upgradeBackgroundForTv(ctx) {
        if (!ctx.movie.backdrop_path) return;
        var bg = ctx.render.find('.full-start__background');
        if (!bg.length) return;
        var bgUrl = Lampa.TMDB.image('t/p/original' + ctx.movie.backdrop_path);
        if (bg.attr('src') === bgUrl) return;
        var preload = new Image();
        preload.onload = function () {
            if (!ctx.isActive()) return;
            if (bg.attr('src') !== bgUrl) bg.attr('src', bgUrl);
        };
        preload.onerror = function () {};
        preload.src = bgUrl;
    }
    var styleEl = null;
    function applyThemeStyle(gradientPercent) {
        var computed = getComputedStyle(document.body).backgroundColor;
        var match = computed && computed.match(/(\d+),\s*(\d+),\s*(\d+)/);
        var baseRgb = match ? match[1] + ',' + match[2] + ',' + match[3] : (Lampa.Storage.field('black_style') ? '0,0,0' : '29,31,32');
        var gp = gradientPercent || 32;
        if (!styleEl) {
            styleEl = document.createElement('style');
            document.head.appendChild(styleEl);
        }
        var css = '.fcu-badge{display:inline-flex;align-items:center;min-height:1.6em;padding:0 .55em;background:rgba(255,255,255,.08);color:#fff;font-size:1.05em;font-weight:600;border-radius:.35em;white-space:nowrap;border:1px solid rgba(255,255,255,.2);margin:.12em;box-sizing:border-box;}' +
            '.fcu-react-icon{width:1em;height:1em;flex-shrink:0;}' +
            '.fcu-logo{max-width:16em;max-height:4.5em;object-fit:contain;}' +
            '.fcu-tagline{font-size:1.15em;opacity:.85;text-shadow:0 2px 8px rgba(0,0,0,.9);}';
        if (isTvScreen) {
            css += 'body.fcu--open .full-start__background{position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;width:100vw!important;height:100vh!important;z-index:0!important;object-fit:cover!important;-webkit-mask-image:none!important;mask-image:none!important;pointer-events:none!important;filter:none!important;opacity:0;transition:opacity 0.5s ease-in-out;}' +
                'body.fcu--open .full-start__background.loaded{opacity:0.8!important;}' +
                'body.fcu--open .full-start__background.dim{opacity:0!important;transition:opacity 0s!important;}' +
                'body.fcu--open:not(.fcu--scrolled) .background{opacity:0!important;transition:none!important;}' +
                'body.fcu--open.fcu--scrolled .background{opacity:1!important;transition:opacity 0.4s!important;}' +
                'body.fcu--open:not(.fcu--scrolled) .head{background:transparent!important;}' +
                'body.fcu--open .full-start-new{position:relative!important;overflow:visible!important;}' +
                'body.fcu--open .full-start-new__body{min-height:calc(100vh - 6em)!important;align-items:stretch!important;justify-content:center!important;overflow:visible!important;}' +
                'body.fcu--open .full-start-new__right{display:flex!important;flex-direction:column!important;min-height:calc(100vh - 6em)!important;justify-content:flex-end!important;align-items:center!important;text-align:center!important;padding-bottom:0.8em!important;overflow:visible!important;position:relative!important;}' +
                'body.fcu--open.fcu--scrolled .full-start-new__right{min-height:0!important;}' +
                'body.fcu--open .full-start-new__left{display:none!important;}' +
                'body.fcu--open .full-start-new__right>*:not(.fcu-main):not(.fcu-poster-fallback):not(.fcu-reactions-badge){display:none!important;}' +
                '.fcu-main{display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;margin-bottom:0.2em!important;width:100%!important;}' +
                'body.fcu--open.fcu--scrolled .fcu-main{display:none!important;}' +
                'body.fcu--open .full-start-new__title{text-align:center!important;max-width:100%!important;text-shadow:0 2px 12px rgba(0,0,0,0.95)!important;margin-bottom:0.15em!important;display:block!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;-webkit-line-clamp:unset!important;line-clamp:unset!important;}' +
                'body.fcu--open .full-start-new__title.fcu-title-split{white-space:normal!important;text-overflow:clip!important;display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;line-clamp:2!important;}' +
                '.fcu-logo{max-width:18em!important;max-height:5em!important;}' +
                '.fcu-tagline{margin-bottom:0.3em!important;}' +
                '.fcu-center-row{display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;margin-bottom:0.2em!important;}' +
                '.fcu-companies-row{margin-bottom:0.15em!important;}' +
                '.fcu-company-logo{max-height:2.4em;max-width:8em;object-fit:contain;margin:0 .4em;filter:drop-shadow(0 0 1px rgba(255,255,255,1)) drop-shadow(0 0 2px rgba(255,255,255,.85)) drop-shadow(0 0 6px rgba(255,255,255,.5)) drop-shadow(0 2px 6px rgba(0,0,0,.85));opacity:1;}' +
                '.fcu-badge{height:1.5em!important;padding:0 0.5em!important;background:rgba(0,0,0,0.65)!important;font-size:1.25em!important;margin:0.05em!important;text-shadow:none!important;}' +
                '.fcu-poster-fallback{flex:1 1 0!important;min-height:0!important;max-width:60%!important;object-fit:cover!important;object-position:center top!important;margin-bottom:0.5em!important;border-radius:1em!important;}' +
                '.fcu-reactions-badge{position:absolute!important;bottom:1em!important;right:0!important;z-index:10!important;}' +
                'body.fcu--open.fcu--scrolled .fcu-reactions-badge{display:none!important;}' +
                'body.fcu--open .fcu-main .full-start-new__buttons{margin-top:0.5em!important;}';
        } else {
            css += 'body.fcu--open .full-start-new__poster{position:relative!important;overflow:hidden!important;padding-bottom:150%!important;background:transparent!important;}' +
                'body.fcu--open .full-start-new__img{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;object-fit:cover!important;}' +
                'body.fcu--open .full--poster.fcu-loading{opacity:0!important;}' +
                'body.fcu--open .full-start-new__poster::after{content:""!important;position:absolute!important;left:0!important;right:0!important;bottom:0!important;height:' + gp + '%!important;background:linear-gradient(to bottom,rgba(' + baseRgb + ',0) 0%,rgba(' + baseRgb + ',1) 100%)!important;pointer-events:none!important;z-index:1!important;}' +
                'body.fcu--open .full-start-new__right{position:relative!important;z-index:2!important;border-radius:0!important;background:transparent!important;padding-top:0.6em!important;display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;}' +
                'body.fcu--open .full-start-new__right>*:not(.fcu-row):not(.full-start-new__buttons){display:none!important;}' +
                '.fcu-row{width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:.35em;}' +
                '.fcu-row:empty{display:none;}' +
                '.fcu-row--title{margin-bottom:.15em;}' +
                '.fcu-title-text{font-size:2em;font-weight:600;line-height:1.15;text-shadow:0 2px 10px rgba(0,0,0,.9);}' +
                '.fcu-row--next .fcu-badge{max-width:92%;white-space:normal;text-align:center;}' +
                'body.fcu--open .full-start-new__buttons{margin-top:.6em!important;order:99!important;}';
        }
        styleEl.textContent = css;
    }
    var platform = isTvScreen ? {
        prepare: function () {},
        openCard: function () {
            if (!Lampa.Storage.field('card_interfice_cover')) $('body').removeClass('card--no-cover');
        },
        closeCard: function () {
            if (!Lampa.Storage.field('card_interfice_cover')) $('body').addClass('card--no-cover');
        },
        getTitle: function (render) {
            return render.find('.full-start-new__title');
        },
        setTitleText: function (titleEl, text, split) {
            if (split) {
                titleEl.html(escapeHtml(split[0]) + '<br>' + escapeHtml(split[1]));
                titleEl.addClass('fcu-title-split');
            }
        },
        setTitleLogo: function (titleEl, url) {
            titleEl.html('<img class="fcu-logo" src="' + url + '" alt="">');
            titleEl.removeClass('fcu-title-split');
        },
        mount: function (ctx) {
            var main = $('<div class="fcu-main"></div>');
            main.append(ctx.titleEl);
            if (ctx.tagline) main.append($('<span class="fcu-tagline"></span>').text(ctx.tagline));
            var statusText = ctx.isTv ? joinParts(ctx.info.tv.parts.concat(ctx.info.tv.nextEpisodeText ? [ctx.info.tv.nextEpisodeText] : [])) : ctx.info.upcomingStatus;
            var statusRow = makeRow(makeBadge(statusText));
            if (statusRow) main.append(statusRow);
            var companiesRow = makeCompaniesRow(ctx.movie);
            if (companiesRow) main.append(companiesRow);
            main.append(makeRow(ctx.dynBadge));
            main.append(ctx.buttons);
            ctx.right.find('.fcu-main, .fcu-reactions-badge, .fcu-poster-fallback').remove();
            ctx.right.append(main);
            if (ctx.reactions) ctx.right.append(ctx.reactions);
            if (!ctx.movie.backdrop_path && ctx.movie.poster_path)
                ctx.right.prepend($('<img class="fcu-poster-fallback">').attr('src', Lampa.TMDB.image('t/p/original' + ctx.movie.poster_path)));
        },
        dynParts: function (info, dyn) {
            var rating = dyn.kp >= 1 ? dyn.kp.toFixed(1) + ' KP' : (info.tmdb >= 1 ? info.tmdb.toFixed(1) + ' TMDB' : '');
            return [info.year, info.runtime, info.countries, info.genres, dyn.pg, rating, dyn.quality];
        },
        afterMount: function (ctx) {
            if (ctx.fullComp.scroll && !ctx.fullComp.scroll._fcuWrapped) {
                ctx.fullComp.scroll._fcuWrapped = true;
                var origOnScroll = ctx.fullComp.scroll.onScroll;
                ctx.fullComp.scroll.onScroll = function (pos) {
                    if (origOnScroll) origOnScroll(pos);
                    $('body').toggleClass('fcu--scrolled', pos > 30);
                };
            }
        },
        applyPoster: function (ctx) {
            upgradeBackgroundForTv(ctx);
        },
        revealPoster: function (ctx) {
            upgradeBackgroundForTv(ctx);
        }
    } : {
        prepare: function () {
            window.lampa_settings = window.lampa_settings || {};
            window.lampa_settings.blur_poster = false;
            Lampa.Storage.listener.follow('change', function (event) {
                if (event.name === 'black_style' || event.name === 'cub_theme') applyThemeStyle(32);
            });
        },
        openCard: function () {},
        closeCard: function () {},
        getTitle: function () {
            return $('<span class="fcu-title-text"></span>');
        },
        setTitleText: function (titleEl, text, split) {
            if (split) titleEl.append(document.createTextNode(split[0]), $('<br>'), document.createTextNode(split[1]));
            else titleEl.text(text);
        },
        setTitleLogo: function (titleEl, url) {
            titleEl.html('<img class="fcu-logo" src="' + url + '" alt="">');
        },
        mount: function (ctx) {
            var posterImg = ctx.render.find('.full--poster')[0];
            if (posterImg) posterImg.classList.add('fcu-loading');
            var rows = [
                makeRow(ctx.titleEl).addClass('fcu-row--title'),
                ctx.tagline && makeRow($('<span class="fcu-tagline"></span>').text(ctx.tagline)),
                ctx.isTv && ctx.info.tv.parts.length && makeRow(makeBadge(joinParts(ctx.info.tv.parts))),
                ctx.isTv && ctx.info.tv.nextEpisodeText && makeRow(makeBadge(ctx.info.tv.nextEpisodeText)).addClass('fcu-row--next'),
                makeRow(makeBadge(joinParts([ctx.info.year, ctx.info.runtime, ctx.info.countries])), makeBadge(ctx.info.upcomingStatus), ctx.dynBadge),
                makeRow(makeBadge(ctx.ratingText), makeBadge(ctx.info.genres)),
                makeRow(makeBadge(ctx.info.companies), makeBadge(ctx.info.budget && 'Бюджет ' + ctx.info.budget), ctx.reactions)
            ];
            ctx.right.find('.fcu-row').remove();
            rows.forEach(function (r) { if (r) ctx.right.append(r); });
            ctx.right.append(ctx.buttons);
        },
        dynParts: function (info, dyn) {
            var parts = [info.releasedLabel, dyn.pg, dyn.quality];
            if (dyn.kp >= 1) parts.push(dyn.kp.toFixed(1) + ' KP');
            if (dyn.imdb >= 1) parts.push(dyn.imdb.toFixed(1) + ' IMDB');
            return parts;
        },
        afterMount: function (ctx) {
            requestAnimationFrame(function () {
                if (!ctx.isActive()) return;
                var posterHeight = ctx.render.find('.full-start-new__poster').outerHeight() || 0;
                var lift = Math.min((ctx.right.outerHeight() || 0) + 12, Math.max(posterHeight * 0.6, 0));
                ctx.right.css('margin-top', -lift + 'px');
                applyThemeStyle(posterHeight > 0 ? Math.min(78, Math.ceil((lift / posterHeight) * 100) + 12) : 32);
            });
        },
        applyPoster: function (ctx, url) {
            var posterImg = ctx.render.find('.full--poster')[0];
            var reveal = function () { if (posterImg) posterImg.classList.remove('fcu-loading'); };
            var attempt = 0;
            var apply = function () {
                if (!ctx.isActive() || ++attempt > 20) {
                    if (attempt > 20) reveal();
                    return;
                }
                if (posterImg && posterImg.src) {
                    posterImg.onload = reveal;
                    posterImg.onerror = reveal;
                    posterImg.src = url;
                    setTimeout(reveal, 3000);
                } else {
                    setTimeout(apply, 200);
                }
            };
            apply();
        },
        revealPoster: function (ctx) {
            var posterImg = ctx.render.find('.full--poster')[0];
            if (posterImg) posterImg.classList.remove('fcu-loading');
        }
    };
    var renderTimer = null;
    var focusTimer = null;
    var lastBtn = null;
    function setIcon(btn, svg) {
        var old = btn.find('svg');
        if (old.length) old.replaceWith(svg);
    }
    function trackFocus(el, start) {
        el.on('hover:focus hover:hover hover:touch', function (ev) {
            start.last = ev.target;
            lastBtn = ev.target;
        });
    }
    function makeClone(src, selector, start) {
        var clon = src.clone();
        clon.removeClass('hide').addClass('selector button--extracted');
        clon.on('hover:enter', function () { src.trigger('hover:enter'); });
        trackFocus(clon, start);
        setIcon(clon, ICONS[selector]);
        return clon;
    }
    function makePlayClone(card, play, start) {
        var clon = play.clone();
        clon.removeClass('hide button--play').addClass('selector button--extracted');
        clon.off();
        trackFocus(clon, start);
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
                onLong: function () {},
                onBack: function () { Lampa.Controller.toggle('content'); }
            });
        });
        setIcon(clon, ICONS.play);
        return clon;
    }
    function buildButtons(card, start) {
        var cont = card.find('.full-start-new__buttons');
        var play = cont.find('.button--play').not('.button--extracted').first();
        if (!cont.length || !play.length) return;
        Lampa.Storage.set('full_btn_priority', '');
        card.find('.full-start-new__buttons .button--priority').remove();
        cont.find('.button--extracted').remove();
        var torrent = card.find('.buttons--container > .view--torrent').first();
        var trailer = card.find('.buttons--container > .view--trailer').first();
        var firstBtn = null;
        if (torrent.length && !torrent.hasClass('hide')) {
            var tclon = makeClone(torrent, '.view--torrent', start);
            play.before(tclon);
            firstBtn = tclon;
        }
        var pclone = makePlayClone(card, play, start);
        play.before(pclone);
        if (!firstBtn) firstBtn = pclone;
        if (trailer.length && !trailer.hasClass('hide')) {
            var rclon = makeClone(trailer, '.view--trailer', start);
            pclone.after(rclon);
        }
        card.find('.buttons--container > .full-start__button').not('.view--torrent, .view--trailer').filter(function () {
            return !$(this).hasClass('hide');
        }).addClass('button--menu-item');
        card.find('.buttons--container > .full-start__button').addClass('hide');
        play.addClass('hide');
        if (focusTimer) clearTimeout(focusTimer);
        focusTimer = setTimeout(function () {
            Lampa.Controller.collectionSet(cont);
            var saved = (lastBtn && $.contains(cont[0], lastBtn)) ? lastBtn : null;
            Lampa.Controller.collectionFocus(saved || firstBtn[0], cont);
        }, 50);
    }
    function initCard() {
        window.lampa_settings = window.lampa_settings || {};
        window.lampa_settings.disable_features = window.lampa_settings.disable_features || {};
        window.lampa_settings.disable_features.metadata = true;
        platform.prepare();
        applyThemeStyle(32);
        var currentToken = null;
        var currentFullComp = null;
        var currentWatcher = null;
        var fullTimer;
        Lampa.Listener.follow('full', function (e) {
            if (e.type !== 'complite') return;
            var fullComp = e.link;
            var token = {};
            currentToken = token;
            currentFullComp = fullComp;
            var isActive = function () { return currentToken === token; };
            $('body').addClass('fcu--open').removeClass('fcu--scrolled');
            platform.openCard();
            clearTimeout(fullTimer);
            fullTimer = setTimeout(function () {
                if (!isActive()) return;
                var render = fullComp.render ? fullComp.render() : fullComp.activity.render();
                var right = render.find('.full-start-new__right');
                var buttons = render.find('.full-start-new__buttons');
                if (!right.length || !buttons.length) return;
                var movie = (e.data && e.data.movie) || {};
                var isTv = !!(movie.name || movie.first_air_date);
                var info = collectCardInfo(movie, isTv);
                var dyn = { pg: '', quality: '', kp: 0, imdb: 0 };
                var dynBadge = $('<span class="fcu-badge"></span>');
                function rebuildDyn() {
                    var parts = platform.dynParts(info, dyn);
                    dynBadge.text(joinParts(parts));
                    dynBadge.toggle(parts.length > 0);
                }
                if (isTvScreen) dyn.pg = render.find('.full-start__pg').not('.hide').text().trim();
                rebuildDyn();
                if (currentWatcher) currentWatcher.disconnect();
                currentWatcher = watchLateFields(render, isActive, dyn, rebuildDyn);
                var titleEl = platform.getTitle(render);
                if (!titleEl.length) return;
                var ctx = {
                    render: render,
                    right: right,
                    buttons: buttons,
                    movie: movie,
                    isTv: isTv,
                    info: info,
                    dynBadge: dynBadge,
                    titleEl: titleEl,
                    tagline: movie.tagline || '',
                    reactions: makeReactionsBadge(e.data && e.data.reactions),
                    ratingText: info.tmdb >= 1 ? info.tmdb.toFixed(1) + ' TMDB' : '',
                    fullComp: fullComp,
                    isActive: isActive
                };
                platform.mount(ctx);
                platform.afterMount(ctx);
                if (!movie.id) {
                    platform.revealPoster(ctx);
                    return;
                }
                var split = splitTitle(titleEl.text().trim());
                platform.setTitleText(titleEl, titleEl.text().trim(), split);
                loadImages(movie, isTv, function (images) {
                    if (!isActive()) return;
                    if (images.logo) platform.setTitleLogo(titleEl, images.logo);
                    if (images.poster) platform.applyPoster(ctx, images.poster);
                    else platform.revealPoster(ctx);
                });
            }, 0);
        });
        Lampa.Listener.follow('activity', function (e) {
            if (e.type === 'archive' && e.component === 'full' && isTvScreen) {
                $('body').addClass('fcu--open').removeClass('fcu--scrolled');
                platform.openCard();
                currentFullComp = e.object && e.object.activity && e.object.activity.component;
            }
            if (e.type === 'destroy' && e.component === 'full') {
                clearTimeout(fullTimer);
                if (currentWatcher) { currentWatcher.disconnect(); currentWatcher = null; }
                var destroyedComp = e.object && e.object.activity && e.object.activity.component;
                if (destroyedComp && destroyedComp.scroll) destroyedComp.scroll._fcuWrapped = false;
                if (!isTvScreen || destroyedComp === currentFullComp) {
                    currentToken = null;
                    currentFullComp = null;
                    $('body').removeClass('fcu--open fcu--scrolled');
                    platform.closeCard();
                }
            }
        });
    }
    function initButtons() {
        Lampa.Listener.follow('full', function (e) {
            if (e.type !== 'complite') return;
            var act = e.object && e.object.activity;
            if (!act) return;
            var start = e.link && e.link.items && e.link.items[0];
            var card = $(act.render());
            if (renderTimer) clearTimeout(renderTimer);
            renderTimer = setTimeout(function () {
                buildButtons(card, start || {});
            }, 100);
        });
        Lampa.Controller.listener.follow('toggle', function (e) {
            if (e.name !== 'full_start' || !lastBtn) return;
            if (focusTimer) clearTimeout(focusTimer);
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
                if (renderTimer) clearTimeout(renderTimer);
                if (focusTimer) clearTimeout(focusTimer);
                lastBtn = null;
            }
        });
    }
    function init() {
        initCard();
        initButtons();
    }
    if (window.appready) init();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') init(); });
})();

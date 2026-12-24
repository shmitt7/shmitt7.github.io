(function () {
    if (window.lampaFullCardPack) return;
    window.lampaFullCardPack = true;
    var network = new Lampa.Reguest();
    var imgCache = {};
    var isTvPlatform = Lampa.Platform.screen('tv');

    /* ---------- Кэш изображений ---------- */
    function cacheSet(key, val) {
        if (Object.keys(imgCache).length > 200) imgCache = {};
        imgCache[key] = val;
    }

    /* ---------- Утилиты ---------- */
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

    /* ---------- Реакции ---------- */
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
        el.html('<span style="display:inline-flex;align-items:center;' + (pos > neg ? 'color:#6fcf6f' : 'color:#fff') + '"><img class="' + iconClass + '" src="' + base + 'fire.svg" style="margin-right:0.25em">' + Lampa.Utils.bigNumberToShort(pos) + '</span><span style="color:#fff;margin:0 0.35em">•</span><span style="display:inline-flex;align-items:center;' + (neg > pos ? 'color:#e05555' : 'color:#fff') + '"><img class="' + iconClass + '" src="' + base + 'shit.svg" style="margin-right:0.25em">' + Lampa.Utils.bigNumberToShort(neg) + '</span>');
        return el;
    }

    /* ---------- TMDB изображения ---------- */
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

    /* ---------- Поллинг DOM ---------- */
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

    /* ---------- Сериалы ---------- */
    function serialParts(movie) {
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
        var nextText = '';
        var hasNext = false;
        if (next && next.air_date) {
            var days = daysUntil(next.air_date);
            if (days > 0) {
                hasNext = true;
                nextText = Lampa.Lang.translate('full_next_episode') + ': ' + Lampa.Utils.parseTime(next.air_date).short + ' / ' + Lampa.Lang.translate('full_episode_days_left') + ': ' + days;
            }
        }
        var parts = [];
        if (movie.status && !(movie.status === 'Returning Series' && hasNext) && movie.status !== 'Returning Series') parts.push(statusLabel(movie.status));
        if (movie.status === 'Returning Series' && !hasNext) parts.push(statusLabel(movie.status));
        if (totalSeasons > 0) parts.push(Lampa.Lang.translate('title_seasons') + ': ' + (currentSeason > 0 && currentSeason < totalSeasons ? currentSeason + '/' + totalSeasons : totalSeasons));
        if (totalEpisodes > 0) parts.push(Lampa.Lang.translate('title_episodes') + ': ' + (airedTotal > 0 && airedTotal < totalEpisodes ? airedTotal + '/' + totalEpisodes : totalEpisodes));
        return { parts: parts, nextText: nextText };
    }

    /* ---------- Заголовок ---------- */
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

    /* ---------- Жанры ---------- */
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

    /* ---------- Обычные имена (компании) ---------- */
    function names(list, max) {
        var out = [];
        (list || []).forEach(function (item) {
            var name = item && item.name;
            if (name && out.indexOf(name) === -1 && out.length < (max || 2)) out.push(name);
        });
        return out;
    }

    /* ---------- Локализованные страны (фикс #3) ---------- */
    function countryNames(list, max) {
        var out = [];
        var lang = 'ru';
        try { lang = (Lampa.Storage.field('language') || 'ru').split('-')[0].toLowerCase(); } catch (e) {}
        var dn = null;
        try { dn = new Intl.DisplayNames([lang], { type: 'region' }); } catch (e) {}
        (list || []).forEach(function (item) {
            if (!item) return;
            var name = item.name;
            if (item.iso_3166_1 && dn) {
                try {
                    var localized = dn.of(item.iso_3166_1);
                    if (localized) name = localized;
                } catch (e) {}
            }
            if (name && out.indexOf(name) === -1 && out.length < (max || 2)) out.push(name);
        });
        return out;
    }

    /* ---------- Удаление метаданных и настроения (фикс #1) ---------- */
    function removeMetadataRows(render) {
        render.find(
            '.full-start-new__details, .full-start-new__mood, ' +
            '.full-start__details, .full-start__mood, ' +
            '[class*="metadata"], [class*="mood"]'
        ).remove();
    }

    /* ---------- Стили ---------- */
    var styleEl = null;
    function applyStyle() {
        var computed = getComputedStyle(document.body).backgroundColor;
        var match = computed && computed.match(/(\d+),\s*(\d+),\s*(\d+)/);
        var rgb = match ? match[1] + ',' + match[2] + ',' + match[3] : (Lampa.Storage.field('black_style') ? '0,0,0' : '29,31,32');

        var css =
            /* --- постер --- */
            'body.fcm--open .full-start-new__poster{position:relative!important;overflow:hidden!important;padding-bottom:135%!important;background:transparent!important;}' +
            'body.fcm--open .full-start-new__img{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;object-fit:cover!important;}' +
            'body.fcm--open .full-start-new__poster .card__type{display:none!important;}' +
            'body.fcm--open .full-start-new__poster::after{content:""!important;position:absolute!important;left:0!important;right:0!important;bottom:0!important;height:32%!important;background:linear-gradient(to bottom,rgba(' + rgb + ',0) 0%,rgba(' + rgb + ',1) 100%)!important;pointer-events:none!important;z-index:1!important;}' +

            /* --- правая колонка --- */
            'body.fcm--open .full-start-new__right{position:relative!important;z-index:2!important;border-radius:0!important;background:transparent!important;padding-top:0.4em!important;display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;}' +
            'body.fcm--open .full-start-new__right>*:not(.fcm-row):not(.full-start-new__buttons){display:none!important;}' +

            /* --- удаление метаданных и настроения (фикс #1) --- */
            'body.fcm--open .full-start-new__details,' +
            'body.fcm--open .full-start-new__mood,' +
            'body.fcm--open .full-start__details,' +
            'body.fcm--open .full-start__mood,' +
            'body.fcm--open [class*="metadata"],' +
            'body.fcm--open [class*="mood"]{display:none!important;}' +

            /* --- строки --- */
            '.fcm-row{width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:.3em;}' +
            '.fcm-row:empty{display:none;}' +
            '.fcm-row--title{margin-bottom:.15em;}' +
            '.fcm-title-text{font-size:2em;font-weight:600;line-height:1.15;text-shadow:0 2px 10px rgba(0,0,0,.9);}' +
            '.fcm-logo{max-width:16em;max-height:4.5em;object-fit:contain;}' +
            '.fcm-tagline{font-size:1.15em;opacity:.85;text-shadow:0 2px 8px rgba(0,0,0,.9);}' +

            /* --- БЕЙДЖИ (фикс #2: крупнее и контрастнее) --- */
            '.fcm-badge{display:inline-flex;align-items:center;min-height:1.8em;padding:0 .7em;background:rgba(255,255,255,.14);color:#fff;font-size:1.15em;font-weight:600;border-radius:.4em;white-space:nowrap;border:1px solid rgba(255,255,255,.28);margin:.15em;box-sizing:border-box;text-shadow:0 1px 3px rgba(0,0,0,.65);}' +
            '.fcm-row--status .fcm-badge,.fcm-row--next .fcm-badge{max-width:92%;white-space:normal;text-align:center;}' +
            '.fcm-react-icon{width:1.15em;height:1.15em;flex-shrink:0;}' +

            /* --- кнопки (фикс #5) --- */
            'body.fcm--open .full-start-new__buttons{margin-top:.4em!important;order:99!important;position:sticky!important;bottom:var(--fsc-nav-h,0px)!important;z-index:30!important;background:rgba(0,0,0,.55)!important;backdrop-filter:blur(10px)!important;padding:.5em .8em!important;border-radius:.6em!important;}' +
            'body.fcm--open .full-start-new{padding-bottom:var(--fsc-nav-h,0px)!important;}' +

            /* --- прочее --- */
            'body.fcm--open .full-descr__left{margin-left:auto!important;margin-right:auto!important;text-align:center!important;}' +
            'body.fcm--open .full-descr__details{justify-content:center!important;}' +
            'body.fcm--open .full-descr__tags{justify-content:center!important;}';

        if (!styleEl) {
            styleEl = document.createElement('style');
            document.head.appendChild(styleEl);
        }
        styleEl.textContent = css;
    }

    /* ---------- ОПРЕДЕЛЕНИЕ НИЖНЕЙ ПАНЕЛИ (фикс #5) ---------- */
    function updateNavbarHeight() {
        var nav = $('.navigation').first();
        var h = 0;
        if (nav.length && nav.is(':visible')) {
            var rect = nav[0].getBoundingClientRect();
            h = Math.max(0, window.innerHeight - rect.top);
            if (h > window.innerHeight / 3) h = 0;
        }
        document.documentElement.style.setProperty('--fsc-nav-h', h + 'px');
    }

    function setupNavbarDetection() {
        Lampa.Listener.follow('full', function (e) {
            if (e.type === 'complite') setTimeout(updateNavbarHeight, 120);
        });
        $(window).on('resize', updateNavbarHeight);
        setTimeout(updateNavbarHeight, 500);
    }

    /* ---------- МОБИЛЬНЫЙ РЕЖИМ ---------- */
    function initMobile() {
        window.lampa_settings = window.lampa_settings || {};
        window.lampa_settings.blur_poster = false;
        applyStyle();

        Lampa.Storage.listener.follow('change', function (e) {
            if (e.name === 'black_style' || e.name === 'cub_theme') applyStyle();
        });

        var currentToken = null;

        Lampa.Listener.follow('full', function (e) {
            if (e.type !== 'complite') return;
            var fullComp = e.link;
            var token = currentToken = {};
            var isActive = function () { return currentToken === token; };

            $('body').addClass('fcm--open');

            var render = fullComp.render ? fullComp.render() : fullComp.activity.render();

            /* Фикс #6: правильные селекторы для постера и фона */
            var posterContainer = render.find('.full-start-new__poster');
            var posterImg = render.find('.full-start-new__img').first()[0] ||
                            (posterContainer.length ? posterContainer.find('img').first()[0] : null);
            var backdropEl = render.find('.full--poster').first()[0];

            // Синхронно убираем метаданные сразу (чтобы не было вспышки)
            removeMetadataRows(render);

            setTimeout(function () {
                if (!isActive()) return;

                var right = render.find('.full-start-new__right');
                if (!right.length) return;

                removeMetadataRows(render);

                var movie = (e.data && e.data.movie) || {};
                var isTv = !!movie.name;
                var mediaType = isTv ? 'tv' : 'movie';

                var rowTitle = $('<div class="fcm-row fcm-row--title"></div>');
                var titleSpan = $('<span class="fcm-title-text"></span>');
                var split = splitTitle(titleSpan.text(movie.title || movie.name || '').text(), 30);
                if (split) titleSpan.html(escapeHtml(split[0]) + '<br>' + escapeHtml(split[1]));
                rowTitle.append(titleSpan);

                var rowTagline = $('<div class="fcm-row fcm-row--tagline"></div>');
                if (movie.tagline) rowTagline.append($('<span class="fcm-tagline"></span>').text(movie.tagline));

                var rowStatus = $('<div class="fcm-row fcm-row--status"></div>');
                var rowNext = $('<div class="fcm-row fcm-row--next"></div>');

                if (isTv) {
                    var info = serialParts(movie);
                    if (info.parts.length) rowStatus.append($('<span class="fcm-badge"></span>').text(info.parts.join(' • ')));
                    if (info.nextText) rowNext.append($('<span class="fcm-badge"></span>').text(info.nextText));
                } else if (movie.status && movie.status !== 'Released') {
                    var movieParts = [statusLabel(movie.status)];
                    if (movie.release_date) {
                        var days = daysUntil(movie.release_date);
                        movieParts.push(formatDate(movie.release_date) + (days > 0 ? ' / ' + Lampa.Lang.translate('full_episode_days_left') + ': ' + days : ''));
                    }
                    rowStatus.append($('<span class="fcm-badge"></span>').text(movieParts.join(' • ')));
                }

                var rowMeta = $('<div class="fcm-row fcm-row--meta"></div>');
                var metaParts = [];
                var year = ((movie.release_date || movie.first_air_date || '') + '').slice(0, 4);
                if (year) metaParts.push(year);
                var runtime = formatRuntime(movie.runtime || (movie.episode_run_time && movie.episode_run_time[0]));
                if (runtime) metaParts.push(runtime);
                /* Фикс #3: локализованные страны */
                var countries = countryNames(movie.production_countries, 2);
                if (countries.length) metaParts.push(countries.join(' • '));
                if (metaParts.length) rowMeta.append($('<span class="fcm-badge"></span>').text(metaParts.join(' • ')));

                var pgQualityBadge = $('<span class="fcm-badge"></span>').hide();
                rowMeta.append(pgQualityBadge);

                var pgText = '';
                var qualityText = '';
                var updatePgQuality = function () {
                    var parts = [];
                    if (!isTv && movie.status === 'Released') parts.push(statusLabel(movie.status));
                    if (pgText) parts.push(pgText);
                    if (qualityText) parts.push(qualityText);
                    if (parts.length) pgQualityBadge.text(parts.join(' • ')).show();
                };
                pollEl(render, isActive, '.full-start__pg', extractText, function (v) { pgText = v; updatePgQuality(); }, 0);
                pollEl(render, isActive, '.tag--quality', function (el) {
                    var t = el.find('> div').eq(0).text().trim() || el.text().trim();
                    return t || null;
                }, function (v) { qualityText = v.toUpperCase(); updatePgQuality(); }, 0);

                var rowRatings = $('<div class="fcm-row fcm-row--ratings"></div>');
                var ratingsBadge = $('<span class="fcm-badge"></span>').hide();
                rowRatings.append(ratingsBadge);

                var ratings = {};
                var updateRatings = function () {
                    var parts = [];
                    /* Фикс #4: сначала цифры, потом буквы */
                    if (ratings.imdb) parts.push(ratings.imdb + ' IMDB');
                    if (ratings.kp) parts.push(ratings.kp + ' KP');
                    var tmdb = parseFloat(movie.vote_average || 0);
                    if (tmdb > 0) parts.push(tmdb.toFixed(1) + ' TMDB');
                    if (parts.length) ratingsBadge.text(parts.join(' • ')).show();
                };
                updateRatings();
                pollEl(render, isActive, '.rate--imdb', extractRate, function (v) { ratings.imdb = v; updateRatings(); }, 0);
                pollEl(render, isActive, '.rate--kp', extractRate, function (v) { ratings.kp = v; updateRatings(); }, 0);

                var genres = genreLabels(movie, 2);
                if (genres.length) rowRatings.append($('<span class="fcm-badge"></span>').text(genres.join(', ')));

                var rowCompanies = $('<div class="fcm-row fcm-row--companies"></div>');
                var studios = names(movie.production_companies, 2);
                if (studios.length) rowCompanies.append($('<span class="fcm-badge"></span>').text(studios.join(' • ')));
                var budget = formatBudget(movie.budget);
                if (budget) rowCompanies.append($('<span class="fcm-badge"></span>').text(budget));

                var reactEl = buildReactionsEl(e.data && e.data.reactions, 'fcm-badge fcm-reactions-badge', 'fcm-react-icon');
                if (reactEl) rowCompanies.append(reactEl);

                right.prepend(rowCompanies);
                right.prepend(rowRatings);
                right.prepend(rowMeta);
                right.prepend(rowNext);
                right.prepend(rowStatus);
                right.prepend(rowTagline);
                right.prepend(rowTitle);

                /* Фикс #6: постер — всегда из корректного элемента, консистентно */
                var applyPoster = function (src) {
                    if (!posterImg || !src) return;
                    var preloader = new Image();
                    preloader.onload = function () {
                        if (!isActive()) return;
                        posterImg.src = src;
                    };
                    preloader.src = src;
                };

                if (movie.id) {
                    fetchImages(mediaType, movie.id, function (cached) {
                        if (!isActive()) return;
                        if (cached && cached.logo) {
                            titleSpan.html('<img class="fcm-logo" src="' + cached.logo + '" alt="">');
                        }
                        var posterSrc = (cached && cached.poster) ||
                            (movie.poster_path ? Lampa.TMDB.image('t/p/original' + movie.poster_path) : null);
                        applyPoster(posterSrc);
                    });
                } else if (movie.poster_path) {
                    applyPoster(Lampa.TMDB.image('t/p/original' + movie.poster_path));
                }

                // Обновляем высоту навбара после построения
                setTimeout(updateNavbarHeight, 100);

            }, 0);
        });

        Lampa.Listener.follow('activity', function (e) {
            if (e.type === 'destroy' && e.component === 'full') {
                currentToken = null;
                $('body').removeClass('fcm--open');
            }
        });
    }

    /* ---------- ТВ РЕЖИМ ---------- */
    function initTV() {
        document.head.insertAdjacentHTML('beforeend', '<style>' +
            'body.fsc--open .full-start-new__left{display:none!important}' +
            'body.fsc--open .full-start-new__right{display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;padding-bottom:var(--fsc-nav-h,0px)!important;}' +
            'body.fsc--open .full-start-new__right>*:not(.fsc-row):not(.full-start-new__buttons){display:none!important;}' +
            'body.fsc--open .full-start-new__details,' +
            'body.fsc--open .full-start-new__mood,' +
            'body.fsc--open [class*="metadata"],' +
            'body.fsc--open [class*="mood"]{display:none!important;}' +
            '.fsc-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:.4em;}' +
            '.fsc-row:empty{display:none;}' +
            '.fsc-title-split{font-size:.85em;line-height:1.2;}' +
            '.fsc-logo{max-width:20em;max-height:6em;object-fit:contain;}' +
            '.fsc-badge{display:inline-flex;align-items:center;min-height:1.85em;padding:0 .75em;background:rgba(255,255,255,.14);color:#fff;font-size:1.2em;font-weight:600;border-radius:.4em;white-space:nowrap;border:1px solid rgba(255,255,255,.3);margin:.15em;box-sizing:border-box;text-shadow:0 1px 3px rgba(0,0,0,.65);}' +
            '.fsc-react-icon{width:1.15em;height:1.15em;flex-shrink:0;}' +
            '.fsc-poster-fallback{max-width:14em;border-radius:.5em;margin-bottom:.5em;}' +
            'body.fsc--open .full-start-new__buttons{margin-top:.6em!important;order:99!important;position:sticky!important;bottom:var(--fsc-nav-h,0px)!important;z-index:30!important;background:rgba(0,0,0,.55)!important;backdrop-filter:blur(10px)!important;padding:.5em .8em!important;border-radius:.6em!important;}' +
        '</style>');

        var currentToken = null;
        var currentFullComp = null;
        var fullTimer = null;

        Lampa.Listener.follow('full', function (e) {
            if (e.type !== 'complite') return;
            var fullComp = e.link;
            var token = currentToken = {};
            var isActive = function () { return currentToken === token; };

            fullTimer = setTimeout(function () {
                if (!isActive()) return;
                var render = fullComp.render ? fullComp.render() : fullComp.activity.render();
                var right = render.find('.full-start-new__right');
                if (!right.length) return;

                removeMetadataRows(render);

                var movie = (e.data && e.data.movie) || {};
                var isTv = !!movie.first_air_date;
                var mediaType = isTv ? 'tv' : 'movie';
                var title = render.find('.full-start-new__title');

                var rowStatus = $('<div class="fsc-row fsc-row--status"></div>');
                if (isTv) {
                    var info = serialParts(movie);
                    if (info.parts.length) rowStatus.append($('<span class="fsc-badge"></span>').text(info.parts.join(' • ')));
                    if (info.nextText) rowStatus.append($('<span class="fsc-badge"></span>').text(info.nextText));
                } else if (movie.status && movie.status !== 'Released') {
                    var mp = [statusLabel(movie.status)];
                    if (movie.release_date) mp.push(formatDate(movie.release_date));
                    rowStatus.append($('<span class="fsc-badge"></span>').text(mp.join(' • ')));
                }

                var rowMeta = $('<div class="fsc-row fsc-row--meta"></div>');
                var metaParts = [];
                var year = ((movie.release_date || movie.first_air_date || '') + '').slice(0, 4);
                if (year) metaParts.push(year);
                var runtime = formatRuntime(movie.runtime || (movie.episode_run_time && movie.episode_run_time[0]));
                if (runtime) metaParts.push(runtime);
                /* Фикс #3 */
                var countries = countryNames(movie.production_countries, 2);
                if (countries.length) metaParts.push(countries.join(' • '));
                if (metaParts.length) rowMeta.append($('<span class="fsc-badge"></span>').text(metaParts.join(' • ')));

                var rowRatings = $('<div class="fsc-row fsc-row--ratings"></div>');
                var ratingsBadge = $('<span class="fsc-badge"></span>').hide();
                rowRatings.append(ratingsBadge);

                var ratings = {};
                var updateRatings = function () {
                    var parts = [];
                    /* Фикс #4 */
                    if (ratings.imdb) parts.push(ratings.imdb + ' IMDB');
                    if (ratings.kp) parts.push(ratings.kp + ' KP');
                    var tmdb = parseFloat(movie.vote_average || 0);
                    if (tmdb > 0) parts.push(tmdb.toFixed(1) + ' TMDB');
                    if (parts.length) ratingsBadge.text(parts.join(' • ')).show();
                };
                updateRatings();
                pollEl(render, isActive, '.rate--imdb', extractRate, function (v) { ratings.imdb = v; updateRatings(); }, 0);
                pollEl(render, isActive, '.rate--kp', extractRate, function (v) { ratings.kp = v; updateRatings(); }, 0);

                var genres = genreLabels(movie, 2);
                if (genres.length) rowRatings.append($('<span class="fsc-badge"></span>').text(genres.join(', ')));

                var reactEl = buildReactionsEl(e.data && e.data.reactions, 'fsc-badge fsc-reactions-badge', 'fsc-react-icon');
                if (reactEl) rowRatings.append(reactEl);

                title.after(rowRatings);
                title.after(rowMeta);
                title.after(rowStatus);

                if (!movie.backdrop_path && movie.poster_path)
                    right.prepend($('<img class="fsc-poster-fallback">').attr('src', Lampa.TMDB.image('t/p/original' + movie.poster_path)));

                if (movie.id) {
                    var split = splitTitle(title.text().trim(), 40);
                    if (split) {
                        title.html(escapeHtml(split[0]) + '<br>' + escapeHtml(split[1]));
                        title.addClass('fsc-title-split');
                    }
                    fetchImages(mediaType, movie.id, function (cached) {
                        if (!isActive() || !cached || !cached.logo) return;
                        title.html('<img class="fsc-logo" src="' + cached.logo + '" alt="">');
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

                setTimeout(updateNavbarHeight, 100);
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

    /* ---------- КНОПКИ (без изменений) ---------- */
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

    /* ---------- Инициализация ---------- */
    function init() {
        if (isTvPlatform) initTV();
        else initMobile();
        initButtons();
        setupNavbarDetection();
    }
    if (window.appready) init();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') init(); });
})();

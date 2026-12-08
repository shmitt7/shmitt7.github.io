(function () {  
    if (window.fullCardMerged) return;  
    window.fullCardMerged = true;  
  
    var network = new Lampa.Reguest();  
  
    /* ============ ОБЩИЕ ХЕЛПЕРЫ ============ */  
  
    function tvStatusLabel(status) {  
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
  
    function buildReactionsEl(reactionsData, badgeClass) {  
        if (!Lampa.Storage.field('card_interfice_reactions') || (window.lampa_settings && window.lampa_settings.disable_features && window.lampa_settings.disable_features.reactions)) return null;  
        if (!reactionsData || !reactionsData.result || !reactionsData.result.length) return null;  
        var map = {};  
        reactionsData.result.forEach(function (r) { map[r.type] = r.counter || 0; });  
        var think = map.think || 0;  
        var pos = (map.fire || 0) + (map.nice || 0) + Math.floor(think / 2);  
        var neg = (map.bore || 0) + (map.shit || 0) + Math.ceil(think / 2);  
        if (!pos && !neg) return null;  
        var base = Lampa.Utils.protocol() + Lampa.Manifest.cub_domain + '/img/reactions/';  
        var el = $('<span class="' + badgeClass + ' fcm-reactions-badge"></span>');  
        el.html('<span style="display:inline-flex;align-items:center;' + (pos > neg ? 'color:#6fcf6f' : 'color:#fff') + '"><img class="fcm-react-icon" src="' + base + 'fire.svg" style="margin-right:0.2em">' + Lampa.Utils.bigNumberToShort(pos) + '</span><span style="color:#fff;margin:0 0.3em">•</span><span style="display:inline-flex;align-items:center;' + (neg > pos ? 'color:#e05555' : 'color:#fff') + '"><img class="fcm-react-icon" src="' + base + 'shit.svg" style="margin-right:0.2em">' + Lampa.Utils.bigNumberToShort(neg) + '</span>');  
        return el;  
    }  
  
    // Удаление строк "Метаданные" и "Настроение" из полной карточки  
    function removeMetadataRows(render) {  
        var titles = [Lampa.Lang.translate('title_metadata'), Lampa.Lang.translate('title_moods')];  
        render.find('.items-line').each(function () {  
            var t = $(this).find('.items-line__title').first().text().trim();  
            if (titles.indexOf(t) !== -1) $(this).remove();  
        });  
    }  
  
    // Глобальный стиль: скрыть кнопку "опции" (три точки) в полной карточке  
    var globalStyle = document.createElement('style');  
    globalStyle.textContent = '.full-start-new__buttons .button--options{display:none!important}';  
    document.head.appendChild(globalStyle);  
  
    /* ============ МОБИЛЬНАЯ ВЕРСИЯ (телефон) ============ */  
  
    var imgCache = {};  
    var FORMAT_PATTERNS_M = [': ', ' - ', ' –', ' —'];  
  
    function formatTitleM(text) {  
        if (!text || text.length <= 30) return null;  
        for (var i = 0; i < FORMAT_PATTERNS_M.length; i++) {  
            var sep = FORMAT_PATTERNS_M[i];  
            var idx = text.indexOf(sep);  
            if (idx > 2 && idx + sep.length < text.length - 2) {  
                var part2 = text.slice(idx + sep.length);  
                if (part2.length >= 3) return [text.slice(0, idx), part2];  
            }  
        }  
        return null;  
    }  
  
    function getGenreLabelsM(movie, max) {  
        var result = [];  
        (movie.genres || []).forEach(function (genre) {  
            if (!genre || result.length >= (max || 2)) return;  
            var name = Lampa.Utils.capitalizeFirstLetter(typeof genre === 'object' ? genre.name : genre);  
            if (name && result.indexOf(name) === -1) result.push(name);  
        });  
        return result;  
    }  
  
    function pickPoster(posters) {  
        var textless = (posters || []).filter(function (p) {  
            return p.file_path && p.file_path.slice(-4) !== '.svg' && p.iso_639_1 === null;  
        }).sort(function (a, b) { return (b.vote_average || 0) - (a.vote_average || 0); });  
        return textless.length ? Lampa.TMDB.image('t/p/original' + textless[0].file_path) : null;  
    }  
  
    function pickLogo(posters) {  
        var ru = (posters || []).filter(function (l) {  
            return l.file_path && l.file_path.slice(-4) !== '.svg' && l.iso_639_1 === 'ru';  
        }).sort(function (a, b) { return (b.vote_average || 0) - (a.vote_average || 0); });  
        return ru.length ? Lampa.TMDB.image('t/p/original' + ru[0].file_path) : null;  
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
        styleEl.textContent = 'body.fcm--open .full-start-new__poster{position:relative!important;overflow:hidden!important;padding-bottom:150%!important;background:transparent!important;}' +  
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
  
    function initMobile() {  
        if (Lampa.Platform.screen('tv')) return;  
        window.lampa_settings = window.lampa_settings || {};  
        window.lampa_settings.blur_poster = false;  
        applyThemeStyle(32);  
        Lampa.Storage.listener.follow('change', function (event) {  
            if (event.name === 'black_style' || event.name === 'cub_theme') applyThemeStyle(32);  
        });  
        var currentToken = null;  
        Lampa.Listener.follow('full', function (e) {  
            if (e.type !== 'complite') return;  
            var fullComp = e.link;  
            var token = currentToken = {};  
            $('body').addClass('fcm--open');  
            setTimeout(function () {  
                if (currentToken !== token) return;  
                var render = fullComp.render ? fullComp.render() : fullComp.activity.render();  
                var right = render.find('.full-start-new__right');  
                if (!right.length) return;  
                var movie = (e.data && e.data.movie) || {};  
                var isTv = !!movie.name;  
                var posterImg = render.find('.full--poster')[0];  
                if (posterImg) posterImg.classList.add('fcm-loading');  
                var titleSpan = $('<span class="fcm-title-text"></span>');  
                var rowTitle = $('<div class="fcm-row fcm-row--title"></div>').append(titleSpan);  
                var rowTagline = $('<div class="fcm-row fcm-row--tagline"></div>');  
                if (movie.tagline) rowTagline.append($('<span class="fcm-tagline"></span>').text(movie.tagline));  
                var rowStatus = $('<div class="fcm-row fcm-row--status"></div>');  
                var rowNextEpisode = $('<div class="fcm-row fcm-row--next-episode"></div>');  
                if (isTv) {  
                    var statusParts = [];  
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
                    var hasNextEpisode = false;  
                    var nextEpisode = movie.next_episode_to_air;  
                    if (nextEpisode && nextEpisode.air_date) {  
                        var daysLeft = Math.ceil((Lampa.Utils.parseToDate(nextEpisode.air_date).getTime() - Date.now()) / 86400000);  
                        if (daysLeft > 0) {  
                            hasNextEpisode = true;  
                            rowNextEpisode.append($('<span class="fcm-badge"></span>').text(Lampa.Lang.translate('full_next_episode') + ': ' + Lampa.Utils.parseTime(nextEpisode.air_date).short + ' / ' + Lampa.Lang.translate('full_episode_days_left') + ': ' + daysLeft));  
                        }  
                    }  
                    if (movie.status && !(movie.status === 'Returning Series' && hasNextEpisode)) statusParts.push(tvStatusLabel(movie.status));  
                    if (totalSeasons > 0) statusParts.push(Lampa.Lang.translate('title_seasons') + ': ' + (currentSeason > 0 && currentSeason < totalSeasons ? currentSeason + '/' + totalSeasons : totalSeasons));  
                    if (totalEpisodes > 0) statusParts.push(Lampa.Lang.translate('title_episodes') + ': ' + (airedTotal > 0 && airedTotal < totalEpisodes ? airedTotal + '/' + totalEpisodes : totalEpisodes));  
                    if (statusParts.length) rowStatus.append($('<span class="fcm-badge"></span>').text(statusParts.join(' • ')));  
                }  
                var relise = (movie.release_date || movie.first_air_date || '') + '';  
                var infoParts = [];  
                if (relise) infoParts.push(relise.slice(0, 4));  
                if (movie.runtime > 0) infoParts.push(formatRuntime(movie.runtime));  
                var countries = (movie.production_countries || []).slice(0, 2).map(function (c) {  
                    return Lampa.Lang.translate('country_' + (c.iso_3166_1 || '').toLowerCase()) || c.name;  
                }).filter(Boolean);  
                if (countries.length) infoParts.push(countries.join(', '));  
                var metaParts = [];  
                if (!isTv && movie.status && movie.status.toLowerCase() === 'released') metaParts.push(tvStatusLabel(movie.status));  
                if (!isTv && movie.status && movie.status.toLowerCase() !== 'released') {  
                    metaParts.push(tvStatusLabel(movie.status));  
                    if (movie.release_date) metaParts.push(Lampa.Utils.parseTime(movie.release_date).short);  
                }  
                var currentQuality = null;  
                var currentPg = null;  
                var row4 = $('<div class="fcm-row fcm-row--info"></div>');  
                var badgeInfo = $('<span class="fcm-badge"></span>');  
                var badgeMeta = $('<span class="fcm-badge"></span>');  
                row4.append(badgeInfo, badgeMeta);  
                function rebuildRow4() {  
                    var mParts = metaParts.slice();  
                    if (currentPg) mParts.push(currentPg);  
                    if (currentQuality) mParts.push(currentQuality);  
                    badgeInfo.text(infoParts.join(' • '));  
                    badgeInfo.toggle(infoParts.length > 0);  
                    badgeMeta.text(mParts.join(' • '));  
                    badgeMeta.toggle(mParts.length > 0);  
                    row4.toggle(infoParts.length > 0 || mParts.length > 0);  
                }  
                rebuildRow4();  
                var tmdbRating = parseFloat((movie.vote_average || 0) + '');  
                var genreLabels = getGenreLabelsM(movie, 2);  
                var currentKP = null;  
                var currentImdb = null;  
                var row5 = $('<div class="fcm-row fcm-row--rate"></div>');  
                var badgeRate = $('<span class="fcm-badge"></span>');  
                var badgeGenre = $('<span class="fcm-badge"></span>');  
                row5.append(badgeRate, badgeGenre);  
                function rebuildRow5() {  
                    var rateParts = [];  
                    if (tmdbRating >= 1) rateParts.push(tmdbRating.toFixed(1) + ' TMDB');  
                    if (currentKP >= 1) rateParts.push(currentKP.toFixed(1) + ' KP');  
                    if (currentImdb >= 1) rateParts.push(currentImdb.toFixed(1) + ' IMDB');  
                    badgeRate.text(rateParts.join(' • '));  
                    badgeRate.toggle(rateParts.length > 0);  
                    badgeGenre.text(genreLabels.join(', '));  
                    badgeGenre.toggle(genreLabels.length > 0);  
                    row5.toggle(rateParts.length > 0 || genreLabels.length > 0);  
                }  
                rebuildRow5();  
                var row6 = $('<div class="fcm-row fcm-row--prod"></div>');  
                var companies = (movie.production_companies || []).slice(0, 2).map(function (c) { return c.name; }).filter(Boolean);  
                if (companies.length) row6.append($('<span class="fcm-badge"></span>').text(companies.join(', ')));  
                var budgetText = formatBudget(movie.budget);  
                if (budgetText) row6.append($('<span class="fcm-badge"></span>').text('Бюджет ' + budgetText));  
                var reactEl = buildReactionsEl(e.data && e.data.reactions, 'fcm-badge');  
                if (reactEl) row6.append(reactEl);  
                right.find('.fcm-row').remove();  
                right.append(rowTitle, rowTagline, rowStatus, rowNextEpisode, row4, row5, row6, render.find('.full-start-new__buttons'));  
                removeMetadataRows(render);  
                setTimeout(function () { if (currentToken === token) removeMetadataRows(render); }, 1000);  
                requestAnimationFrame(function () {  
                    if (currentToken !== token) return;  
                    var posterHeight = render.find('.full-start-new__poster').outerHeight() || 0;  
                    var lift = Math.min((right.outerHeight() || 0) + 12, Math.max(posterHeight * 0.6, 0));  
                    right.css('margin-top', -lift + 'px');  
                    applyThemeStyle(posterHeight > 0 ? Math.min(78, Math.ceil((lift / posterHeight) * 100) + 12) : 32);  
                });  
                function pollEl(selector, extract, onFound, attempt) {  
                    if (currentToken !== token || attempt > 30) return;  
                    var el = render.find(selector);  
                    if (el.length) {  
                        var val = extract(el);  
                        if (val !== null && val !== undefined) onFound(val);  
                    } else {  
                        setTimeout(function () { pollEl(selector, extract, onFound, attempt + 1); }, 500);  
                    }  
                }  
                var extractRate = function (el) {  
                    var v = parseFloat(el.find('> div').eq(0).text().replace(',', '.'));  
                    return (!isNaN(v) && v > 0) ? v : null;  
                };  
                var extractText = function (el) { return el.first().text().trim() || null; };  
                pollEl('.rate--kp:not(.hide)', extractRate, function (v) { currentKP = v; rebuildRow5(); }, 0);  
                pollEl('.rate--imdb:not(.hide)', extractRate, function (v) { currentImdb = v; rebuildRow5(); }, 0);  
                pollEl('.full-start__pg:not(.hide)', extractText, function (v) { currentPg = v; rebuildRow4(); }, 0);  
                setTimeout(function () {  
                    pollEl('.tag--quality', extractText, function (v) { currentQuality = v; rebuildRow4(); }, 0);  
                }, 300);  
                var revealPoster = function () {  
                    if (posterImg) posterImg.classList.remove('fcm-loading');  
                };  
                if (movie.id) {  
                    var rawText = render.find('.full-start-new__title').text().trim();  
                    var split = formatTitleM(rawText);  
                    if (split) {  
                        titleSpan.append(document.createTextNode(split[0]), $('<br>'), document.createTextNode(split[1]));  
                    } else {  
                        titleSpan.text(rawText);  
                    }  
                    var applyPoster = function (url, attempt) {  
                        if (currentToken !== token || attempt > 20) {  
                            if (attempt > 20) revealPoster();  
                            return;  
                        }  
                        if (posterImg && posterImg.src) {  
                            posterImg.onload = revealPoster;  
                            posterImg.onerror = revealPoster;  
                            posterImg.src = url;  
                            setTimeout(revealPoster, 3000);  
                        } else {  
                            setTimeout(function () { applyPoster(url, attempt + 1); }, 200);  
                        }  
                    };  
                    var applyImages = function (cached) {  
                        if (cached.logo) titleSpan.html('<img class="fcm-logo" src="' + cached.logo + '" alt="">');  
                        if (cached.poster) applyPoster(cached.poster, 0);  
                        else revealPoster();  
                    };  
                    var cacheKey = (isTv ? 'tv' : 'movie') + '_' + movie.id;  
                    if (imgCache[cacheKey] !== undefined) {  
                        applyImages(imgCache[cacheKey]);  
                    } else {  
                        var imagesUrl = Lampa.TMDB.api(cacheKey.replace('_', '/') + '/images?api_key=' + Lampa.TMDB.key() + '&language=ru&include_image_language=ru,null');  
                        network.silent(imagesUrl, function (data) {  
                            if (currentToken !== token) return;  
                            if (Object.keys(imgCache).length > 200) imgCache = {};  
                            imgCache[cacheKey] = {  
                                logo: pickLogo(data.logos),  
                                poster: pickPoster(data.posters) || (movie.backdrop_path ? Lampa.TMDB.image('t/p/original' + movie.backdrop_path) : null)  
                            };  
                            applyImages(imgCache[cacheKey]);  
                        }, function () { revealPoster(); }, false, { cache: { life: 1440 } });  
                    }  
                } else {  
                    revealPoster();  
                }  
            }, 0);  
        });  
        Lampa.Listener.follow('activity', function (e) {  
            if (e.type === 'destroy' && e.component === 'full') {  
                currentToken = null;  
                $('body').removeClass('fcm--open');  
            }  
        });  
    }  
  
    /* ============ ТВ ВЕРСИЯ ============ */  
  
    var logoCache = {};  
    var logoCacheSize = 0;  
    var FORMAT_PATTERNS_TV = [  
        { sep: ': ', keep: 1 },  
        { sep: ' - ', keep: 2 },  
        { sep: ' –', keep: 2 },  
        { sep: ' —', keep: 2 }  
    ];  
  
    function escapeHtml(s) {  
        return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');  
    }  
  
    function formatTitleTV(text) {  
        if (!text || text.length <= 30) return null;  
        for (var pi = 0; pi < FORMAT_PATTERNS_TV.length; pi++) {  
            var sep = FORMAT_PATTERNS_TV[pi].sep;  
            var keep = FORMAT_PATTERNS_TV[pi].keep;  
            var idx = text.indexOf(sep);  
            if (idx > 2 && idx + sep.length < text.length - 2) {  
                var part1 = text.slice(0, idx + keep);  
                var part2 = text.slice(idx + keep).replace(/^\s+/, '');  
                if (part2.length >= 3) return escapeHtml(part1) + '<br>' + escapeHtml(part2);  
            }  
        }  
        return null;  
    }  
  
    function getGenreLabelsTV(movie, max) {  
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
            if ((priority === 'Аниме' || priority === 'Мультсериал' || priority === 'Мультфильм') && gId === 16) continue;  
            var name = Lampa.Utils.capitalizeFirstLetter(g.name);  
            if (name && result.indexOf(name) === -1) result.push(name);  
        }  
        return result;  
    }  
  
    function initTV() {  
        if (!Lampa.Platform.screen('tv')) return;  
        var style = document.createElement('style');  
        style.textContent = 'body.fsc--open .full-start__background{position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;width:100vw!important;height:100vh!important;z-index:0!important;object-fit:cover!important;-webkit-mask-image:none!important;mask-image:none!important;pointer-events:none!important;filter:none!important;opacity:0;transition:opacity 0.5s ease-in-out;}body.fsc--open .full-start__background.loaded{opacity:0.8!important;}body.fsc--open .full-start__background.dim{opacity:0!important;transition:opacity 0s!important;}body.fsc--open:not(.fsc--scrolled) .background{opacity:0!important;transition:none!important;}body.fsc--open.fsc--scrolled .background{opacity:1!important;transition:opacity 0.4s!important;}body.fsc--open:not(.fsc--scrolled) .head{background:transparent!important;}body.fsc--open .full-start-new{position:relative!important;overflow:visible!important;}body.fsc--open .full-start-new__body{min-height:calc(100vh - 6em)!important;align-items:stretch!important;justify-content:center!important;overflow:visible!important;}body.fsc--open .full-start-new__right{display:flex!important;flex-direction:column!important;min-height:calc(100vh - 6em)!important;justify-content:flex-end!important;align-items:center!important;text-align:center!important;padding-bottom:0.8em!important;overflow:visible!important;position:relative!important;}body.fsc--open.fsc--scrolled .full-start-new__right{min-height:0!important;}body.fsc--open .full-start-new__left{display:none!important;}body.fsc--open .full-start-new__right>*:not(.fsc-main):not(.fsc-poster-fallback):not(.fsc-reactions-badge){display:none!important;}.fsc-main{display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;margin-bottom:0.2em!important;width:100%!important;}body.fsc--open.fsc--scrolled .fsc-main{display:none!important;}body.fsc--open .full-start-new__title{text-align:center!important;max-width:100%!important;text-shadow:0 2px 12px rgba(0,0,0,0.95)!important;margin-bottom:0.15em!important;display:block!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;-webkit-line-clamp:unset!important;line-clamp:unset!important;}body.fsc--open .full-start-new__title.fsc-title-split{white-space:normal!important;text-overflow:clip!important;display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;line-clamp:2!important;}.fsc-logo{max-width:18em!important;max-height:5em!important;object-fit:contain!important;}.fsc-center-row{display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;margin-bottom:0.2em!important;}.fsc-serial-badge{display:inline-flex!important;align-items:center!important;height:1.5em!important;padding:0 0.5em!important;background:rgba(0,0,0,0.65)!important;color:#fff!important;font-size:1.25em!important;font-weight:600!important;border-radius:0.35em!important;white-space:nowrap!important;box-sizing:border-box!important;border:1px solid rgba(255,255,255,0.2)!important;margin:0.05em!important;text-shadow:none!important;}.fsc-poster-fallback{flex:1 1 0!important;min-height:0!important;max-width:60%!important;object-fit:cover!important;object-position:center top!important;margin-bottom:0.5em!important;border-radius:1em!important;}.fsc-react-icon{width:1em!important;height:1em!important;flex-shrink:0!important;}.fsc-reactions-badge{position:absolute!important;bottom:1em!important;right:0!important;z-index:10!important;}body.fsc--open.fsc--scrolled .fsc-reactions-badge{display:none!important;}body.fsc--open .fsc-main .full-start-new__buttons{margin-top: 0.5em !important;}';  
        document.head.appendChild(style);  
        var currentToken = null;  
        var currentFullComp = null;  
        var fullTimer;  
        Lampa.Listener.follow('full', function (e) {  
            if (e.type !== 'complite') return;  
            var fullComp = e.link;  
            var token = {};  
            currentToken = token;  
            currentFullComp = fullComp;  
            $('body').addClass('fsc--open').removeClass('fsc--scrolled');  
            if (!Lampa.Storage.field('card_interfice_cover')) $('body').removeClass('card--no-cover');  
            clearTimeout(fullTimer);  
            fullTimer = setTimeout(function () {  
                if (currentToken !== token) return;  
                var render = fullComp.render();  
                var right = render.find('.full-start-new__right');  
                var title = render.find('.full-start-new__title');  
                var buttons = render.find('.full-start-new__buttons');  
                if (!right.length || !title.length || !buttons.length) return;  
                var movie = e.data.movie || {};  
                var isTv = !!movie.first_air_date;  
                var mediaType = isTv ? 'tv' : 'movie';  
                var relDate = movie.release_date || movie.first_air_date || '';  
                var year = relDate ? relDate.slice(0, 4) : '';  
                var runtimeRaw = (movie.episode_run_time || [])[0] || movie.runtime || 0;  
                var runtime = formatRuntime(runtimeRaw);  
                var pg = render.find('.full-start__pg').not('.hide').text().trim();  
                var countries = (movie.production_countries || []).slice(0, 2).map(function (c) {  
                    var k = 'country_' + (c.iso_3166_1 || '').toLowerCase();  
                    var t = Lampa.Lang.translate(k);  
                    return (t && t !== k) ? t : (c.iso_3166_1 || '');  
                }).filter(Boolean);  
                var genreLabels = getGenreLabelsTV(movie, 2);  
                var tmdbRating = movie.vote_average ? parseFloat(movie.vote_average) : 0;  
                var infoParts = [];  
                if (year) infoParts.push(year);  
                if (runtime) infoParts.push(runtime);  
                if (countries.length) infoParts.push(countries.join(', '));  
                if (genreLabels.length) infoParts.push(genreLabels.join(', '));  
                if (pg) infoParts.push(pg);  
                var currentKP = null;  
                var currentQuality = null;  
                var infoEl = $('<span class="fsc-serial-badge"></span>');  
                function rebuildInfo() {  
                    var parts = infoParts.slice();  
                    if (currentKP !== null && currentKP >= 1) parts.push(currentKP.toFixed(1) + ' KP');  
                    else if (tmdbRating >= 1) parts.push(tmdbRating.toFixed(1) + ' TMDB');  
                    if (currentQuality) parts.push(currentQuality);  
                    infoEl.text(parts.join(' • '));  
                }  
                rebuildInfo();  
                function pollEl(selector, extract, onFound, attempt) {  
                    if (currentToken !== token || attempt > 30) return;  
                    var el = render.find(selector);  
                    if (el.length) {  
                        var val = extract(el);  
                        if (val !== null && val !== undefined) onFound(val);  
                    } else {  
                        setTimeout(function () { pollEl(selector, extract, onFound, attempt + 1); }, 500);  
                    }  
                }  
                pollEl('.rate--kp:not(.hide)', function (el) {  
                    var val = parseFloat(el.find('> div').eq(0).text().replace(',', '.'));  
                    return (!isNaN(val) && val > 0) ? val : null;  
                }, function (val) { currentKP = val; rebuildInfo(); }, 0);  
                setTimeout(function () {  
                    pollEl('.tag--quality', function (el) { return el.first().text().trim() || null; },  
                        function (val) { currentQuality = val; rebuildInfo(); }, 0);  
                }, 300);  
                var serialEl = null;  
                if (isTv) {  
                    var lastEpisode = movie.last_episode_to_air;  
                    var currentSeason = lastEpisode ? lastEpisode.season_number : 0;  
                    var totalSeasons = movie.number_of_seasons || 0;  
                    var totalEpisodes = movie.number_of_episodes || 0;  
                    var currentEpisode = lastEpisode ? lastEpisode.episode_number : 0;  
                    var airedTotal = 0;  
                    if (movie.seasons && lastEpisode) {  
                        for (var si = 0; si < movie.seasons.length; si++) {  
                            var season = movie.seasons[si];  
                            if (season.season_number > 0 && season.season_number < currentSeason) airedTotal += season.episode_count || 0;  
                        }  
                        airedTotal += currentEpisode;  
                    }  
                    var tvStatus = movie.status || '';  
                    var hasNextEpisode = false;  
                    var nextEpisodeText = '';  
                    var nextEpisode = movie.next_episode_to_air;  
                    if (nextEpisode && nextEpisode.air_date) {  
                        var daysLeft = Math.ceil((Lampa.Utils.parseToDate(nextEpisode.air_date).getTime() - Date.now()) / 86400000);  
                        if (daysLeft > 0) {  
                            hasNextEpisode = true;  
                            nextEpisodeText = Lampa.Lang.translate('full_next_episode') + ': '  
                                + Lampa.Utils.parseTime(nextEpisode.air_date).short + ' / '  
                                + Lampa.Lang.translate('full_episode_days_left') + ': ' + daysLeft;  
                        }  
                    }  
                    var serialParts = [];  
                    if (tvStatus && !(tvStatus === 'Returning Series' && hasNextEpisode))  
                        serialParts.push(tvStatusLabel(tvStatus));  
                    if (totalSeasons > 0) {  
                        var seasonsText = (currentSeason > 0 && currentSeason < totalSeasons)  
                            ? currentSeason + '/' + totalSeasons  
                            : totalSeasons;  
                        serialParts.push(Lampa.Lang.translate('title_seasons') + ': ' + seasonsText);  
                    }  
                    if (totalEpisodes > 0) {  
                        var episodesText = (airedTotal > 0 && airedTotal < totalEpisodes)  
                            ? airedTotal + '/' + totalEpisodes  
                            : totalEpisodes;  
                        serialParts.push(Lampa.Lang.translate('title_episodes') + ': ' + episodesText);  
                    }  
                    if (hasNextEpisode) serialParts.push(nextEpisodeText);  
                    if (serialParts.length) serialEl = $('<span class="fsc-serial-badge"></span>').text(serialParts.join(' • '));  
                }  
                var movieStatusEl = null;  
                if (!isTv) {  
                    var movieStatus = movie.status || '';  
                    if (movieStatus && movieStatus.toLowerCase() !== 'released') {  
                        var movieParts = [tvStatusLabel(movieStatus)];  
                        if (movie.release_date) movieParts.push(Lampa.Utils.parseTime(movie.release_date).short);  
                        movieStatusEl = $('<span class="fsc-serial-badge"></span>').text(movieParts.join(' • '));  
                    }  
                }  
                var reactEl = buildReactionsEl(e.data && e.data.reactions, 'fsc-serial-badge');  
                var main = $('<div class="fsc-main"></div>');  
                main.append(title);  
                if (isTv && serialEl)  
                    main.append($('<div class="fsc-center-row"></div>').append(serialEl));  
                else if (!isTv && movieStatusEl)  
                    main.append($('<div class="fsc-center-row"></div>').append(movieStatusEl));  
                main.append($('<div class="fsc-center-row"></div>').append(infoEl));  
                main.append(buttons);  
                right.find('.fsc-main, .fsc-reactions-badge, .fsc-poster-fallback').remove();  
                right.append(main);  
                if (reactEl) right.append(reactEl);  
                if (!movie.backdrop_path && movie.poster_path)  
                    right.prepend($('<img class="fsc-poster-fallback">').attr('src', Lampa.TMDB.image('t/p/original' + movie.poster_path)));  
                removeMetadataRows(render);  
                setTimeout(function () { if (currentToken === token) removeMetadataRows(render); }, 1000);  
                if (movie.id) {  
                    var rawHtml = title.html();  
                    var titleText = title.text().trim();  
                    var formatted = formatTitleTV(titleText);  
                    var origHtml = formatted !== null ? formatted : rawHtml;  
                    if (formatted !== null) { title.html(origHtml); title.addClass('fsc-title-split'); }  
                    function applyLogo(url) {  
                        title.html('<img class="fsc-logo" src="' + url + '" alt="">');  
                        title.removeClass('fsc-title-split');  
                    }  
                    var cacheKey = mediaType + '_' + movie.id;  
                    if (logoCache[cacheKey] !== undefined) {  
                        if (logoCache[cacheKey]) applyLogo(logoCache[cacheKey]);  
                    } else {  
                        var logoUrl = Lampa.TMDB.api(mediaType + '/' + movie.id + '/images?api_key=' + Lampa.TMDB.key() + '&language=ru&include_image_language=ru');  
                        network.silent(logoUrl, function (data) {  
                            if (currentToken !== token) return;  
                            var logos = (data.logos || []).filter(function (l) { return l.file_path && l.file_path.slice(-4) !== '.svg' && l.iso_639_1 === 'ru'; });  
                            logos.sort(function (a, b) { return b.vote_average - a.vote_average; });  
                            if (logoCacheSize > 200) { logoCache = {}; logoCacheSize = 0; }  
                            logoCache[cacheKey] = logos.length ? Lampa.TMDB.image('t/p/original' + logos[0].file_path) : null;  
                            logoCacheSize++;  
                            if (logoCache[cacheKey]) applyLogo(logoCache[cacheKey]);  
                        }, function () {}, false, { cache: { life: 1440 } });  
                    }  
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
  
    /* ============ КНОПКИ (работают и на ТВ, и на телефоне) ============ */  
  
    var ICONS = {  
        play: '<svg width="24" height="24" viewBox="0 0 48 48"><path fill="#3B82F6" d="M16.5 7.4C13 5.5 8.6 7.4 8.6 11.6v24.8c0 4.2 4.4 6.1 7.9 4.2l21.8-12.4c3.5-2 3.5-6.4 0-8.4z"/></svg>',  
        '.view--torrent': '<svg width="24" height="24" viewBox="0 0 48 48"><path fill="#4caf50" d="M23.501,44.125c11.016,0,20-8.984,20-20c0-11.015-8.984-20-20-20c-11.016,0-20,8.985-20,20C3.501,35.141,12.485,44.125,23.501,44.125z"/><path fill="#fff" d="M43.252,27.114C39.718,25.992,38.055,19.625,34,11l-7,1.077c1.615,4.905,8.781,16.872,0.728,18.853C20.825,32.722,17.573,20.519,15,14l-8,2l10.178,27.081c1.991,0.67,4.112,1.044,6.323,1.044c0.982,0,1.941-0.094,2.885-0.232l-4.443-8.376c6.868,1.552,12.308-0.869,12.962-6.203c1.727,2.29,4.089,3.183,6.734,3.172C42.419,30.807,42.965,29.006,43.252,27.114z"/></svg>',  
        '.view--trailer': '<svg width="24" height="24" viewBox="0 0 48 48"><path d="M47.044 12.3709C46.7726 11.3497 46.2378 10.4178 45.493 9.66822C44.7483 8.91869 43.8197 8.37791 42.8003 8.1C39.0476 7.09091 24.0476 7.09091 24.0476 7.09091C24.0476 7.09091 9.04761 7.09091 5.29488 8.1C4.27547 8.37791 3.34693 8.91869 2.60218 9.66822C1.85744 10.4178 1.32262 11.3497 1.05124 12.3709C0.0476075 16.14 0.0476074 24 0.0476074 24C0.0476074 24 0.0476075 31.86 1.05124 35.6291C1.32262 36.6503 1.85744 37.5822 2.60218 38.3318C3.34693 39.0813 4.27547 39.6221 5.29488 39.9C9.04761 40.9091 24.0476 40.9091 24.0476 40.9091C24.0476 40.9091 39.0476 40.9091 42.8003 39.9C43.8197 39.6221 44.7483 39.0813 45.493 38.3318C46.2378 37.5822 46.7726 36.6503 47.044 35.6291C48.0476 31.86 48.0476 24 48.0476 24C48.0476 24 48.0476 16.14 47.044 12.3709Z" fill="#FF0302"/><path d="M19.1385 31.1373V16.8628L31.684 24.0001L19.1385 31.1373Z" fill="#FEFEFE"/></svg>'  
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
    function cleanup(card) {  
        Lampa.Storage.set('full_btn_priority', '');  
        card.find('.full-start-new__buttons .button--priority').remove();  
    }  
    function buildButtons(card, start) {  
        var cont = card.find('.full-start-new__buttons');  
        var play = cont.find('.button--play').not('.button--extracted').first();  
        if (!cont.length || !play.length) return;  
        cleanup(card);  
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
  
    /* ============ ЗАПУСК ============ */  
  
    function init() {  
        initMobile();  
        initTV();  
        initButtons();  
    }  
  
    if (window.appready) init();  
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') init(); });  
})();

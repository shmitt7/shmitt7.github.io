(function () {  
    if (window.fullCardMobile) return;  
    window.fullCardMobile = true;  
  
    var imgCache = {}; // key -> {logo: url|null, poster: url|null}  
    var network = new Lampa.Reguest();  
  
    var FORMAT_PATTERNS = [': ', ' - ', ' \u2013', ' \u2014'];  
  
    function formatTitle(text) {  
        if (!text || text.length <= 30) return null;  
        for (var i = 0; i < FORMAT_PATTERNS.length; i++) {  
            var sep = FORMAT_PATTERNS[i];  
            var idx = text.indexOf(sep);  
            if (idx > 2 && idx + sep.length < text.length - 2) {  
                var part2 = text.slice(idx + sep.length);  
                if (part2.length >= 3) return [text.slice(0, idx), part2];  
            }  
        }  
        return null;  
    }  
  
    function getGenreLabels(movie, max) {  
        var result = [];  
        (movie.genres || []).forEach(function (genre) {  
            if (!genre || result.length >= (max || 2)) return;  
            var name = Lampa.Utils.capitalizeFirstLetter(typeof genre === 'object' ? genre.name : genre);  
            if (name && result.indexOf(name) === -1) result.push(name);  
        });  
        return result;  
    }  
  
    function tvStatusLabel(status) {  
        return Lampa.Lang.translate('tv_status_' + status.toLowerCase().replace(/ /g, '_'));  
    }  
  
    function formatRuntime(minutesTotal) {  
        if (!minutesTotal || minutesTotal <= 0) return '';  
        var hours = Math.floor(minutesTotal / 60);  
        return (hours > 0 ? hours + '\u0447 ' : '') + (minutesTotal % 60) + '\u043C';  
    }  
  
    function formatBudget(budget) {  
        if (!budget || budget <= 0) return '';  
        return budget >= 1000000 ? Math.round(budget / 1000000) + 'm $' : Math.round(budget / 1000) + '\u043A $';  
    }  
  
    function buildReactionsEl(reactionsData) {  
        if (!Lampa.Storage.field('card_interfice_reactions') ||  
            (window.lampa_settings && window.lampa_settings.disable_features && window.lampa_settings.disable_features.reactions)) return null;  
        if (!reactionsData || !reactionsData.result || !reactionsData.result.length) return null;  
  
        var map = {};  
        reactionsData.result.forEach(function (r) { map[r.type] = r.counter || 0; });  
  
        var think = map.think || 0;  
        var pos = (map.fire || 0) + (map.nice || 0) + Math.floor(think / 2);  
        var neg = (map.bore || 0) + (map.shit || 0) + Math.ceil(think / 2);  
        if (!pos && !neg) return null;  
  
        var base = Lampa.Utils.protocol() + Lampa.Manifest.cub_domain + '/img/reactions/';  
        var el = $('<span class="fcm-badge fcm-reactions-badge"></span>');  
        el.html(  
            '<span style="display:inline-flex;align-items:center;' + (pos > neg ? 'color:#6fcf6f' : 'color:#fff') + '">' +  
            '<img class="fcm-react-icon" src="' + base + 'fire.svg" style="margin-right:0.2em">' + Lampa.Utils.bigNumberToShort(pos) + '</span>' +  
            '<span style="color:#fff;margin:0 0.3em">\u2022</span>' +  
            '<span style="display:inline-flex;align-items:center;' + (neg > pos ? 'color:#e05555' : 'color:#fff') + '">' +  
            '<img class="fcm-react-icon" src="' + base + 'shit.svg" style="margin-right:0.2em">' + Lampa.Utils.bigNumberToShort(neg) + '</span>'  
        );  
        return el;  
    }  
  
    // только textless-постеры (iso_639_1 === null); ru не берём — название на постере  
    // будет конфликтовать с логотипом  
    function pickPoster(posters) {  
        var textless = (posters || []).filter(function (p) {  
            return p.file_path && p.file_path.slice(-4) !== '.svg' && p.iso_639_1 === null;  
        }).sort(function (a, b) { return (b.vote_average || 0) - (a.vote_average || 0); });  
        return textless.length ? Lampa.TMDB.image('t/p/original' + textless[0].file_path) : null;  
    }  
  
    function pickLogo(logos) {  
        var ru = (logos || []).filter(function (l) {  
            return l.file_path && l.file_path.slice(-4) !== '.svg' && l.iso_639_1 === 'ru';  
        }).sort(function (a, b) { return (b.vote_average || 0) - (a.vote_average || 0); });  
        return ru.length ? Lampa.TMDB.image('t/p/original' + ru[0].file_path) : null;  
    }  
  
    var styleEl = null;  
  
    function applyThemeStyle(gradientPercent) {  
        var computed = getComputedStyle(document.body).backgroundColor;  
        var match = computed && computed.match(/(\d+),\s*(\d+),\s*(\d+)/);  
        var baseRgb = match ? match[1] + ',' + match[2] + ',' + match[3]  
            : (Lampa.Storage.field('black_style') ? '0,0,0' : '29,31,32');  
        var gp = gradientPercent || 32;  
  
        if (!styleEl) {  
            styleEl = document.createElement('style');  
            document.head.appendChild(styleEl);  
        }  
  
        styleEl.textContent =  
            'body.fcm--open .full-start-new__poster{position:relative!important;overflow:hidden!important;padding-bottom:150%!important;background:transparent!important;}' +  
            'body.fcm--open .full-start-new__img{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;object-fit:cover!important;}' +  
            'body.fcm--open .full--poster.fcm-loading{opacity:0!important;}' +  
            'body.fcm--open .full-start-new__poster::after{content:""!important;position:absolute!important;left:0!important;right:0!important;bottom:0!important;height:' + gp + '%!important;' +  
            'background:linear-gradient(to bottom,rgba(' + baseRgb + ',0) 0%,rgba(' + baseRgb + ',1) 100%)!important;pointer-events:none!important;z-index:1!important;}' +  
            'body.fcm--open .full-start-new__right{position:relative!important;z-index:2!important;border-radius:0!important;background:transparent!important;padding-top:0.6em!important;' +  
            'display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;}' +  
            'body.fcm--open .full-start-new__right>*:not(.fcm-row):not(.full-start-new__buttons){display:none!important;}' +  
            '.fcm-row{width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:.35em;}' +  
            '.fcm-row:empty{display:none;}' +  
            '.fcm-row--title{margin-bottom:.15em;}' +  
            '.fcm-title-text{font-size:2em;font-weight:600;line-height:1.15;text-shadow:0 2px 10px rgba(0,0,0,.9);}' +  
            '.fcm-logo{max-width:16em;max-height:4.5em;object-fit:contain;}' +  
            '.fcm-tagline{font-size:1.15em;opacity:.85;text-shadow:0 2px 8px rgba(0,0,0,.9);}' +  
            '.fcm-badge{display:inline-flex;align-items:center;min-height:1.6em;padding:0 .55em;background:rgba(255,255,255,.08);color:#fff;' +  
            'font-size:1.05em;font-weight:600;border-radius:.35em;white-space:nowrap;border:1px solid rgba(255,255,255,.2);margin:.12em;box-sizing:border-box;}' +  
            '.fcm-row--next-episode .fcm-badge{max-width:92%;white-space:normal;text-align:center;}' +  
            '.fcm-react-icon{width:1em;height:1em;flex-shrink:0;}' +  
            'body.fcm--open .full-start-new__buttons{margin-top:.6em!important;order:99!important;}';  
    }  
  
    function init() {  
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
  
                // сразу прячем стандартный фон, пока не подгрузим свой  
                var posterImg = render.find('.full--poster')[0];  
                if (posterImg) posterImg.classList.add('fcm-loading');  
  
                // --- title ---  
                var titleSpan = $('<span class="fcm-title-text"></span>');  
                var rowTitle = $('<div class="fcm-row fcm-row--title"></div>').append(titleSpan);  
  
                // --- tagline ---  
                var rowTagline = $('<div class="fcm-row fcm-row--tagline"></div>');  
                if (movie.tagline) rowTagline.append($('<span class="fcm-tagline"></span>').text(movie.tagline));  
  
                // --- status / next episode ---  
                var rowStatus = $('<div class="fcm-row fcm-row--status"></div>');  
                var rowNextEpisode = $('<div class="fcm-row fcm-row--next-episode"></div>');  
  
                if (isTv) {  
                    var parts = [];  
                    var lastEpisode = movie.last_episode_to_air;  
                    var currentSeason = lastEpisode ? lastEpisode.season_number : 0;  
                    var totalSeasons = movie.number_of_seasons || 0;  
                    var totalEpisodes = movie.number_of_episodes || 0;  
  
                    // сколько серий уже вышло: полные сезоны до текущего + серии текущего  
                    var airedTotal = 0;  
                    if (movie.seasons && lastEpisode) {  
                        for (var si = 0; si < movie.seasons.length; si++) {  
                            var season = movie.seasons[si];  
                            if (season.season_number > 0 && season.season_number < currentSeason) {  
                                airedTotal += season.episode_count || 0;  
                            }  
                        }  
                        airedTotal += lastEpisode.episode_number || 0;  
                    }  
  
                    // следующая серия — считаем сами, .tag--episode в новом шаблоне нет  
                    var hasNextEpisode = false;  
                    var nextEpisode = movie.next_episode_to_air;  
                    if (nextEpisode && nextEpisode.air_date) {  
                        var daysLeft = Math.ceil((Lampa.Utils.parseToDate(nextEpisode.air_date).getTime() - Date.now()) / 86400000);  
                        if (daysLeft > 0) {  
                            hasNextEpisode = true;  
                            rowNextEpisode.append($('<span class="fcm-badge"></span>').text(  
                                Lampa.Lang.translate('full_next_episode') + ': ' +  
                                Lampa.Utils.parseTime(nextEpisode.air_date).short + ' / ' +  
                                Lampa.Lang.translate('full_episode_days_left') + ': ' + daysLeft  
                            ));  
                        }  
                    }  
  
                    if (movie.status && !(movie.status === 'Returning Series' && hasNextEpisode)) {  
                        parts.push(tvStatusLabel(movie.status));  
                    }  
                    if (totalSeasons > 0) {  
                        parts.push(Lampa.Lang.translate('title_seasons') + ': ' +  
                            (currentSeason > 0 && currentSeason < totalSeasons ? currentSeason + '/' + totalSeasons : totalSeasons));  
                    }  
                    if (totalEpisodes > 0) {  
                        parts.push(Lampa.Lang.translate('title_episodes') + ': ' +  
                            (airedTotal > 0 && airedTotal < totalEpisodes ? airedTotal + '/' + totalEpisodes : totalEpisodes));  
                    }  
                    if (parts.length) rowStatus.append($('<span class="fcm-badge"></span>').text(parts.join(' \u2022 ')));  
                } else if (movie.status && movie.status.toLowerCase() !== 'released') {  
                    var mparts = [tvStatusLabel(movie.status)];  
                    if (movie.release_date) mparts.push(Lampa.Utils.parseTime(movie.release_date).short);  
                    rowStatus.append($('<span class="fcm-badge"></span>').text(mparts.join(' \u2022 ')));  
                }  
  
                // --- info row: год • хронометраж • страны • возраст • качество ---  
                var relise = (movie.release_date || movie.first_air_date || '') + '';  
                var infoParts = [];  
                if (relise) infoParts.push(relise.slice(0, 4));  
                if (movie.runtime > 0) infoParts.push(formatRuntime(movie.runtime));  
                var countries = (movie.production_countries || []).slice(0, 2).map(function (c) {  
                    return Lampa.Lang.translate('country_' + (c.iso_3166_1 || '').toLowerCase()) || c.name;  
                }).filter(Boolean);  
                if (countries.length) infoParts.push(countries.join(', '));  
                if (!isTv && movie.status && movie.status.toLowerCase() === 'released') infoParts.push(tvStatusLabel(movie.status));  
  
                var currentQuality = null;  
                var currentPg = null;  
                var row4 = $('<div class="fcm-row fcm-row--info"></div>');  
                var badge4 = $('<span class="fcm-badge"></span>');  
                row4.append(badge4);  
  
                function rebuildRow4() {  
                    var parts = infoParts.slice();  
                    if (currentPg) parts.push(currentPg);  
                    if (currentQuality) parts.push(currentQuality);  
                    badge4.text(parts.join(' \u2022 '));  
                    row4.toggle(parts.length > 0);  
                }  
                rebuildRow4();  
  
                // --- ratings + genres: два отдельных бейджа ---  
                var tmdbRating = parseFloat((movie.vote_average || 0) + '');  
                var genreLabels = getGenreLabels(movie, 2);  
                var currentKP = null, currentImdb = null;  
                var row5 = $('<div class="fcm-row fcm-row--rate"></div>');  
                var badgeRate = $('<span class="fcm-badge"></span>');  
                var badgeGenre = $('<span class="fcm-badge"></span>');  
                row5.append(badgeRate, badgeGenre);  
  
                function rebuildRow5() {  
                    var rateParts = [];  
                    if (tmdbRating >= 1) rateParts.push(tmdbRating.toFixed(1) + ' TMDB');  
                    if (currentKP >= 1) rateParts.push(currentKP.toFixed(1) + ' KP');  
                    if (currentImdb >= 1) rateParts.push(currentImdb.toFixed(1) + ' IMDB');  
                    badgeRate.text(rateParts.join(' \u2022 '));  
                    badgeRate.toggle(rateParts.length > 0);  
                    badgeGenre.text(genreLabels.join(', '));  
                    badgeGenre.toggle(genreLabels.length > 0);  
                    row5.toggle(rateParts.length > 0 || genreLabels.length > 0);  
                }  
                rebuildRow5();  
  
                // --- production / reactions row ---  
                var row6 = $('<div class="fcm-row fcm-row--prod"></div>');  
                var prodParts = (movie.production_companies || []).slice(0, 2).map(function (c) { return c.name; }).filter(Boolean);  
                var budgetText = formatBudget(movie.budget);  
                if (budgetText) prodParts.push('\u0411\u044E\u0434\u0436\u0435\u0442 ' + budgetText);  
                if (prodParts.length) row6.append($('<span class="fcm-badge"></span>').text(prodParts.join(' \u2022 ')));  
                var reactEl = buildReactionsEl(e.data && e.data.reactions);  
                if (reactEl) row6.append(reactEl);  
  
                // --- mount ---  
                right.find('.fcm-row').remove();  
                right.append(rowTitle, rowTagline, rowStatus, rowNextEpisode, row4, row5, row6, render.find('.full-start-new__buttons'));  
  
                // --- lift content over poster ---  
                requestAnimationFrame(function () {  
                    if (currentToken !== token) return;  
                    var posterHeight = render.find('.full-start-new__poster').outerHeight() || 0;  
                    var lift = Math.min((right.outerHeight() || 0) + 12, Math.max(posterHeight * 0.6, 0));  
                    right.css('margin-top', -lift + 'px');  
                    applyThemeStyle(posterHeight > 0 ? Math.min(78, Math.ceil((lift / posterHeight) * 100) + 12) : 32);  
                });  
  
                // --- async data polling ---  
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
  
                // --- title / logo / poster ---  
                var revealPoster = function () {  
                    if (posterImg) posterImg.classList.remove('fcm-loading');  
                };  
  
                if (movie.id) {  
                    var rawText = render.find('.full-start-new__title').text().trim();  
                    var split = formatTitle(rawText);  
                    if (split) {  
                        titleSpan.append(document.createTextNode(split[0]), $('<br>'), document.createTextNode(split[1]));  
                    } else {  
                        titleSpan.text(rawText);  
                    }  
  
                    // Подменяем src только ПОСЛЕ того, как Lampa выставила свой,  
                    // и показываем картинку только после её загрузки.  
                    var applyPoster = function (url, attempt) {  
                        if (currentToken !== token || attempt > 20) {  
                            if (attempt > 20) revealPoster();  
                            return;  
                        }  
                        if (posterImg && posterImg.src) {  
                            posterImg.onload = revealPoster;  
                            posterImg.onerror = revealPoster;  
                            posterImg.src = url;  
                            // страховка, если onload не сработает  
                            setTimeout(revealPoster, 3000);  
                        } else {  
                            setTimeout(function () { applyPoster(url, attempt + 1); }, 200);  
                        }  
                    };  
  
                    var applyImages = function (cached) {  
                        if (cached.logo) titleSpan.html('<img class="fcm-logo" src="' + cached.logo + '" alt="">');  
                        if (cached.poster) applyPoster(cached.poster, 0);  
                        else revealPoster(); // своей картинки нет — показываем стандартный фон  
                    };  
  
                    var cacheKey = (isTv ? 'tv' : 'movie') + '_' + movie.id;  
  
                    if (imgCache[cacheKey] !== undefined) {  
                        applyImages(imgCache[cacheKey]);  
                    } else {  
                        var imagesUrl = Lampa.TMDB.api(cacheKey.replace('_', '/') +  
                            '/images?api_key=' + Lampa.TMDB.key() + '&language=ru&include_image_language=ru,null');  
  
                        network.silent(imagesUrl, function (data) {  
                            if (currentToken !== token) return;  
                            if (Object.keys(imgCache).length > 200) imgCache = {};  
                            imgCache[cacheKey] = {  
                                logo: pickLogo(data.logos),  
                                // нет textless-постера -> фон в оригинальном качестве  
                                poster: pickPoster(data.posters) ||  
                                    (movie.backdrop_path ? Lampa.TMDB.image('t/p/original' + movie.backdrop_path) : null)  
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
  
    if (window.appready) init();  
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') init(); });  
})();

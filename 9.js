(function(){  
    if(window.plugin_ui_ready) return;  
    window.plugin_ui_ready = true;  
    function startMenuPlugin(){  
        if(!Lampa.Platform.screen('tv')) return;  
        var css = [  
            '.wrap__left{position:fixed!important;margin-left:0!important;padding-top:0!important;height:auto!important;top:var(--fm-top,0)!important;left:var(--fm-left,1em)!important;max-height:var(--fm-maxh,100vh)!important;border-radius:1em!important;background:#262829!important;border:2px solid rgba(255,255,255,.25)!important;transform:translate3d(-17em,0,0)!important;overflow:hidden!important;contain:layout style!important;will-change:transform!important}',  
            'body.black--style .wrap__left{background:#000!important}',  
            'body.glass--style .wrap__left{background:rgba(0,0,0,.3)!important;-webkit-backdrop-filter:blur(.8em)!important;backdrop-filter:blur(.8em)!important}',  
            'body.glass--style-opacity--medium .wrap__left{background:rgba(20,20,20,.6)!important;-webkit-backdrop-filter:blur(.5em)!important;backdrop-filter:blur(.5em)!important}',  
            'body.glass--style-opacity--blacked .wrap__left{background:rgba(20,20,20,.9)!important;-webkit-backdrop-filter:blur(.3em)!important;backdrop-filter:blur(.3em)!important}',  
            'body.no--animation.glass--style .wrap__left,body.no--animation.glass--style-opacity--medium .wrap__left,body.no--animation.glass--style-opacity--blacked .wrap__left{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',  
            '.wrap__left>.scroll{height:auto!important;max-height:var(--fm-maxh,100vh)!important;overflow:hidden!important}',  
            '.wrap__left .scroll--mask{-webkit-mask-image:none!important;mask-image:none!important}',  
            '.wrap__left .scroll--mask .scroll__content{padding:0!important}',  
            '.wrap__left .menu__list{padding-left:0!important}',  
            'body.menu--open:not(.light--version) .wrap__left{transform:translate3d(0,0,0)!important}',  
            'body.menu--open:not(.light--version) .wrap__content{transform:translate3d(0,0,0)!important}',  
            'body.menu--always:not(.light--version) .wrap__left{width:5em!important;transform:translate3d(0,0,0)!important}',  
            'body.menu--always.menu--open:not(.light--version) .wrap__left{width:15em!important}',  
            '.wrap__left--hidden{visibility:visible!important}',  
            '.settings__content,.selectbox__content{top:.5em!important;bottom:.5em!important;height:auto!important;max-height:calc(100vh - 1em)!important;border-radius:1em!important;border:2px solid rgba(255,255,255,.25)!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;will-change:transform!important}',  
            'body.black--style .settings__content,body.black--style .selectbox__content{background:#000!important}',  
            'body.glass--style .settings__content,body.glass--style .selectbox__content{background:rgba(0,0,0,.3)!important;-webkit-backdrop-filter:blur(.8em)!important;backdrop-filter:blur(.8em)!important}',  
            'body.glass--style-opacity--medium .settings__content,body.glass--style-opacity--medium .selectbox__content{background:rgba(20,20,20,.6)!important;-webkit-backdrop-filter:blur(.5em)!important;backdrop-filter:blur(.5em)!important}',  
            'body.glass--style-opacity--blacked .settings__content,body.glass--style-opacity--blacked .selectbox__content{background:rgba(20,20,20,.9)!important;-webkit-backdrop-filter:blur(.3em)!important;backdrop-filter:blur(.3em)!important}',  
            'body.no--animation.glass--style .settings__content,body.no--animation.glass--style .selectbox__content,body.no--animation.glass--style-opacity--medium .settings__content,body.no--animation.glass--style-opacity--medium .selectbox__content,body.no--animation.glass--style-opacity--blacked .settings__content,body.no--animation.glass--style-opacity--blacked .selectbox__content{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',  
            'body.settings--open .settings__content,body.selectbox--open .selectbox__content{transform:translate3d(calc(-100% - .5em),0,0)!important}',  
            '.settings__head,.selectbox__head{flex-shrink:0!important}',  
            '.settings__body,.selectbox__body{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important}',  
            '.settings__content .scroll,.selectbox__content .scroll{flex:1 1 auto!important;min-height:0!important;height:auto!important}',  
            '.settings__content .scroll--mask .scroll__content,.selectbox__content .scroll--mask .scroll__content{padding-bottom:.5em!important}',  
            '.modal__content{border:2px solid rgba(255,255,255,.25)!important;border-radius:1em!important}',  
            'body.black--style .modal__content{background:#000!important}'  
        ].join('');  
        var updateTimer;  
        var bodyObserver;  
        var cachedFontSize = 16;  
        var watchedClasses = ['menu--open','menu--always','settings--open','selectbox--open','light--version'];  
        function readFontSize(){  
            cachedFontSize = parseFloat(getComputedStyle(document.body).fontSize) || 16;  
        }  
        function update(){  
            var head = document.querySelector('.head');  
            var headHeight = head ? head.getBoundingClientRect().height : 0;  
            var maxHeight = window.screen_height - headHeight - cachedFontSize * 0.5;  
            var root = document.documentElement.style;  
            root.setProperty('--fm-top', headHeight + 'px');  
            root.setProperty('--fm-left', cachedFontSize + 'px');  
            root.setProperty('--fm-maxh', maxHeight + 'px');  
        }  
        function scheduleUpdate(delay){  
            clearTimeout(updateTimer);  
            updateTimer = setTimeout(update, delay || 50);  
        }  
        function relevantClassChanged(oldValue, newValue){  
            var oldClasses = oldValue ? oldValue.split(' ') : [];  
            var newClasses = newValue ? newValue.split(' ') : [];  
            for(var i = 0; i < watchedClasses.length; i++){  
                var name = watchedClasses[i];  
                if((oldClasses.indexOf(name) !== -1) !== (newClasses.indexOf(name) !== -1)) return true;  
            }  
            return false;  
        }  
        function add(){  
            document.head.insertAdjacentHTML('beforeend', '<style id="floating-menus-plugin">' + css + '</style>');  
            readFontSize();  
            bodyObserver = new MutationObserver(function(mutations){  
                for(var i = 0; i < mutations.length; i++){  
                    var mutation = mutations[i];  
                    if(mutation.attributeName === 'class' && relevantClassChanged(mutation.oldValue, document.body.className)){  
                        scheduleUpdate(50);  
                        return;  
                    }  
                }  
            });  
            bodyObserver.observe(document.body, {attributes:true, attributeFilter:['class'], attributeOldValue:true});  
            Lampa.Listener.follow('menu', function(e){  
                if(e.type === 'toggle') scheduleUpdate(50);  
            });  
            Lampa.Listener.follow('resize_end', function(){  
                scheduleUpdate(50);  
            });  
            Lampa.Storage.listener.follow('change', function(e){  
                if(e.name === 'interface_size'){  
                    readFontSize();  
                    scheduleUpdate(50);  
                }  
            });  
            Lampa.Listener.follow('app', function(e){  
                if(e.type === 'destroy'){  
                    if(bodyObserver) bodyObserver.disconnect();  
                    clearTimeout(updateTimer);  
                }  
            });  
            update();  
        }  
        if(window.appready) add();  
        else Lampa.Listener.follow('app', function(e){  
            if(e.type === 'ready') add();  
        });  
    }  
    function startCardPlugin(){  
        var BATCH_DELAY = 30;  
        var WAIT_TICK = 250;  
        var WAIT_TIMEOUT = 10000;  
        var CACHE_LIMIT = 200;  
        var CACHE_LIFE = 1440;  
        document.head.insertAdjacentHTML('beforeend', '<style>' +  
            '.card[data-list-card]{height:auto!important}' +  
            '.card[data-list-card] .card__view{margin-bottom:0!important}' +  
            '.card[data-list-card] .card__title{display:none!important}' +  
            '.card[data-list-card] .card__age{display:none!important}' +  
            '.card[data-list-card] .card__promo{display:none!important}' +  
            '.card[data-list-card] .card-watched{display:none!important}' +  
            '.card[data-list-card] .card__marker{display:none!important}' +  
            '.card__view{background:transparent;border-radius:1em}' +  
            '.card__icons{top:0.5em!important;left:auto!important;right:0.5em!important;justify-content:flex-end!important}' +  
            '.card__icons-inner{background:none!important;border-radius:0!important;flex-direction:column!important}' +  
            '.card__icons-inner>.card__icon{margin-bottom:0.2em}' +  
            '.card__icon{filter:drop-shadow(0 1px 4px rgba(0,0,0,1)) drop-shadow(0 0 8px rgba(0,0,0,0.9))!important}' +  
            '.card__overlay{position:absolute;left:0;right:0;bottom:0;padding:0.3em 0.3em 0.15em 0.3em;background:rgb(40,40,40);border-radius:0.5em 0.5em 1em 1em;box-shadow:0 0.15em 0.3em rgba(0,0,0,0.4),inset 0 1px 0 rgba(255,255,255,0.08);z-index:1;pointer-events:none;display:flex;flex-direction:column}' +  
            '.card__overlay-title{font-size:1.3em;font-weight:600;line-height:1.2;color:#fff;overflow:hidden;margin-bottom:0.1em;display:-webkit-box;-webkit-line-clamp:2;line-clamp:2;-webkit-box-orient:vertical;word-break:normal;overflow-wrap:break-word;padding-bottom:0.08em}' +  
            '.card--wide .card__overlay-title{font-size:1.2em;-webkit-line-clamp:1;line-clamp:1}' +  
            '.card__status-row{display:flex;align-items:baseline;margin-bottom:0.1em;line-height:1;overflow:hidden;white-space:nowrap;min-width:0}' +  
            '.card__status-row:empty{display:none}' +  
            '.card__status-row .card__status{position:static!important;left:auto!important;top:auto!important;bottom:auto!important;background:none!important;padding:0!important;border-radius:0!important;font-size:0.9em!important;display:flex!important;align-items:baseline!important;pointer-events:none;white-space:nowrap}' +  
            '.card__status-row .card__status .tvs-icon{font-size:1.1em;margin-right:0.2em;flex-shrink:0}' +  
            '.card__status-row .card__status .tvs-text{font-size:0.9em;font-weight:500;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex-shrink:1;min-width:0}' +  
            '.card__badge{display:flex;flex-wrap:nowrap;align-items:center;line-height:1;width:100%;overflow:hidden;margin-top:auto}' +  
            '.card__badge-year{font-size:0.9em;line-height:1;color:#aaa;flex-shrink:0}' +  
            '.card__badge-genre,.card__badge .card__type{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:0.4em;color:#aaa;line-height:1;font-size:0.9em}' +  
            '.card__badge-year+.card__badge-genre::before,.card__badge-year+.card__type::before{content:none}' +  
            '.card__badge .card__type{position:static!important;top:auto!important;left:auto!important;background:none!important;padding:0!important;border-radius:0!important;font-size:0.9em!important;line-height:1!important;color:#aaa!important}' +  
            '.card__badge-right{display:flex;align-items:center;flex-shrink:0;margin-left:auto}' +  
            '.card__badge-right>*+*{margin-left:0.4em}' +  
            '.card__badge-right .card__quality{position:static!important;left:auto!important;bottom:auto!important;padding:0!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;border-radius:0!important}' +  
            '.card__badge-right .card__quality>div{display:inline}' +  
            '.card__badge-right .card__vote{position:static!important;right:auto!important;bottom:auto!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;padding:0!important;border-radius:0!important}' +  
            '.card__status,.card__type,.card__quality,.card__vote{visibility:hidden!important}' +  
            '.card__status-row .card__status,.card__badge .card__type,.card__badge-right .card__quality,.card__badge-right .card__vote{visibility:visible!important}' +  
            '.card__type--movie{background:#1565C0!important;color:#fff!important}' +  
            '.card__status{position:absolute;left:-0.8em;top:3.5em;padding:0.4em 0.4em;background:rgba(0,0,0,0.8);border-radius:0.3em;font-size:0.8em;display:flex;align-items:baseline;line-height:1;z-index:1;pointer-events:none;white-space:nowrap}' +  
            '.card__status .tvs-icon{font-size:1.2em;margin-right:0.3em;transform:translateY(0.05em)}' +  
            '.card__status .tvs-text{font-size:1em;font-weight:600;color:#ffffff;letter-spacing:0.03em;line-height:1}' +  
        '</style>');  
        var pendingCards = [];  
        var pendingTimer = null;  
        var waitingCards = [];  
        var waitingTimer = null;  
        var intersectionObserver = null;  
        var mutationObserver = null;  
        var destroyed = false;  
        var statusCache = {};  
        var network = new Lampa.Reguest();  
        var allGenres = {  
            28:'Боевик',12:'Приключения',35:'Комедия',80:'Криминал',  
            18:'Драма',10751:'Семейный',14:'Фэнтези',36:'История',  
            27:'Ужасы',10402:'Музыка',9648:'Детектив',10749:'Мелодрама',  
            878:'Фантастика',10770:'Телефильм',53:'Триллер',10752:'Военный',  
            37:'Вестерн',10759:'Экшен',10762:'Детский',  
            10765:'НФ и Фэнтези',10768:'Война и Политика'  
        };  
        function fillClampedTitle(el, text){  
            el.textContent = text;  
            var lineHeight = parseFloat(getComputedStyle(el).lineHeight) || el.scrollHeight;  
            var maxHeight = lineHeight * 2 + 2;  
            if(el.scrollHeight <= maxHeight) return;  
            var lo = 1, hi = text.length, best = 1;  
            while(lo <= hi){  
                var mid = (lo + hi) >> 1;  
                el.textContent = text.slice(0, mid).replace(/\s+$/, '') + '...';  
                if(el.scrollHeight <= maxHeight){ best = mid; lo = mid + 1; }  
                else hi = mid - 1;  
            }  
            el.textContent = text.slice(0, best).replace(/\s+$/, '') + '...';  
        }  
        function relocateExisting(card){  
            var statusRow = card.querySelector('.card__status-row');  
            var badge = card.querySelector('.card__badge');  
            var badgeRight = card.querySelector('.card__badge-right');  
            if(!statusRow || !badge || !badgeRight) return;  
            var status = card.querySelector('.card__status');  
            var type = card.querySelector('.card__type');  
            var quality = card.querySelector('.card__quality');  
            var vote = card.querySelector('.card__vote');  
            if(status && status.parentNode !== statusRow) statusRow.appendChild(status);  
            if(type && type.parentNode !== badge) badge.insertBefore(type, badgeRight);  
            if(quality && (quality.parentNode !== badgeRight || quality.nextSibling !== vote)){  
                badgeRight.insertBefore(quality, vote && vote.parentNode === badgeRight ? vote : null);  
            }  
            if(vote && vote.parentNode !== badgeRight) badgeRight.appendChild(vote);  
        }  
        function getTitle(card){  
            var data = card.card_data || {};  
            var titleEl = card.querySelector('.card__title');  
            return data.title || data.name || (titleEl ? titleEl.textContent : '') || '';  
        }  
        function getYear(card){  
            var data = card.card_data || {};  
            var year = ((data.release_date || data.first_air_date || data.release_year || '') + '').slice(0, 4);  
            if(!year){  
                var ageEl = card.querySelector('.card__age');  
                if(ageEl) year = (ageEl.textContent.match(/\d{4}/) || [''])[0];  
            }  
            return year;  
        }  
        function processOverlay(card){  
            var view = card.querySelector('.card__view');  
            if(!view || view.querySelector('.card__overlay')) return;  
            var icons = card.querySelector('.card__icons');  
            if(icons){  
                icons.style.cssText = 'top:0.5em;left:auto;right:0.5em;justify-content:flex-end;';  
                var iconsInner = icons.querySelector('.card__icons-inner');  
                if(iconsInner) iconsInner.style.cssText = 'background:none;border-radius:0;flex-direction:column;';  
            }  
            var overlay = document.createElement('div');  
            overlay.className = 'card__overlay';  
            var overlayTitle = document.createElement('div');  
            overlayTitle.className = 'card__overlay-title';  
            overlay.appendChild(overlayTitle);  
            var statusRow = document.createElement('div');  
            statusRow.className = 'card__status-row';  
            overlay.appendChild(statusRow);  
            var badge = document.createElement('div');  
            badge.className = 'card__badge';  
            var year = getYear(card);  
            if(year){  
                var yearEl = document.createElement('span');  
                yearEl.className = 'card__badge-year';  
                yearEl.textContent = year;  
                badge.appendChild(yearEl);  
            }  
            var badgeRight = document.createElement('div');  
            badgeRight.className = 'card__badge-right';  
            badge.appendChild(badgeRight);  
            overlay.appendChild(badge);  
            view.appendChild(overlay);  
            var title = getTitle(card);  
            if(title) fillClampedTitle(overlayTitle, title);  
            else overlayTitle.style.display = 'none';  
            relocateExisting(card);  
        }  
        function getLabel(d){  
            if(!d || d.profile_path !== undefined || d.known_for_department) return '';  
            var isTv = !!d.name;  
            var ids = Array.isArray(d.genres) ? d.genres.map(function(g){ return (g && typeof g === 'object') ? g.id : g; }) : (d.genre_ids || []);  
            var isAnimation = ids.indexOf(16) !== -1;  
            if(isAnimation && d.original_language === 'ja') return 'Аниме';  
            if(ids.indexOf(10763) !== -1) return 'Новости';  
            if(ids.indexOf(10767) !== -1) return 'Ток-шоу';  
            if(ids.indexOf(10764) !== -1) return 'Реалити-шоу';  
            if(ids.indexOf(99) !== -1) return 'Документальный';  
            if(ids.indexOf(10766) !== -1) return 'Мыльная опера';  
            if(isAnimation) return isTv ? 'Мультсериал' : 'Мультфильм';  
            return allGenres[ids[0]] || (isTv ? 'Сериал' : 'Фильм');  
        }  
        function processLabel(card){  
            if(!card.card_data) return;  
            [].forEach.call(card.querySelectorAll('.card__type'), function(el){ if(el.textContent === 'TV') el.remove(); });  
            if(card.querySelector('.card__type')) return;  
            var view = card.querySelector('.card__view');  
            if(!view) return;  
            var label = getLabel(card.card_data);  
            if(label){  
                var el = document.createElement('div');  
                el.className = 'card__type ' + (card.card_data.name ? 'card__type--tv' : 'card__type--movie');  
                el.textContent = label;  
                view.appendChild(el);  
            }  
        }  
        function daysUntil(dateStr){  
            if(!dateStr) return -1;  
            var today = new Date();  
            today.setHours(0, 0, 0, 0);  
            var time = Lampa.Utils.parseToDate(dateStr).getTime();  
            if(isNaN(time)) return -1;  
            return Math.round((time - today.getTime()) / 86400000);  
        }  
        function formatDateLabel(dateStr){  
            if(!dateStr) return null;  
            var parts = dateStr.split('-');  
            if(parts.length === 1 && parts[0].length === 4) return parts[0];  
            if(parts.length === 2) return parts[1] + '.' + parts[0].slice(2);  
            var days = daysUntil(dateStr);  
            if(days <= 0) return null;  
            if(days <= 30) return 'Премьера ' + days + 'дн.';  
            return parts[2] + '.' + parts[1] + '.' + parts[0].slice(2);  
        }  
        function formatPremiereLabel(dateStr){  
            if(!dateStr) return 'Премьера';  
            var parts = dateStr.split('-');  
            if(parts.length === 1 && parts[0].length === 4) return 'Премьера ' + parts[0];  
            if(parts.length === 2) return 'Премьера ' + parts[1] + '.' + parts[0].slice(2);  
            var days = daysUntil(dateStr);  
            if(days > 0 && days <= 30) return 'Премьера ' + days + 'дн.';  
            return 'Премьера ' + parts[2] + '.' + parts[1] + '.' + parts[0].slice(2);  
        }  
        function formatYearLabel(dateStr){  
            if(!dateStr) return null;  
            return dateStr.split('-')[0];  
        }  
        function buildEpisodeText(info){  
            var last = info.last_episode_to_air;  
            var next = info.next_episode_to_air;  
            var seasons = info.seasons || [];  
            if(!last) return null;  
            var currentSeason = last.season_number;  
            var airedTotal = 0;  
            for(var i = 0; i < seasons.length; i++){  
                var season = seasons[i];  
                if(season.season_number > 0 && season.season_number < currentSeason){  
                    airedTotal += season.episode_count;  
                }  
            }  
            airedTotal += last.episode_number;  
            var seasonPart = 'S' + currentSeason;  
            var episodePart = 'E' + airedTotal;  
            if(next){  
                var totalEpisodes = info.number_of_episodes;  
                if(next.season_number > currentSeason){  
                    seasonPart += '/S' + next.season_number;  
                    if(totalEpisodes && totalEpisodes > airedTotal) episodePart += '/E' + totalEpisodes;  
                } else if(next.season_number === currentSeason && totalEpisodes && totalEpisodes > airedTotal){  
                    episodePart += '/E' + totalEpisodes;  
                }  
            }  
            return seasonPart + ':' + episodePart;  
        }  
        function getTVLabelInfo(info){  
            var last = info.last_episode_to_air;  
            var next = info.next_episode_to_air;  
            var status = info.status;  
            var episodeText = buildEpisodeText(info);  
            if(!last){  
                if(status === 'Returning Series'){  
                    var dateLabel = formatDateLabel(info.first_air_date);  
                    return { text: dateLabel || 'Онгоинг', icon: '▶', color: '#00E676' };  
                }  
                if(status === 'In Production'){  
                    return { text: formatPremiereLabel(info.first_air_date), icon: '✦', color: '#E040FB' };  
                }  
                if(status === 'Planned'){  
                    var year = formatYearLabel(info.first_air_date);  
                    return { text: 'Запланировано' + (year ? ' ' + year : ''), icon: '❱', color: '#E040FB' };  
                }  
                if(status === 'Ended') return { text: 'Завершён', icon: '✔', color: '#FFD740' };  
                if(status === 'Canceled') return { text: 'Отменён', icon: '✘', color: '#FF5252' };  
                if(status === 'Pilot') return { text: 'Пилот', icon: '✔', color: '#FFD740' };  
                return null;  
            }  
            if(status === 'Returning Series'){  
                var nextDays = (next && next.air_date) ? daysUntil(next.air_date) : 999;  
                if(nextDays >= 0 && nextDays <= 8){  
                    return { text: episodeText, icon: '▶', color: '#00E676' };  
                }  
                return { text: episodeText, icon: '⏯︎', color: '#40C4FF' };  
            }  
            if(status === 'Ended') return { text: episodeText, icon: '✔', color: '#FFD740' };  
            if(status === 'Canceled') return { text: episodeText, icon: '✘', color: '#FF5252' };  
            if(status === 'Pilot') return { text: 'Пилот', icon: '✔', color: '#FFD740' };  
            if(status === 'In Production'){  
                return { text: formatPremiereLabel(info.first_air_date), icon: '✦', color: '#E040FB' };  
            }  
            if(status === 'Planned'){  
                var year2 = formatYearLabel(info.first_air_date);  
                return { text: 'Запланировано' + (year2 ? ' ' + year2 : ''), icon: '❱', color: '#E040FB' };  
            }  
            return { text: episodeText, icon: '⏯︎', color: '#40C4FF' };  
        }  
        function getMovieLabelInfo(info){  
            var status = info.status;  
            var releaseDate = info.release_date;  
            if(status === 'Rumored'){  
                var year = formatYearLabel(releaseDate);  
                return { text: 'По слухам' + (year ? ' ' + year : ''), icon: '❱', color: '#E040FB' };  
            }  
            if(status === 'Planned'){  
                var year2 = formatYearLabel(releaseDate);  
                return { text: 'Запланировано' + (year2 ? ' ' + year2 : ''), icon: '❱', color: '#E040FB' };  
            }  
            if(status === 'In Production' || status === 'Post Production'){  
                return { text: formatPremiereLabel(releaseDate), icon: '✦', color: '#E040FB' };  
            }  
            if(status === 'Released') return null;  
            if(status === 'Canceled') return { text: 'Отменён', icon: '✘', color: '#FF5252' };  
            return null;  
        }  
        function renderStatusLabel(cardElem, labelInfo){  
            var viewElem = cardElem.querySelector('.card__view');  
            if(!viewElem) return;  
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
            viewElem.appendChild(label);  
        }  
        function applyLabel(cardElem, info, isTV){  
            if(destroyed || cardElem._tvsDone) return;  
            cardElem._tvsDone = true;  
            var labelInfo = isTV ? getTVLabelInfo(info) : getMovieLabelInfo(info);  
            var cacheKey = (isTV ? 'tv' : 'movie') + '_' + info.id;  
            if(Object.keys(statusCache).length > CACHE_LIMIT) statusCache = {};  
            statusCache[cacheKey] = labelInfo || null;  
            if(!labelInfo || !labelInfo.text) return;  
            renderStatusLabel(cardElem, labelInfo);  
        }  
        function isPersonCard(data){  
            return !!(data.known_for_department !== undefined || (data.profile_path && !data.poster_path && !data.backdrop_path));  
        }  
        function loadCardStatus(cardElem, data){  
            if(destroyed || cardElem._tvsDone) return;  
            if(isPersonCard(data)){ cardElem._tvsDone = true; return; }  
            var isTV = !!(data.original_name || data.first_air_date);  
            var cacheKey = (isTV ? 'tv' : 'movie') + '_' + data.id;  
            if(Object.prototype.hasOwnProperty.call(statusCache, cacheKey)){  
                cardElem._tvsDone = true;  
                var cached = statusCache[cacheKey];  
                if(cached && cached.text) renderStatusLabel(cardElem, cached);  
                return;  
            }  
            if(isTV){  
                network.silent(  
                    Lampa.TMDB.api('tv/' + data.id + '?api_key=' + Lampa.TMDB.key()),  
                    function(resp){ if(resp && resp.id) applyLabel(cardElem, resp, true); },  
                    function(){}, false, { cache: { life: CACHE_LIFE } }  
                );  
            } else if(data.release_date || data.original_title){  
                network.silent(  
                    Lampa.TMDB.api('movie/' + data.id + '?api_key=' + Lampa.TMDB.key()),  
                    function(resp){ if(resp && resp.id) applyLabel(cardElem, resp, false); },  
                    function(){}, false, { cache: { life: CACHE_LIFE } }  
                );  
            }  
        }  
        function onCardDataReady(cardElem){  
            processLabel(cardElem);  
            loadCardStatus(cardElem, cardElem.card_data);  
        }  
        function queueWaitingCard(cardElem){  
            if(cardElem._tvsWait) return;  
            cardElem._tvsWait = true;  
            cardElem._tvsWaitSince = Date.now();  
            waitingCards.push(cardElem);  
            if(!waitingTimer){  
                waitingTimer = setInterval(function(){  
                    var now = Date.now();  
                    for(var i = waitingCards.length - 1; i >= 0; i--){  
                        var card = waitingCards[i];  
                        if(destroyed || card._tvsDone || now - card._tvsWaitSince > WAIT_TIMEOUT){  
                            card._tvsWait = false;  
                            if(intersectionObserver) intersectionObserver.unobserve(card);  
                            waitingCards.splice(i, 1);  
                            continue;  
                        }  
                        if(card.card_data){  
                            card._tvsWait = false;  
                            if(intersectionObserver) intersectionObserver.unobserve(card);  
                            waitingCards.splice(i, 1);  
                            onCardDataReady(card);  
                        }  
                    }  
                    if(!waitingCards.length){  
                        clearInterval(waitingTimer);  
                        waitingTimer = null;  
                    }  
                }, WAIT_TICK);  
            }  
        }  
        function observeCardStatus(cardElem){  
            if(cardElem._tvsAttached) return;  
            cardElem._tvsAttached = true;  
            if(intersectionObserver){  
                intersectionObserver.observe(cardElem);  
            } else if(cardElem.card_data){  
                onCardDataReady(cardElem);  
            } else {  
                queueWaitingCard(cardElem);  
            }  
        }  
        function resetCard(card){  
            var overlay = card.querySelector('.card__overlay');  
            if(overlay) overlay.remove();  
            [].forEach.call(card.querySelectorAll('.card__status'), function(el){ el.remove(); });  
            [].forEach.call(card.querySelectorAll('.card__type'), function(el){ el.remove(); });  
            card._tvsDone = false;  
            card._tvsAttached = false;  
            card._tvsWait = false;  
            delete card.dataset.listCard;  
        }  
        function handleCard(card){  
            if(destroyed) return;  
            var dataId = card.card_data && card.card_data.id;  
            if(card._csDataId !== undefined && dataId && card._csDataId !== dataId) resetCard(card);  
            if(dataId) card._csDataId = dataId;  
            processLabel(card);  
            observeCardStatus(card);  
            if(card.dataset.listCard) return;  
            card.dataset.listCard = '1';  
            pendingCards.push(card);  
            if(!pendingTimer){  
                pendingTimer = setTimeout(function(){  
                    pendingTimer = null;  
                    var batch = pendingCards;  
                    pendingCards = [];  
                    for(var i = 0; i < batch.length; i++) processOverlay(batch[i]);  
                }, BATCH_DELAY);  
            }  
        }  
        function findParentCard(node){  
            var el = node.parentNode;  
            while(el && el !== document.body){  
                if(el.classList && el.classList.contains('card')) return el;  
                el = el.parentNode;  
            }  
            return null;  
        }  
        function init(){  
            if(destroyed) return;  
            if(typeof IntersectionObserver !== 'undefined' && !intersectionObserver){  
                intersectionObserver = new IntersectionObserver(function(entries){  
                    for(var i = 0; i < entries.length; i++){  
                        var entry = entries[i];  
                        if(!entry.isIntersecting) continue;  
                        var cardElem = entry.target;  
                        if(cardElem._tvsDone){  
                            intersectionObserver.unobserve(cardElem);  
                            continue;  
                        }  
                        if(cardElem.card_data){  
                            intersectionObserver.unobserve(cardElem);  
                            onCardDataReady(cardElem);  
                        } else {  
                            queueWaitingCard(cardElem);  
                        }  
                    }  
                }, { threshold: 0.1 });  
            }  
            if(!mutationObserver){  
                mutationObserver = new MutationObserver(function(mutations){  
                    for(var i = 0; i < mutations.length; i++){  
                        var addedNodes = mutations[i].addedNodes;  
                        for(var j = 0; j < addedNodes.length; j++){  
                            var node = addedNodes[j];  
                            if(node.nodeType !== 1) continue;  
                            if(node.classList && node.classList.contains('card')){  
                                handleCard(node);  
                            } else {  
                                var parentCard = findParentCard(node);  
                                if(parentCard && parentCard.dataset.listCard) relocateExisting(parentCard);  
                            }  
                            if(node.querySelectorAll) [].forEach.call(node.querySelectorAll('.card'), handleCard);  
                        }  
                    }  
                });  
            }  
            mutationObserver.observe(document.body, { childList: true, subtree: true });  
            [].forEach.call(document.querySelectorAll('.card'), handleCard);  
        }  
        function destroy(){  
            destroyed = true;  
            clearTimeout(pendingTimer);  
            pendingTimer = null;  
            pendingCards = [];  
            clearInterval(waitingTimer);  
            waitingTimer = null;  
            waitingCards = [];  
            if(mutationObserver){  
                mutationObserver.disconnect();  
                mutationObserver = null;  
            }  
            if(intersectionObserver){  
                intersectionObserver.disconnect();  
                intersectionObserver = null;  
            }  
        }  
        Lampa.Listener.follow('app', function(e){  
            if(e.type === 'ready') init();  
            if(e.type === 'destroy') destroy();  
        });  
        if(window.appready) init();  
    }  
    startMenuPlugin();  
    startCardPlugin();  
})();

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
            '.modal__content{border:2px solid rgba(255,255,255,.25)!important}',  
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
        var CACHE_LIFE = 1440;  
        var pendingCards = [];  
        var pendingTimer = null;  
        var waitingCards = [];  
        var waitingTimer = null;  
        var mutationObserver = null;  
        var intersectionObserver = null;  
        var destroyed = false;  
        var statusCache = Lampa.Storage.cache('card_status', 200, {});  
        var allGenres = {  
            28:'боевик',12:'приключения',16:'мультфильм',35:'комедия',80:'криминал',99:'документальный',18:'драма',10751:'семейный',14:'фэнтези',36:'история',27:'ужасы',10402:'музыка',9648:'детектив',10749:'мелодрама',878:'фантастика',10770:'телефильм',53:'триллер',10752:'военный',37:'вестерн',  
            10759:'боевик',16:'мультфильм',35:'комедия',80:'криминал',99:'документальный',18:'драма',10751:'семейный',10762:'детский',9648:'детектив',10763:'новости',10764:'реалити',10765:'фантастика',10766:'мыльная опера',10767:'ток-шоу',10768:'политика',37:'вестерн'  
        };  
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
            '.card__overlay{position:absolute;left:0;right:0;bottom:0;padding:0.3em 0.3em 0.15em 0.3em;background:rgb(40,40,40);border-radius:0.5em 0.5em 1em 1em;box-shadow:0 0.15em 0.3em rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08);z-index:1;pointer-events:none;display:flex;flex-direction:column}' +  
            '.card__overlay-title{font-size:1.3em;font-weight:600;line-height:1.2;color:#fff;overflow:hidden;margin-bottom:0.1em;word-break:normal;overflow-wrap:break-word;padding-bottom:0.08em}' +  
            '.card--wide .card__overlay-title{font-size:1.2em}' +  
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
        '</style>');  
        function getTitle(data){  
            return data.title || data.name || data.original_title || data.original_name || '';  
        }  
        function getYear(data){  
            var dateStr = data.release_date || data.first_air_date || '';  
            return dateStr ? dateStr.slice(0, 4) : '';  
        }  
        function getGenre(data){  
            var ids = data.genre_ids || [];  
            if(data.genres && data.genres.length) return data.genres[0].name || '';  
            for(var i = 0; i < ids.length; i++){  
                if(allGenres[ids[i]]) return allGenres[ids[i]];  
            }  
            return '';  
        }  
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
            var view = card.querySelector('.card__view');  
            var overlay = view && view.querySelector('.card__overlay');  
            if(!overlay) return;  
            var statusRow = overlay.querySelector('.card__status-row');  
            var badge = overlay.querySelector('.card__badge');  
            var badgeRight = overlay.querySelector('.card__badge-right');  
            [].forEach.call(view.querySelectorAll('.card__status'), function(el){  
                if(statusRow && el.parentNode !== statusRow) statusRow.appendChild(el);  
            });  
            [].forEach.call(view.querySelectorAll('.card__type'), function(el){  
                if(badge && el.parentNode !== badge) badge.appendChild(el);  
            });  
            [].forEach.call(view.querySelectorAll('.card__quality'), function(el){  
                if(badgeRight && el.parentNode !== badgeRight) badgeRight.appendChild(el);  
            });  
            [].forEach.call(view.querySelectorAll('.card__vote'), function(el){  
                if(badgeRight && el.parentNode !== badgeRight) badgeRight.appendChild(el);  
            });  
        }  
        function processOverlay(card){  
            var view = card.querySelector('.card__view');  
            if(!view || view.querySelector('.card__overlay')) return;  
            var data = card.card_data || {};  
            var overlay = document.createElement('div');  
            overlay.className = 'card__overlay';  
            var overlayTitle = document.createElement('div');  
            overlayTitle.className = 'card__overlay-title';  
            fillClampedTitle(overlayTitle, getTitle(data));  
            var statusRow = document.createElement('div');  
            statusRow.className = 'card__status-row';  
            var badge = document.createElement('div');  
            badge.className = 'card__badge';  
            var year = getYear(data);  
            if(year){  
                var yearEl = document.createElement('span');  
                yearEl.className = 'card__badge-year';  
                yearEl.textContent = year;  
                badge.appendChild(yearEl);  
            }  
            var genre = getGenre(data);  
            if(genre){  
                var genreEl = document.createElement('span');  
                genreEl.className = 'card__badge-genre';  
                genreEl.textContent = genre;  
                badge.appendChild(genreEl);  
            }  
            var badgeRight = document.createElement('div');  
            badgeRight.className = 'card__badge-right';  
            badge.appendChild(badgeRight);  
            overlay.appendChild(overlayTitle);  
            overlay.appendChild(statusRow);  
            overlay.appendChild(badge);  
            view.appendChild(overlay);  
            relocateExisting(card);  
        }  
        function processLabel(card){  
            if(card.querySelector('.card__overlay')) relocateExisting(card);  
        }  
        function daysUntil(dateStr){  
            if(!dateStr) return null;  
            var target = new Date(dateStr);  
            if(isNaN(target.getTime())) return null;  
            var now = new Date();  
            var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());  
            var day = new Date(target.getFullYear(), target.getMonth(), target.getDate());  
            return Math.round((day - today) / 86400000);  
        }  
        function formatShortDate(dateStr){  
            var d = new Date(dateStr);  
            if(isNaN(d.getTime())) return '';  
            var dd = d.getDate();  
            var mm = d.getMonth() + 1;  
            var yy = String(d.getFullYear()).slice(-2);  
            return (dd < 10 ? '0' + dd : dd) + '.' + (mm < 10 ? '0' + mm : mm) + '.' + yy;  
        }  
        function formatAired(dateStr){  
            var days = daysUntil(dateStr);  
            if(days === null) return '';  
            if(days >= 0 && days <= 30) return days + 'дн.';  
            return formatShortDate(dateStr);  
        }  
        function airedCount(d, last){  
            if(!last) return 0;  
            var count = last.episode_number || 0;  
            var seasons = d.seasons || [];  
            for(var i = 0; i < seasons.length; i++){  
                var s = seasons[i];  
                if(s.season_number > 0 && s.season_number < last.season_number) count += s.episode_count || 0;  
            }  
            return count;  
        }  
        function getTVLabelInfo(d){  
            var last = d.last_episode_to_air;  
            var next = d.next_episode_to_air;  
            var status = d.status || '';  
            var total = d.number_of_episodes || 0;  
            var aired = airedCount(d, last);  
            if(status === 'Planned'){  
                var pdate = (next && next.air_date) || d.first_air_date || '';  
                var ptext = 'Запланировано';  
                if(pdate){  
                    var pdays = daysUntil(pdate);  
                    ptext += ' ' + (pdays !== null && pdays > 365 ? pdate.slice(0, 4) : formatShortDate(pdate));  
                }  
                return { icon: '❱', color: '#E040FB', text: ptext };  
            }  
            if(status === 'In Production'){  
                var idate = (next && next.air_date) || d.first_air_date || '';  
                if(!idate) return { icon: '✦', color: '#E040FB', text: 'В производстве' };  
                var idays = daysUntil(idate);  
                var itext = 'Премьера ' + formatShortDate(idate);  
                if(idays !== null && idays >= 0 && idays <= 30) itext += ' / ' + idays + 'дн.';  
                return { icon: '✦', color: '#E040FB', text: itext };  
            }  
            if(status === 'Ended'){  
                return { icon: '✔', color: '#FFD740', text: 'S' + (d.number_of_seasons || 0) + ':E' + total };  
            }  
            if(status === 'Canceled'){  
                return { icon: '✘', color: '#FF5252', text: 'S' + (d.number_of_seasons || 0) + ':E' + total };  
            }  
            if(status === 'Pilot'){  
                var pilotText = 'Пилот';  
                if(last) pilotText += ' S' + last.season_number + ':E' + last.episode_number;  
                return { icon: '✔', color: '#FFD740', text: pilotText };  
            }  
            if(next && next.air_date){  
                var ndays = daysUntil(next.air_date);  
                var newSeason = last && next.season_number > last.season_number;  
                var seasonLabel = newSeason ? 'S' + last.season_number + '/' + next.season_number : 'S' + (last ? last.season_number : next.season_number);  
                if(ndays !== null && ndays <= 8){  
                    return { icon: '▶', color: '#00E676', text: seasonLabel + ':E' + aired + '/' + total + ' | ' + Math.max(ndays, 0) + 'дн.' };  
                }  
                return { icon: '⏯︎', color: '#40C4FF', text: seasonLabel + ':E' + aired + ' | ' + formatAired(next.air_date) };  
            }  
            if(last){  
                var ldays = daysUntil(last.air_date);  
                if(ldays !== null && ldays >= -3){  
                    return { icon: '▶', color: '#00E676', text: 'S' + last.season_number + ':E' + aired + '/' + total };  
                }  
                return { icon: '⏯︎', color: '#40C4FF', text: 'S' + last.season_number + ':E' + aired };  
            }  
            return null;  
        }  
        function getMovieLabelInfo(d){  
            var status = d.status || '';  
            var dateStr = d.release_date;  
            var year = dateStr ? dateStr.slice(0, 4) : '';  
            if(status === 'Rumored'){  
                return { icon: '❱', color: '#E040FB', text: 'По слухам' + (year ? ' ' + year : '') };  
            }  
            if(status === 'Planned'){  
                return { icon: '❱', color: '#E040FB', text: 'Запланировано' + (year ? ' ' + year : '') };  
            }  
            if(status === 'In Production' || status === 'Post Production'){  
                if(!dateStr) return { icon: '✦', color: '#E040FB', text: 'В производстве' };  
                var days = daysUntil(dateStr);  
                var text = 'Премьера ' + formatShortDate(dateStr);  
                if(days !== null && days >= 0 && days <= 30) text += ' / ' + days + 'дн.';  
                return { icon: '✦', color: '#E040FB', text: text };  
            }  
            if(status === 'Canceled'){  
                return { icon: '✘', color: '#FF5252', text: 'Отменён' + (year ? ' ' + year : '') };  
            }  
            return null;  
        }  
        function renderStatusLabel(card, info){  
            var view = card.querySelector('.card__view');  
            if(!view) return;  
            var old = view.querySelector('.card__status');  
            if(old) old.remove();  
            var label = document.createElement('div');  
            label.className = 'card__status';  
            var iconEl = document.createElement('span');  
            iconEl.className = 'tvs-icon';  
            iconEl.textContent = info.icon;  
            iconEl.style.color = info.color;  
            var textEl = document.createElement('span');  
            textEl.className = 'tvs-text';  
            textEl.textContent = info.text;  
            label.appendChild(iconEl);  
            label.appendChild(textEl);  
            var statusRow = view.querySelector('.card__status-row');  
            if(statusRow) statusRow.appendChild(label);  
            else view.appendChild(label);  
        }  
        function applyLabel(card, info){  
            if(destroyed || !info) return;  
            renderStatusLabel(card, info);  
            card._tvsDone = true;  
        }  
        function isPersonCard(data){  
            return !!(data && (data.gender !== undefined || data.known_for || data.profile_path));  
        }  
        function loadCardStatus(cardElem, data){  
            if(cardElem._tvsDone) return;  
            var isTv = data.name || data.first_air_date || data.number_of_seasons;  
            var type = isTv ? 'tv' : 'movie';  
            var cacheKey = type + '_' + data.id;  
            var cached = statusCache[cacheKey];  
            if(cached){  
                applyLabel(cardElem, cached);  
                return;  
            }  
            var network = new Lampa.Reguest();  
            var url = 'https://api.themoviedb.org/3/' + type + '/' + data.id + '?api_key=' + Lampa.TMDB.key() + '&language=' + Lampa.Storage.get('language', 'ru');  
            network.silent(url, function(resp){  
                if(destroyed) return;  
                var info = type === 'tv' ? getTVLabelInfo(resp) : getMovieLabelInfo(resp);  
                if(info){  
                    statusCache[cacheKey] = info;  
                    applyLabel(cardElem, info);  
                }  
            }, function(){}, false, { cache: { life: CACHE_LIFE }, timeout: 5000 });  
        }  
        function onCardDataReady(cardElem){  
            var data = cardElem.card_data;  
            if(!data || !data.id || isPersonCard(data)){  
                cardElem._tvsDone = true;  
                return;  
            }  
            loadCardStatus(cardElem, data);  
        }  
        function queueWaitingCard(cardElem){  
            if(cardElem._tvsWait) return;  
            cardElem._tvsWait = true;  
            cardElem._tvsWaitStart = Date.now();  
            waitingCards.push(cardElem);  
            if(!waitingTimer){  
                waitingTimer = setInterval(function(){  
                    var now = Date.now();  
                    for(var i = waitingCards.length - 1; i >= 0; i--){  
                        var c = waitingCards[i];  
                        if(c.card_data){  
                            c._tvsWait = false;  
                            waitingCards.splice(i, 1);  
                            onCardDataReady(c);  
                        } else if(now - c._tvsWaitStart > WAIT_TIMEOUT){  
                            c._tvsWait = false;  
                            c._tvsDone = true;  
                            waitingCards.splice(i, 1);  
                        }  
                    }  
                    if(!waitingCards.length){  
                        clearInterval(waitingTimer);  
                        waitingTimer = null;  
                    }  
                }, WAIT_TICK);  
            }  
        }  
        function observeCardStatus(card){  
            if(card._tvsDone || card._tvsAttached) return;  
            card._tvsAttached = true;  
            if(intersectionObserver) intersectionObserver.observe(card);  
            else if(card.card_data) onCardDataReady(card);  
            else queueWaitingCard(card);  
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

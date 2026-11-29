(function () {
    if (window.customListCardV4) return;
    window.customListCardV4 = true;

    // --- 1. ВНЕДРЕНИЕ СТИЛЕЙ ---
    const style = document.createElement('style');
    style.textContent = `
        /* Базовая карточка */
        .card[data-list-card]{height:auto!important}
        .card[data-list-card] .card__view{margin-bottom:0!important; position: relative; background:#1a1a1a; overflow: hidden; border-radius: 0.4em;}
        
        /* Скрываем стандартные элементы */
        .card[data-list-card] .card__title,
        .card[data-list-card] .card__age,
        .card[data-list-card] .card__promo,
        .card[data-list-card] .card-watched,
        .card[data-list-card] .card__marker { display:none!important; }
        
        /* Иконки (закладки и т.д.) */
        .card__icons{top:0.5em!important;left:auto!important;right:0.5em!important;justify-content:flex-end!important; z-index: 2;}
        .card__icons-inner{background:none!important;border-radius:0!important;flex-direction:column!important}
        .card__icons-inner>.card__icon{margin-bottom:0.2em}
        .card__icon{filter:drop-shadow(0 1px 4px rgba(0,0,0,1)) drop-shadow(0 0 8px rgba(0,0,0,0.9))!important}
        
        /* --- НАШ ОВЕРЛЕЙ (Максимально по краям) --- */
        .card__custom-overlay{
            position:absolute; left:0.1em; right:0.1em; bottom:0.1em;
            padding:0.25em 0.2em 0.2em 0.3em; 
            background:#3c3c3c; /* Темно-серый */
            border-radius:0.4em;
            box-shadow:0 0.2em 0.4em rgba(0,0,0,0.5);
            z-index:1; pointer-events:none; display:flex; flex-direction:column;
        }
        
        /* Заголовок (Толщина 550) */
        .card__custom-title{
            font-size:1.35em; font-weight:550; line-height:1.15; color:#fff;
            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
            overflow: hidden; text-overflow: ellipsis; word-break: break-word;
            margin-bottom: 0.1em;
        }
        .card--wide .card__custom-title{ font-size:1.15em; -webkit-line-clamp: 1; }
        .card__custom-title:empty { display: none; }
        
        /* Строка статуса */
        .card__status-row{display:flex; align-items:baseline; line-height:1; overflow:hidden; white-space:nowrap; min-width:0; margin-bottom:0.1em;}
        .card__status-row:empty{display:none}
        .card__status-row .card__status{position:static!important;background:none!important;padding:0!important;font-size:0.95em!important;display:flex!important;align-items:baseline!important;color:#fff !important; margin:0;}
        .card__status-row .card__status *{color:#fff !important;} /* Жестко белый для всех вложенных */
        
        /* Нижняя строка */
        .card__badge{display:flex; flex-wrap:nowrap; align-items:center; line-height:1; width:100%; overflow:hidden; margin-top: 0.1em;}
        
        /* Левая часть (Год Жанр) - СЕРЫЙ */
        .card__badge-year{font-size:0.95em; color:#aaa !important; flex-shrink:0;}
        .card__badge-genre, .card__badge .card__type{
            flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; 
            color:#aaa !important; line-height:1; font-size:0.95em; margin-left: 0.4em;
        }
        .card__badge-genre *, .card__badge .card__type *{ color:#aaa !important; } /* Жестко серый */
        .card__badge .card__type{position:static!important;background:none!important;padding:0!important;}
        
        /* Правая часть (Качество Рейтинг) - БЕЛЫЙ */
        .card__badge-right{display:flex; align-items:center; flex-shrink:0; margin-left:auto; gap: 0.4em;}
        
        /* Без бейджей, просто белый текст */
        .card__badge-right .card__quality{
            position:static!important; padding:0!important; background:none!important;
            color:#fff !important; font-size:1em !important; font-weight:500 !important;
            line-height: 1 !important; text-transform: none !important;
        }
        .card__badge-right .card__vote{
            position:static!important; padding:0!important; background:none!important;
            color:#fff !important; font-size:1em !important; font-weight:500 !important;
            line-height: 1 !important; border: none !important;
        }
        .card__badge-right .card__quality *, .card__badge-right .card__vote * { color:#fff !important; }
        
        /* Скрываем оригинальные элементы */
        .card__status, .card__type, .card__quality, .card__vote{ visibility:hidden!important; }
        .card__status-row .card__status, 
        .card__badge .card__type, 
        .card__badge-right .card__quality, 
        .card__badge-right .card__vote{ visibility:visible!important; }
    `;
    document.head.appendChild(style);

    // --- 2. ЛОГИКА ПЕРЕНОСА ЭЛЕМЕНТОВ ---
    function relocateExisting(view, statusRow, badge, badgeRight) {
        let movedAll = true;
        const status = view.querySelector('.card__status');
        const type = view.querySelector('.card__type');
        const quality = view.querySelector('.card__quality');
        const vote = view.querySelector('.card__vote');

        if (status && status.parentNode !== statusRow) statusRow.appendChild(status);
        if (type && type.parentNode !== badge) badge.insertBefore(type, badgeRight);
        
        if (quality && (quality.parentNode !== badgeRight || quality.nextSibling !== vote)) {
            badgeRight.insertBefore(quality, vote && vote.parentNode === badgeRight ? vote : null);
        }
        
        if (vote && vote.parentNode !== badgeRight) {
            badgeRight.appendChild(vote);
        }

        if ((status && status.parentNode !== statusRow) || (vote && vote.parentNode !== badgeRight)) {
            movedAll = false;
        }
        return movedAll;
    }

    // --- 3. НАБЛЮДАТЕЛЬ ЗА КАРТОЧКОЙ ---
    function watchOverlayInjects(view, statusRow, badge, badgeRight) {
        relocateExisting(view, statusRow, badge, badgeRight);
        
        let observer = new MutationObserver(() => {
            relocateExisting(view, statusRow, badge, badgeRight);
        });
        observer.observe(view, { childList: true, subtree: true });
        
        // Увеличили таймер до 10 секунд. Это решит проблему с пропажей 4K и статусов.
        setTimeout(() => observer.disconnect(), 10000);
    }

    // --- 4. ОБРАБОТКА КАРТОЧКИ ---
    function processCard(card) {
        const view = card.querySelector('.card__view');
        if (!view || view.querySelector('.card__custom-overlay')) return;

        const data = card.card_data || {};
        
        const overlay = document.createElement('div');
        overlay.className = 'card__custom-overlay';

        const titleEl = document.createElement('div');
        titleEl.className = 'card__custom-title';
        const title = data.title || data.name || (card.querySelector('.card__title')?.textContent) || '';
        titleEl.textContent = title;
        overlay.appendChild(titleEl);

        const statusRow = document.createElement('div');
        statusRow.className = 'card__status-row';
        overlay.appendChild(statusRow);

        const badge = document.createElement('div');
        badge.className = 'card__badge';
        
        let year = ((data.release_date || data.first_air_date || data.release_year || '') + '').slice(0, 4);
        if (!year) year = (card.querySelector('.card__age')?.textContent.match(/\d{4}/) || [''])[0];
        
        if (year) {
            const yearEl = document.createElement('span');
            yearEl.className = 'card__badge-year';
            yearEl.textContent = year;
            badge.appendChild(yearEl);
        }

        const badgeRight = document.createElement('div');
        badgeRight.className = 'card__badge-right';
        badge.appendChild(badgeRight);
        overlay.appendChild(badge);

        view.appendChild(overlay);
        watchOverlayInjects(view, statusRow, badge, badgeRight);
    }

    // --- 5. БАТЧИНГ И ЗАПУСК ---
    let pendingCards = [];
    let pendingTimer = null;

    function processBatch() {
        pendingTimer = null;
        const batch = pendingCards;
        pendingCards = [];
        for (let i = 0; i < batch.length; i++) {
            processCard(batch[i]);
        }
    }

    function observe(card) {
        if (card.dataset.listCard) return;
        card.dataset.listCard = '1';
        pendingCards.push(card);
        if (!pendingTimer) {
            pendingTimer = setTimeout(processBatch, 50); 
        }
    }

    const mutationObserver = new MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i++) {
            const addedNodes = mutations[i].addedNodes;
            for (let j = 0; j < addedNodes.length; j++) {
                const node = addedNodes[j];
                if (node.nodeType !== 1) continue;
                if (node.classList && node.classList.contains('card')) observe(node);
                if (node.querySelectorAll) {
                    node.querySelectorAll('.card').forEach(observe);
                }
            }
        }
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });
    document.querySelectorAll('.card').forEach(observe);

    Lampa.Listener.follow('app', (e) => {
        if (e.type === 'ready') {
            document.querySelectorAll('.card').forEach(observe);
        }
        if (e.type === 'destroy') {
            clearTimeout(pendingTimer);
            mutationObserver.disconnect();
        }
    });
})();

(function () {
    if (window.customListCard) return;
    window.customListCard = true;

    // 1. Внедряем CSS
    const style = document.createElement('style');
    style.textContent = `
        .card[data-list-card]{height:auto!important}
        .card[data-list-card] .card__view{margin-bottom:0!important; position: relative;}
        .card[data-list-card] .card__title,
        .card[data-list-card] .card__age,
        .card[data-list-card] .card__promo,
        .card[data-list-card] .card-watched,
        .card[data-list-card] .card__marker { display:none!important; }
        
        .card__view{background:#1a1a1a}
        .card__icons{top:0.5em!important;left:auto!important;right:0.5em!important;justify-content:flex-end!important}
        .card__icons-inner{background:none!important;border-radius:0!important;flex-direction:column!important}
        .card__icons-inner>.card__icon{margin-bottom:0.2em}
        .card__icon{filter:drop-shadow(0 1px 4px rgba(0,0,0,1)) drop-shadow(0 0 8px rgba(0,0,0,0.9))!important}
        
        /* Наш оверлей */
        .card__custom-overlay{
            position:absolute; left:0.2em; right:0.2em; bottom:0.2em;
            padding:0.4em 0.5em 0.3em 0.5em; background:rgba(40, 40, 40, 0.95); /* Чуть темнее и прозрачнее */
            border-radius:0.8em;
            box-shadow:0 0.3em 0.6em rgba(0,0,0,0.55), 0 0.05em 0.15em rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08);
            z-index:1; pointer-events:none; display:flex; flex-direction:column; gap: 0.15em;
            backdrop-filter: blur(4px); /* Легкое размытие фона, если поддерживается */
        }
        
        /* Обрезка текста теперь через CSS (в разы быстрее JS) */
        .card__custom-title{
            font-size:1.3em; font-weight:600; line-height:1.15; color:#fff;
            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
            overflow: hidden; text-overflow: ellipsis; word-break: break-word;
        }
        .card--wide .card__custom-title{ font-size:1.1em; -webkit-line-clamp: 1; }
        
        .card__status-row{display:flex; align-items:baseline; line-height:1; overflow:hidden; white-space:nowrap; min-width:0}
        .card__status-row:empty{display:none}
        .card__status-row .card__status{position:static!important;background:none!important;padding:0!important;font-size:0.9em!important;display:flex!important;align-items:baseline!important;color:#bbb; margin:0;}
        .card__status-row .card__status .tvs-text{color:#bbb;}
        
        .card__badge{display:flex; flex-wrap:nowrap; align-items:center; line-height:1; width:100%; overflow:hidden; margin-top: auto;}
        .card__badge-year{font-size:0.9em; color:#999; flex-shrink:0;}
        .card__badge-genre, .card__badge .card__type{flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; margin-left:0.4em; color:#999; line-height:1; font-size:0.9em;}
        .card__badge .card__type{position:static!important;background:none!important;padding:0!important;color:#999!important;}
        
        .card__badge-right{display:flex; align-items:center; flex-shrink:0; margin-left:auto; gap: 0.4em;}
        .card__badge-right .card__quality{position:static!important;padding:0!important;background:none!important;color:#fff!important;font-size:1em!important;line-height:1!important;font-weight:600;}
        .card__badge-right .card__vote{position:static!important;background:none!important;color:#fff!important;font-size:1em!important;line-height:1!important;font-weight:600;padding:0!important;}
        .card__badge-right .card__vote::after { content: '★'; color: #f5c518; margin-left: 0.2em; font-size: 0.9em; } /* Добавляем звездочку рейтинга */
        
        .card__status, .card__type, .card__quality, .card__vote{ visibility:hidden!important; }
        .card__status-row .card__status, .card__badge .card__type, .card__badge-right .card__quality, .card__badge-right .card__vote{ visibility:visible!important; }
    `;
    document.head.appendChild(style);

    // Функция перемещения элементов Лампи в наш оверлей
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
        if (vote && vote.parentNode !== badgeRight) badgeRight.appendChild(vote);

        // Проверяем, все ли элементы на месте (чтобы отключить обсервер)
        if ((status && status.parentNode !== statusRow) || 
            (vote && vote.parentNode !== badgeRight)) {
            movedAll = false;
        }
        return movedAll;
    }

    // Наблюдатель за внутренностями карточки (отключается, как только всё нашел)
    function watchOverlayInjects(view, statusRow, badge, badgeRight) {
        relocateExisting(view, statusRow, badge, badgeRight);
        
        let observer = new MutationObserver(() => {
            if (relocateExisting(view, statusRow, badge, badgeRight)) {
                observer.disconnect(); // Отключаемся, как только перенесли всё нужное
            }
        });
        observer.observe(view, { childList: true, subtree: true });

        // Страховка: отключаем через 3 секунды, если Лампа долго грузит данные
        setTimeout(() => observer.disconnect(), 3000);
    }

    function processCard(card) {
        const view = card.querySelector('.card__view');
        if (!view || view.querySelector('.card__custom-overlay')) return;

        const data = card.card_data || {};
        
        // 1. Создаем оверлей
        const overlay = document.createElement('div');
        overlay.className = 'card__custom-overlay';

        // 2. Заголовок
        const titleEl = document.createElement('div');
        titleEl.className = 'card__custom-title';
        const title = data.title || data.name || (card.querySelector('.card__title')?.textContent) || '';
        titleEl.textContent = title;
        if (!title) titleEl.style.display = 'none';
        overlay.appendChild(titleEl);

        // 3. Статус
        const statusRow = document.createElement('div');
        statusRow.className = 'card__status-row';
        overlay.appendChild(statusRow);

        // 4. Бейджи (Год, Жанр, Рейтинг)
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

        // 5. Переносим нативные элементы Лампи в наш оверлей
        watchOverlayInjects(view, statusRow, badge, badgeRight);
    }

    // Оптимизированный батчинг (пакетная обработка)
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
            pendingTimer = setTimeout(processBatch, 50); // 50мс - безопасная задержка для ТВ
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

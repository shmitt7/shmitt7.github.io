(function () {
    // Защита от повторного запуска
    if (window.customListCardV2) return;
    window.customListCardV2 = true;

    // --- 1. ВНЕДРЕНИЕ СТИЛЕЙ ---
    const style = document.createElement('style');
    style.textContent = `
        /* Базовые настройки карточки */
        .card[data-list-card]{height:auto!important}
        .card[data-list-card] .card__view{margin-bottom:0!important; position: relative; background:#1a1a1a; overflow: hidden; border-radius: 0.5em;}
        
        /* Скрываем стандартные элементы, которые мы заменим или перенесем */
        .card[data-list-card] .card__title,
        .card[data-list-card] .card__age,
        .card[data-list-card] .card__promo,
        .card[data-list-card] .card-watched,
        .card[data-list-card] .card__marker { display:none!important; }
        
        /* Иконки (закладка, глаз) */
        .card__icons{top:0.5em!important;left:auto!important;right:0.5em!important;justify-content:flex-end!important; z-index: 2;}
        .card__icons-inner{background:none!important;border-radius:0!important;flex-direction:column!important}
        .card__icons-inner>.card__icon{margin-bottom:0.2em}
        .card__icon{filter:drop-shadow(0 1px 4px rgba(0,0,0,1)) drop-shadow(0 0 8px rgba(0,0,0,0.9))!important}
        
        /* --- НАШ ОВЕРЛЕЙ --- */
        .card__custom-overlay{
            position:absolute; left:0.3em; right:0.3em; bottom:0.3em;
            padding:0.5em 0.6em 0.4em 0.6em; 
            background:rgba(20, 20, 20, 0.85); /* Темный полупрозрачный фон */
            backdrop-filter: blur(8px); /* Размытие фона (если поддерживается ТВ) */
            -webkit-backdrop-filter: blur(8px);
            border-radius:0.7em;
            box-shadow:0 0.3em 0.6em rgba(0,0,0,0.6), 0 0.05em 0.15em rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1);
            z-index:1; pointer-events:none; display:flex; flex-direction:column; gap: 0.25em;
            transition: transform 0.2s ease, opacity 0.2s ease;
        }
        
        /* Заголовок (Обрезка 2 строки) */
        .card__custom-title{
            font-size:1.35em; font-weight:700; line-height:1.15; color:#fff;
            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
            overflow: hidden; text-overflow: ellipsis; word-break: break-word;
            text-shadow: 0 2px 4px rgba(0,0,0,0.8);
            letter-spacing: -0.02em;
        }
        .card--wide .card__custom-title{ font-size:1.15em; -webkit-line-clamp: 1; }
        .card__custom-title:empty { display: none; }
        
        /* Строка статуса (например, "Идет 2 сезон") */
        .card__status-row{display:flex; align-items:baseline; line-height:1; overflow:hidden; white-space:nowrap; min-width:0}
        .card__status-row:empty{display:none}
        .card__status-row .card__status{position:static!important;background:none!important;padding:0!important;font-size:0.85em!important;display:flex!important;align-items:baseline!important;color:#bbb; margin:0;}
        .card__status-row .card__status .tvs-text{color:#bbb;}
        
        /* Нижняя строка с годом, жанром и рейтингом */
        .card__badge{display:flex; flex-wrap:nowrap; align-items:center; line-height:1; width:100%; overflow:hidden; margin-top: 0.1em;}
        
        /* Год */
        .card__badge-year{font-size:0.9em; color:#b3b3b3; flex-shrink:0; font-weight:500;}
        /* Точка-разделитель после года */
        .card__badge-year:not(:last-child)::after { content: '•'; margin: 0 0.4em; color: #666; font-size: 1.2em; vertical-align: middle; }
        
        /* Жанр */
        .card__badge-genre, .card__badge .card__type{
            flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; 
            color:#b3b3b3; line-height:1; font-size:0.9em; font-weight:500;
        }
        .card__badge .card__type{position:static!important;background:none!important;padding:0!important;}
        
        /* Правый блок (Качество + Рейтинг) */
        .card__badge-right{display:flex; align-items:center; flex-shrink:0; margin-left:auto; gap: 0.4em;}
        
        /* Бейдж качества (4K, HD) - "Пилюля" */
        .card__badge-right .card__quality{
            position:static!important; padding: 2px 6px !important; background: rgba(255,255,255,0.15) !important; 
            color:#fff !important; font-size:0.75em !important; font-weight:700 !important;
            border-radius: 4px !important; text-transform: uppercase; line-height: 1 !important;
            letter-spacing: 0.5px;
        }
        
        /* Бейдж рейтинга - "Пилюля" */
        .card__badge-right .card__vote{
            position:static!important; padding: 3px 6px !important; background: rgba(255,255,255,0.1) !important; 
            color:#fff !important; font-size:0.85em !important; font-weight:700 !important;
            border-radius: 4px !important; line-height: 1 !important;
            border: 1px solid rgba(255,255,255,0.1);
        }
        
        /* Звездочка для рейтинга */
        .card__badge-right .card__vote::after { content: '★'; color: #f5c518; margin-left: 0.3em; font-size: 0.9em; }
        
        /* Динамические цвета рейтинга (добавляются через JS) */
        .vote-good { color: #4CAF50 !important; } /* Зеленый */
        .vote-avg { color: #FFC107 !important; }  /* Желтый */
        .vote-bad { color: #F44336 !important; }  /* Красный */
        
        /* Скрываем оригинальные элементы, оставляем только те, что перенесли */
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

        // Переносим статус (сериалы)
        if (status && status.parentNode !== statusRow) statusRow.appendChild(status);
        
        // Переносим жанр
        if (type && type.parentNode !== badge) badge.insertBefore(type, badgeRight);
        
        // Переносим качество (4K, HD)
        if (quality && (quality.parentNode !== badgeRight || quality.nextSibling !== vote)) {
            badgeRight.insertBefore(quality, vote && vote.parentNode === badgeRight ? vote : null);
        }
        
        // Переносим рейтинг и красим его
        if (vote) {
            if (vote.parentNode !== badgeRight) {
                badgeRight.appendChild(vote);
            }
            // Парсим рейтинг и красим (делаем 1 раз)
            if (!vote.dataset.colored) {
                const ratingText = vote.textContent.replace(/[^\d.,]/g, '').replace(',', '.');
                const rating = parseFloat(ratingText);
                if (!isNaN(rating)) {
                    vote.classList.remove('vote-good', 'vote-avg', 'vote-bad');
                    if (rating >= 7.5) {
                        vote.classList.add('vote-good');
                    } else if (rating >= 6.0 && rating < 7.5) {
                        vote.classList.add('vote-avg');
                    } else if (rating > 0 && rating < 6.0) {
                        vote.classList.add('vote-bad');
                    }
                }
                vote.dataset.colored = "true";
            }
        }

        if ((status && status.parentNode !== statusRow) || (vote && vote.parentNode !== badgeRight)) {
            movedAll = false;
        }
        return movedAll;
    }

    // --- 3. НАБЛЮДАТЕЛЬ ЗА КАРТОЧКОЙ (Ждет, пока Лампа прогрузит данные) ---
    function watchOverlayInjects(view, statusRow, badge, badgeRight) {
        relocateExisting(view, statusRow, badge, badgeRight);
        
        let observer = new MutationObserver(() => {
            if (relocateExisting(view, statusRow, badge, badgeRight)) {
                observer.disconnect(); // Отключаем, как только всё перенесли
            }
        });
        observer.observe(view, { childList: true, subtree: true });

        // Страховка: принудительно отключаем через 3 секунды, чтобы не грузить память
        setTimeout(() => observer.disconnect(), 3000);
    }

    // --- 4. ОСНОВНАЯ ФУНКЦИЯ ОБРАБОТКИ КАРТОЧКИ ---
    function processCard(card) {
        const view = card.querySelector('.card__view');
        if (!view || view.querySelector('.card__custom-overlay')) return;

        const data = card.card_data || {};
        
        // Создаем оверлей
        const overlay = document.createElement('div');
        overlay.className = 'card__custom-overlay';

        // 1. Заголовок
        const titleEl = document.createElement('div');
        titleEl.className = 'card__custom-title';
        const title = data.title || data.name || (card.querySelector('.card__title')?.textContent) || '';
        titleEl.textContent = title;
        overlay.appendChild(titleEl);

        // 2. Строка статуса
        const statusRow = document.createElement('div');
        statusRow.className = 'card__status-row';
        overlay.appendChild(statusRow);

        // 3. Нижняя строка (Год, Жанр, Рейтинг)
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

        // Запускаем наблюдение
        watchOverlayInjects(view, statusRow, badge, badgeRight);
    }

    // --- 5. ОПТИМИЗИРОВАННЫЙ БАТЧИНГ (Обработка пачками) ---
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
            // 50мс - безопасная задержка, чтобы не фризить слабые ТВ-приставки
            pendingTimer = setTimeout(processBatch, 50);
        }
    }

    // --- 6. ОТСЛЕЖИВАНИЕ ДИНАМИЧЕСКИХ ИЗМЕНЕНИЙ DOM ---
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

    // Запуск
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    document.querySelectorAll('.card').forEach(observe);

    // --- 7. СИНХРОНИЗАЦИЯ С СОБЫТИЯМИ LAMPA ---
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

(function(){  
    if(window.plugin_floating_menu_ready) return;  
    window.plugin_floating_menu_ready = true;  
    function startPlugin(){  
        if(!Lampa.Platform.screen('tv')) return;  
        var css = [  
            '.wrap__left{position:fixed!important;margin-left:0!important;padding-top:0!important;height:auto!important;border-radius:1em!important;background:#262829!important;border:2px solid rgba(255,255,255,.25)!important;transform:translate3d(-17em,0,0)!important;overflow:hidden!important}',  
            'body.black--style .wrap__left{background:#000!important}',  
            'body.glass--style .wrap__left{background:rgba(0,0,0,.3)!important;-webkit-backdrop-filter:blur(1.6em)!important;backdrop-filter:blur(1.6em)!important}',  
            'body.glass--style-opacity--medium .wrap__left{background:rgba(20,20,20,.6)!important;-webkit-backdrop-filter:blur(1.1em)!important;backdrop-filter:blur(1.1em)!important}',  
            'body.glass--style-opacity--blacked .wrap__left{background:rgba(20,20,20,.9)!important;-webkit-backdrop-filter:blur(.5em)!important;backdrop-filter:blur(.5em)!important}',  
            '.wrap__left>.scroll{height:auto!important;overflow:hidden!important}',  
            '.wrap__left .scroll--mask{-webkit-mask-image:none!important;mask-image:none!important}',  
            '.wrap__left .scroll--mask .scroll__content{padding:0!important}',  
            '.wrap__left .menu__list{padding-left:0!important}',  
            'body.menu--open:not(.light--version) .wrap__left{transform:translate3d(0,0,0)!important}',  
            'body.menu--open:not(.light--version) .wrap__content{transform:translate3d(0,0,0)!important}',  
            'body.menu--always:not(.light--version) .wrap__left{width:5em!important;transform:translate3d(0,0,0)!important}',  
            'body.menu--always.menu--open:not(.light--version) .wrap__left{width:15em!important}',  
            '.wrap__left--hidden{visibility:visible!important}',  
            '.settings__content,.selectbox__content{top:.5em!important;bottom:.5em!important;height:auto!important;max-height:calc(100vh - 1em)!important;border-radius:1em!important;border:2px solid rgba(255,255,255,.25)!important;overflow:hidden!important}',  
            'body.black--style .settings__content,body.black--style .selectbox__content{background:#000!important}',  
            'body.settings--open .settings__content,body.selectbox--open .selectbox__content{transform:translate3d(calc(-100% - .5em),0,0)!important}',  
            '.settings__content .scroll,.selectbox__content .scroll{height:100%!important}',  
            '.settings__content .scroll--mask .scroll__content,.selectbox__content .scroll--mask .scroll__content{padding-bottom:.5em!important}',  
            '.modal__content{border:2px solid rgba(255,255,255,.25)!important}',  
            'body.black--style .modal__content{background:#000!important}'  
        ].join('');  
        var updateTimer;  
        var bodyObserver;  
        var watchedClasses = ['menu--open','menu--always','settings--open','selectbox--open','light--version'];  
        function update(){  
            var fontSize = parseFloat(getComputedStyle(document.body).fontSize);  
            var head = document.querySelector('.head');  
            var headHeight = head ? head.getBoundingClientRect().height : 0;  
            var leftPanel = document.querySelector('.wrap__left');  
            if(leftPanel){  
                var maxHeight = window.innerHeight - headHeight - fontSize * 0.5;  
                leftPanel.style.setProperty('top', headHeight + 'px', 'important');  
                leftPanel.style.setProperty('left', fontSize + 'px', 'important');  
                leftPanel.style.setProperty('max-height', maxHeight + 'px', 'important');  
                var leftScroll = leftPanel.querySelector('.scroll');  
                if(leftScroll) leftScroll.style.setProperty('max-height', maxHeight + 'px', 'important');  
            }  
        }  
        function scheduleUpdate(delay){  
            clearTimeout(updateTimer);  
            updateTimer = setTimeout(update, delay || 100);  
        }  
        function relevantClassChanged(oldValue, newValue){  
            var oldClasses = oldValue ? oldValue.split(' ') : [];  
            var newClasses = newValue ? newValue.split(' ') : [];  
            for(var i = 0; i < watchedClasses.length; i++){  
                var name = watchedClasses[i];  
                if((oldClasses.indexOf(name) !== -1) !== (newClasses.indexOf(name) !== -1)) return true;  
            }  
            var sizePattern = /(^|\s)size--\S+/g;  
            var oldSizes = (oldValue || '').match(sizePattern) || [];  
            var newSizes = (newValue || '').match(sizePattern) || [];  
            return oldSizes.join('') !== newSizes.join('');  
        }  
        function add(){  
            document.head.insertAdjacentHTML('beforeend', '<style id="floating-menus-plugin">' + css + '</style>');  
            bodyObserver = new MutationObserver(function(mutations){  
                for(var i = 0; i < mutations.length; i++){  
                    var mutation = mutations[i];  
                    if(mutation.attributeName === 'class' && relevantClassChanged(mutation.oldValue, document.body.className)){  
                        scheduleUpdate(100);  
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
                if(e.name === 'interface_size') scheduleUpdate(100);  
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
    startPlugin();  
})();

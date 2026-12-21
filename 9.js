(function(){  
    if(window.plugin_floating_menu_ready) return;  
    window.plugin_floating_menu_ready = true;  
    function startPlugin(){  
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
        var leftPanel;  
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
            leftPanel = document.querySelector('.wrap__left');  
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
    startPlugin();  
})();

(function(){  
    if(window.plugin_floating_menu_ready) return;  
    window.plugin_floating_menu_ready = true;  
    function startPlugin(){  
        if(!Lampa.Platform.screen('tv')) return;  
        var css = [  
            ':root{--fm-top:0px;--fm-bg:#262829;--fm-blur:none}',  
            'body.black--style{--fm-bg:#000}',  
            'body.glass--style{--fm-bg:rgba(0,0,0,.3);--fm-blur:blur(.8em)}',  
            'body.glass--style-opacity--medium{--fm-bg:rgba(20,20,20,.6);--fm-blur:blur(.5em)}',  
            'body.glass--style-opacity--blacked{--fm-bg:rgba(20,20,20,.9);--fm-blur:blur(.3em)}',  
            'body.no--animation{--fm-blur:none}',  
            '.wrap__left{position:fixed!important;margin-left:0!important;padding-top:0!important;height:auto!important;top:var(--fm-top)!important;left:1em!important;width:auto!important;min-width:15em!important;max-width:32em!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;transform:translate3d(calc(-100% - 2em),0,0)!important;overflow:hidden!important;contain:layout style!important;will-change:transform!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',  
            '.wrap__left>.scroll{height:auto!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;overflow:hidden!important}',  
            '.wrap__left .scroll--mask{-webkit-mask-image:none!important;mask-image:none!important}',  
            '.wrap__left .scroll--mask .scroll__content{padding:0!important}',  
            '.wrap__left .menu__list{padding-left:0!important}',  
            '.wrap__left .menu__text{white-space:nowrap!important;padding-right:.6em!important}',  
            'body.menu--open:not(.light--version) .wrap__left{transform:translate3d(0,0,0)!important}',  
            'body.menu--open:not(.light--version) .wrap__content{transform:translate3d(0,0,0)!important}',  
            'body.menu--always:not(.light--version) .wrap__left{width:5em!important;min-width:5em!important;transform:translate3d(0,0,0)!important}',  
            'body.menu--always:not(.light--version) .wrap__content{margin-left:5em!important}',  
            'body.menu--always.menu--open:not(.light--version) .wrap__left{width:auto!important;min-width:15em!important}',  
            'body.menu--always.menu--open:not(.light--version) .wrap__left>.scroll{width:auto!important}',  
            'body.menu--always.menu--open:not(.light--version) .wrap__content{transform:translate3d(0,0,0)!important}',  
            '.wrap__left--hidden{visibility:visible!important}',  
            '.settings__content,.selectbox__content{top:.5em!important;bottom:.5em!important;height:auto!important;max-height:calc(100vh - 1em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',  
            'body.settings--open .settings__content,body.selectbox--open .selectbox__content{transform:translate3d(calc(-100% - .5em),0,0)!important}',  
            '.settings__head,.selectbox__head{flex-shrink:0!important}',  
            '.settings__body,.selectbox__body{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important}',  
            '.settings__content .scroll,.selectbox__content .scroll{flex:1 1 auto!important;min-height:0!important;height:auto!important}',  
            '.settings__content .scroll--mask .scroll__content,.selectbox__content .scroll--mask .scroll__content{padding-bottom:.5em!important}',  
            '.modal__content{border:2px solid rgba(255,255,255,.25)!important;border-radius:1em!important}',  
            'body.black--style .modal__content{background:#000!important}'  
        ].join('');  
        var headElement;  
        function update(){  
            if(!headElement) headElement = document.querySelector('.head');  
            var headHeight = headElement ? headElement.getBoundingClientRect().height : 0;  
            document.documentElement.style.setProperty('--fm-top', headHeight + 'px');  
        }  
        function add(){  
            document.head.insertAdjacentHTML('beforeend', '<style id="floating-menus-plugin">' + css + '</style>');  
            Lampa.Listener.follow('resize_end', update);  
            Lampa.Storage.listener.follow('change', function(e){  
                if(e.name === 'interface_size') update();  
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

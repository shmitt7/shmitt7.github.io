(function(){
if(window.shmitt7Combined)return;
window.shmitt7Combined=true;
window.lampaPlugins=window.plugin_shots_ready=window.plugin_client_dnla=window.plugin_snow_ready=window.plugin_halloween_ready=true;
var S=Lampa.Storage,NS=Lampa.Noty.show;
Object.assign(window.lampa_settings||(window.lampa_settings={}),{torrents_use:true,feed:false,services:false,lang_use:false,white_use:false,read_only:false,demo:false});
Object.assign(window.lampa_settings.disable_features||(window.lampa_settings.disable_features={}),{dmca:true,lgbt:true,ai:true,subscribe:true,blacklist:true,persons:true,ads:true,remote_configuration:true,friends:true,kinopoisk:true});
Lampa.Utils.putScript(['https://cub.red/plugin/sport'],$.noop,$.noop,$.noop,false);
var PL=[
{url:'https://nb557.github.io/plugins/online_mod.js',nm:'Online Mod',ds:'Онлайн-просмотр | github/nb557'},
{url:'http://z01.online/online.js?v=2',nm:'Z01 Online',ds:'Онлайн-просмотр | t/lampabyskaz'},
{url:'https://levende.github.io/lampa-plugins/anti-dmca.js',nm:'Разблокировка DMCA',ds:'Обход DMCA | github/levende'},
{url:'https://shmitt7.github.io/card.js',nm:'Карточка фильма',ds:'Вид полной карточки',inl:'fc'},
{url:'https://shmitt7.github.io/interface.js',nm:'Новый интерфейс',ds:'Вид карточек + плавающее меню',inl:'iface'},
{url:'https://shmitt7.github.io/parser.js',nm:'Доп. кнопки Торрента',ds:'Управление парсерами'},
{url:'https://shmitt7.github.io/quality.js',nm:'Отметка качества',ds:'Качество 4K/HD/TS',inl:'qual'},
{url:'https://shmitt7.github.io/rating.js',nm:'Рейтинг КиноПоиск',ds:'КиноПоиск с логотипом',inl:'kpr'},
{url:'https://shmitt7.github.io/russkoe.js',nm:'Русский контент',ds:'Категория Русское',inl:'rus'},
{url:'https://shmitt7.github.io/torrserver.js',nm:'TorrServer Free',ds:'Торренты через публичные серверы'}
];
function pk(p){return'shmitt7_'+encodeURIComponent(p.url).slice(0,60);}
function en(k){var v=S.get(k,'true');return v===true||v==='true';}
PL.forEach(function(p){if(!p.inl&&en(pk(p)))Lampa.Utils.putScriptAsync([p.url],false,$.noop,$.noop,false);});
var HOOKS={cards:[],full:[],intersect:[]};
var GIO=null;
var ALLG={28:'Боевик',12:'Приключения',16:'Мультфильм',35:'Комедия',80:'Криминал',99:'Документальный',18:'Драма',10751:'Семейный',14:'Фэнтези',36:'История',27:'Ужасы',10402:'Музыка',9648:'Детектив',10749:'Мелодрама',878:'Фантастика',10770:'Телефильм',53:'Триллер',10752:'Военный',37:'Вестерн',10759:'Экшен и Приключения',10762:'Детский',10763:'Новости',10764:'Реалити-шоу',10765:'НФ и Фэнтези',10766:'Мыльная опера',10767:'Ток-шоу',10768:'Война и Политика'};
function genreList(d,max,fb){
if(!d)return[];
if(d.profile_path!==undefined||d.known_for_department)return[];
var isT=!!(d.name||d.original_name||d.first_air_date);
var gArr=Array.isArray(d.genres)?d.genres:[];
var ids=Array.isArray(d.genres)?d.genres.map(function(g){return typeof g==='object'?g.id:g;}):(d.genre_ids||[]);
var pr=null;
if(ids.indexOf(16)!==-1&&d.original_language==='ja')pr='Аниме';
else if(ids.indexOf(10763)!==-1)pr='Новости';
else if(ids.indexOf(10767)!==-1)pr='Ток-шоу';
else if(ids.indexOf(10764)!==-1)pr='Реалити-шоу';
else if(ids.indexOf(99)!==-1)pr='Документальный';
else if(ids.indexOf(10766)!==-1)pr='Мыльная опера';
else if(ids.indexOf(16)!==-1)pr=isT?'Мультсериал':'Мультфильм';
var r=[];
if(pr)r.push(pr);
for(var i=0;i<gArr.length&&r.length<(max||2);i++){
var g=gArr[i];if(!g)continue;
var id=typeof g==='object'?g.id:g;
if(pr&&id===16)continue;
var nm=Lampa.Utils.capitalizeFirstLetter(typeof g==='object'?g.name:g);
if(nm&&r.indexOf(nm)===-1)r.push(nm);
}
if(!r.length&&!gArr.length&&fb)return[ALLG[ids[0]]||(isT?'Сериал':'Фильм')];
return r;
}
function setupObservers(){
var CMO=new MutationObserver(function(muts){
for(var i=0;i<muts.length;i++){
var an=muts[i].addedNodes;
for(var j=0;j<an.length;j++){
var n=an[j];
if(n.nodeType!==1)continue;
for(var k=0;k<HOOKS.cards.length;k++){
var h=HOOKS.cards[k];
if(h.forAll)h.fn(n);
else{
if(n.classList&&n.classList.contains('card'))h.fn(n);
if(n.querySelectorAll&&n.querySelectorAll('.card').length)[].forEach.call(n.querySelectorAll('.card'),h.fn);
}
}
}
}
});
CMO.observe(document.body,{childList:true,subtree:true});
GIO=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(function(es){
for(var a=0;a<es.length;a++){
var e=es[a];
if(!e.isIntersecting)continue;
GIO.unobserve(e.target);
for(var i=0;i<HOOKS.intersect.length;i++)HOOKS.intersect[i](e.target);
}
},{rootMargin:'100px'}):null;
Lampa.Listener.follow('full',function(e){
if(e.type!=='complite')return;
for(var i=0;i<HOOKS.full.length;i++)HOOKS.full[i](e);
});
Lampa.Listener.follow('app',function(e){
if(e.type==='destroy'){
CMO.disconnect();
if(GIO)GIO.disconnect();
}
});
}
function initManager(){
var U=Lampa.Utils,L=Lampa.Lang,CT=Lampa.Controller,LT=Lampa.Listener,N=new Lampa.Reguest();
var CYR=/[\u0400-\u04FF]/,LAT=/[A-Za-z\u00C0-\u024F]/,DIG=/[0-9]/;
var SKIP=/search\/|person\/|collection\/|\/credits|\/videos/;
var LNGS=['en','ru'];
var PIPED='https://api.piped.private.coffee';
var YTU='https://www.youtube.com/watch?v=',YTI='https://img.youtube.com/vi/',YTS='/default.jpg';
var IMG1='<img class="size-youtube" src="',IMG2='" />';
var NF='Трейлеры не найдены';
var CN='shmitt7_plugins';
function ki(i){
if(i.media_type&&i.media_type!=='movie'&&i.media_type!=='tv')return true;
if(i.gender!==undefined)return true;
var t=i.title||i.name||'';
if(CYR.test(t))return true;
if(LAT.test(t))return LNGS.indexOf(i.original_language)!==-1;
if(DIG.test(t))return true;
return false;
}
function hi(){
$('.menu .menu__item[data-action="catalog"],.menu .menu__item[data-action="relise"],.menu .menu__item[data-action="timetable"],.menu .menu__item[data-action="about"],.menu .menu__item[data-action="mytorrents"]').remove();
var m=$('.menu');
var e=m.find('[data-action="edit"]').detach();
if(e.length)m.find('.nosort').first().find('.menu__list').append(e);
var l=m.find('.nosort').last();
l.prev('.menu__split').remove();
l.remove();
}
function lcl(pg,cb){
var em=S.get('account','{}').email||'';
var u=U.protocol()+'tmdb.'+Lampa.Manifest.cub_domain+'/?sort=now_playing';
if(pg&&pg>1)u+='&page='+pg;
u=U.addUrlComponent(u,'email='+encodeURIComponent(em));
N.silent(u,function(j){
var d=U.addSource(j||{},'cub');
cb({results:d.results||[],page:pg||1,total_pages:j&&j.total_pages?j.total_pages:pg||1});
},function(){cb(null);},false,{cache:{life:180}});
}
function cc(ldr){
return function(obj){
var c=Lampa.Maker.make('Category',obj);
c.use({
onCreate:function(){ldr(obj.url,obj.page||1,this.build.bind(this),this.empty.bind(this));},
onNext:function(r,j){ldr(obj.url,obj.page||1,r,j);},
onInstance:function(cd,d){
cd.use({
onEnter:function(){Lampa.Router.call('full',d);},
onFocus:function(){Lampa.Background.change(U.cardImgBackground(d));}
});
}
});
return c;
};
}
function rcr(idx){
var nm='cub_now_watching',ti='Сейчас смотрят CUB';
Lampa.ContentRows.add({
name:nm,title:ti,index:idx,screen:['main'],
call:function(){
if(S.field('source')==='cub')return;
return function(done){
lcl(1,function(d){
if(!d||!d.results.length){done();return;}
done({title:ti,results:d.results,total_pages:2,params:{emit:{onlyMore:function(){Lampa.Activity.push({url:nm,title:ti,component:'cub_now_watching_category',page:1});}}}});
});
};
}
});
}
function pp(j){
return((j&&j.items)||[]).filter(function(i){return i.type==='stream'&&i.url&&i.url.indexOf('v=')!==-1;}).slice(0,5).map(function(i){
return{videoId:i.url.split('v=')[1].split('&')[0],title:i.title,author:i.uploaderName,publishedText:i.uploadedDate};
});
}
function sy(q,ok,err){
var u=PIPED+'/search?q='+encodeURIComponent(q)+'&filter=videos';
Lampa.Network.silent(u,function(j){
var it;
try{it=pp(j);}catch(e){it=[];}
if(it.length)ok(it);else err();
},function(){err();},false,{timeout:10000,cache:{life:180}});
}
function bq(m){
var t=m.title||m.name||m.original_title||m.original_name||'';
var d=m.release_date||m.first_air_date||'';
return(t+' '+(d?d.split('-')[0]:'')+' трейлер на русском').trim();
}
function sits(vs){
return vs.map(function(v){
var th=YTI+v.videoId+YTS;
return{title:U.shortText(v.title||'',50),subtitle:(v.author||'')+(v.publishedText?' - '+v.publishedText:''),id:v.videoId,url:YTU+v.videoId,youtube:true,icon:IMG1+th+IMG2,template:'selectbox_icon',thumbnail:th};
});
}
function bng(vs){
var it=[];
if(!vs||!vs.results||!vs.results.length)return{myLang:[],enLang:[]};
vs.results.forEach(function(el){
var dt=U.parseTime(el.published_at).full;
var th=el.icon||YTI+el.key+YTS;
it.push({title:U.shortText(el.name,50),subtitle:(el.official?L.translate('full_trailer_official'):L.translate('full_trailer_no_official'))+' - '+dt,id:el.key,player:el.player,code:el.iso_639_1,time:new Date(el.published_at).getTime(),url:el.url||YTU+el.key,youtube:typeof el.youtube!=='undefined'?el.youtube:true,icon:IMG1+th+IMG2,template:'selectbox_icon',thumbnail:th});
});
it.sort(function(a,b){return a.time>b.time?-1:a.time<b.time?1:0;});
var ml=it.filter(function(i){return i.code===S.field('tmdb_lang');});
var elg=it.filter(function(i){return i.code==='en'&&ml.indexOf(i)===-1;});
return{myLang:ml,enLang:elg};
}
function cg(ml,si,elg){
var r=ml.slice();
if(si.length){if(r.length)r.push({title:'С сервера',separator:true});r=r.concat(si);}
if(elg.length){if(r.length)r.push({title:L.translate('more'),separator:true});r=r.concat(elg);}
return r;
}
function opn(its){
Lampa.Select.show({
title:'YouTube - '+L.translate('full_trailers'),
items:its,
onSelect:function(s){
CT.toggle('content');
if(Lampa.Platform.is('android')&&S.field('player_launch_trailers')==='youtube'&&s.youtube){
Lampa.Android.openYoutube(s.id);
}else{
Lampa.Player.play(s);
Lampa.Player.playlist(its.filter(function(i){return!i.separator;}));
}
},
onBack:function(){CT.toggle('content');}
});
}
function otbe(q,ng,rnd){
var ml=ng.myLang,elg=ng.enLang,a=function(){return document.body.contains(rnd[0]);};
sy(q,function(vs){
if(!a())return;
var c=cg(ml,sits(vs),elg);
if(c.length)opn(c);else NS(NF);
},function(){
if(!a())return;
var c=cg(ml,[],elg);
if(c.length)opn(c);else NS(NF);
});
}
function rtf(e){
var m=e.data&&e.data.movie;
if(!m||m.adult)return;
var r=e.link.activity.render();
var q=bq(m);
var vd=e.data.videos;
var hn=!!(vd&&vd.results&&vd.results.length)&&!window.lampa_settings.disable_features.trailers;
var ng=hn?bng(vd):{myLang:[],enLang:[]};
var tr=r.find('.full-start-new__buttons');
if(hn){
var nb=r.find('.view--trailer');
nb.off('hover:enter');
nb.on('hover:enter',function(){otbe(q,ng,r);});
}else{
var b=$('<div class="full-start__button selector view--trailer"><svg><use xlink:href="#sprite-trailer"></use></svg><span>'+L.translate('full_trailers')+'</span></div>');
b.on('hover:enter',function(){otbe(q,{myLang:[],enLang:[]},r);});
if(tr.length){
var an=tr.find('.button--options');
if(an.length)an.before(b);else tr.append(b);
}else r.find('.full-start__buttons').first().append(b);
}
}
function rtw(){
document.head.insertAdjacentHTML('beforeend','<style>.head .open--broadcast,.head .open--profile,.head .notice--icon,.button--options{display:none!important}</style>');
hi();
LT.follow('menu',function(ev){if(ev.type==='end')hi();});
LT.follow('request_secuses',function(rq){
if(!rq.data||!rq.data.results||!rq.data.results.length)return;
var u=String(rq.data.url||'')+' '+String(rq.params&&rq.params.url||'');
if(SKIP.test(u))return;
rq.data.results=rq.data.results.filter(ki);
});
Lampa.Component.add('cub_now_watching_category',cc(function(u,pg,ok,fail){lcl(pg,function(d){d?ok(d):fail();});}));
rcr(1);
HOOKS.full.push(rtf);
}
function st(){
Lampa.SettingsApi.addComponent({component:CN,name:'Плагины',icon:'⚙'});
Lampa.SettingsApi.addParam({component:CN,param:{name:'shmitt7_reload',type:'button'},field:{name:'Перезагрузить',description:'Применить изменения'},onChange:function(){window.location.reload();}});
PL.forEach(function(p){
var k=pk(p);
Lampa.SettingsApi.addParam({
component:CN,param:{name:k,type:'trigger',default:true},
field:{name:p.nm,description:p.ds},
onChange:function(){
if(p.inl)NS('После перезагрузки');
else if(en(k))Lampa.Utils.putScriptAsync([p.url],false,$.noop,$.noop,false);
else NS('После перезагрузки');
}
});
});
}
function ilh(){
if(window.Lampa&&Lampa.Player&&Lampa.Player.listener){
$.ajaxTransport('+json',function(o){
if(/\/api\/ad\/get\/banner(?:[?#]|$)/.test(o.url)){
return{send:function(h,c){c(200,'OK',{json:{ad:[]}});},abort:$.noop};
}
});
var l=Lampa.Player.listener,os=l.send,rs;
l.send=function(t,ev){
if(rs&&(t==='create'||t==='start'||t==='external'||t==='destroy')){rs();rs=null;}
var r=os.apply(this,arguments);
if(t==='create'&&ev&&ev.data){
var d=ev.data,hadIv=Object.prototype.hasOwnProperty.call(d,'iptv'),iv=d.iptv;
rs=function(){if(hadIv)d.iptv=iv;else delete d.iptv;};
d.iptv=true;delete d.vast_url;delete d.vast_msg;
}
return r;
};
}else{setTimeout(ilh,500);}
}
rtw();
st();
ilh();
}
function initFC(){
var U=Lampa.Utils,L=Lampa.Lang,TM=Lampa.TMDB,CT=Lampa.Controller,LT=Lampa.Listener;
var N=new Lampa.Reguest(),TV=Lampa.Platform.screen('tv');
var TSP=[': ',' - ',' –',' —'];
var IC={
play:'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#38f"/></svg>',
'.view--torrent':'<svg viewBox="0 0 24 24"><path d="M12 4v12m-4-4l4 4 4-4M5 20h14" stroke="#4a5" stroke-width="2" fill="none"/></svg>',
'.view--trailer':'<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="4" fill="#f00"/><path d="M9 7v10l8-5z" fill="#fff"/></svg>'
};
function EH(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function JP(p){return p.filter(Boolean).join(' • ');}
function MB(t){return t?$('<span class="f-b"></span>').text(t):null;}
function MR(){var i=[].slice.call(arguments).filter(Boolean);return i.length?$('<div class="'+(TV?'f-cr':'f-r')+'"></div>').append(i):null;}
function ST(t){
if(!t||t.length<=30)return null;
for(var i=0;i<TSP.length;i++){
var s=TSP[i],x=t.indexOf(s);
if(x>2&&x+s.length<t.length-2){var p2=t.slice(x+s.length);if(p2.length>=3)return[t.slice(0,x),p2];}
}
return null;
}
function SL(s){return L.translate('tv_status_'+s.toLowerCase().replace(/ /g,'_'));}
function FR(m){if(!m||m<=0)return'';var h=Math.floor(m/60);return(h>0?h+'ч ':'')+(m%60)+'м';}
function FB(b){if(!b||b<=0)return'';if(b>=1e9)return Math.round(b/1e8)/10+' млрд $';if(b>=1e6)return Math.round(b/1e6)+' млн $';return Math.round(b/1e3)+' тыс $';}
function MRB(rd){
if(!S.field('card_interfice_reactions')||(window.lampa_settings&&window.lampa_settings.disable_features&&window.lampa_settings.disable_features.reactions))return null;
if(!rd||!rd.result||!rd.result.length)return null;
var m={};
rd.result.forEach(function(x){m[x.type]=x.counter||0;});
var tk=m.think||0;
var p=(m.fire||0)+(m.nice||0)+Math.floor(tk/2);
var n=(m.bore||0)+(m.shit||0)+Math.ceil(tk/2);
if(!p&&!n)return null;
var bs=U.protocol()+Lampa.Manifest.cub_domain+'/img/reactions/';
var ic=function(x){return'<img class="f-ri" src="'+bs+x+'.svg" style="margin-right:0.2em">';};
var el=$('<span class="f-b f-rb"></span>');
el.html('<span style="display:inline-flex;align-items:center;'+(p>n?'color:#6fcf6f':'color:#fff')+'">'+ic('fire')+U.bigNumberToShort(p)+'</span><span style="color:#fff;margin:0 0.3em">•</span><span style="display:inline-flex;align-items:center;'+(n>p?'color:#e05555':'color:#fff')+'">'+ic('shit')+U.bigNumberToShort(n)+'</span>');
return el;
}
function PI(l,lg){
var f=(l||[]).filter(function(p){return p.file_path&&p.file_path.slice(-4)!=='.svg'&&p.iso_639_1===lg;}).sort(function(a,b){return(b.vote_average||0)-(a.vote_average||0);});
return f.length?TM.image('t/p/original'+f[0].file_path):null;
}
function GP(m){
var le=m.last_episode_to_air,cs=le?le.season_number:0;
var ts=m.number_of_seasons||0,te=m.number_of_episodes||0,at=0;
if(m.seasons&&le){for(var i=0;i<m.seasons.length;i++){var s=m.seasons[i];if(s.season_number>0&&s.season_number<cs)at+=s.episode_count||0;}at+=le.episode_number||0;}
var net='',ne=m.next_episode_to_air;
if(ne&&ne.air_date){
var d=Math.ceil((U.parseToDate(ne.air_date).getTime()-Date.now())/864e5);
if(d>0)net=L.translate('full_next_episode')+': '+U.parseTime(ne.air_date).short+' / '+L.translate('full_episode_days_left')+': '+d;
}
var p=[];
if(m.status&&!(m.status==='Returning Series'&&net))p.push(SL(m.status));
if(ts>0)p.push(L.translate('title_seasons')+': '+(cs>0&&cs<ts?cs+'/'+ts:ts));
if(te>0)p.push(L.translate('title_episodes')+': '+(at>0&&at<te?at+'/'+te:te));
return{parts:p,nextEpisodeText:net};
}
function CCI(m,isT){
var rel=m.release_date||m.first_air_date||'';
var co=(m.production_countries||[]).slice(0,2).map(function(c){
var k='country_'+(c.iso_3166_1||'').toLowerCase();
var t=L.translate(k);
return(t&&t!==k)?t:(c.iso_3166_1||c.name||'');
}).filter(Boolean);
var rls=!isT&&m.status&&m.status.toLowerCase()==='released';
var up='';
if(!isT&&m.status&&!rls)up=JP([SL(m.status),m.release_date&&U.parseTime(m.release_date).short]);
return{year:rel.slice(0,4),runtime:FR((m.episode_run_time||[])[0]||m.runtime||0),countries:co.join(', '),genres:genreList(m,2).join(', '),tmdb:parseFloat(m.vote_average)||0,companies:(m.production_companies||[]).slice(0,2).map(function(c){return c.name;}).filter(Boolean).join(', '),budget:FB(m.budget),tv:isT?GP(m):null,releasedLabel:rls?SL(m.status):'',upcomingStatus:up};
}
function LI(m,isT,cb){
var u=TM.api((isT?'tv':'movie')+'/'+m.id+'/images?api_key='+TM.key()+'&language=ru&include_image_language=ru,null');
N.silent(u,function(d){cb({logo:PI(d.logos,'ru'),poster:PI(d.posters,null)||(m.backdrop_path?TM.image('t/p/original'+m.backdrop_path):null)});},function(){cb({logo:null,poster:null});},false,{cache:{life:1440}});
}
function RR(el){var v=parseFloat(el.find('>div').eq(0).text().replace(',','.'));return(!isNaN(v)&&v>0)?v:null;}
function RX(el){return el.first().text().trim()||null;}
var LF=[
{selector:'.rate--kp:not(.hide)',read:RR,key:'kp'},
{selector:'.rate--imdb:not(.hide)',read:RR,key:'imdb'},
{selector:'.full-start__pg:not(.hide)',read:RX,key:'pg'},
{selector:'.tag--quality',read:RX,key:'quality'}
];
function WLF(r,isA,v,cb){
var p=LF.slice(),o=null,t=null;
var stp=function(){if(o){o.disconnect();o=null;}if(t){clearInterval(t);t=null;}};
var sc=function(){
for(var i=p.length-1;i>=0;i--){
var j=p[i],e=r.find(j.selector);
if(e.length){p.splice(i,1);var x=j.read(e);if(x!==null&&x!==undefined){v[j.key]=x;cb();}}
}
if(!p.length)stp();
};
if(typeof MutationObserver!=='undefined'&&r[0]){
o=new MutationObserver(function(){if(!isA()){stp();return;}sc();});
o.observe(r[0],{childList:true,subtree:true});
}
var a=0;
t=setInterval(function(){if(!isA()||!t||++a>30){stp();return;}sc();},500);
sc();
return{disconnect:stp};
}
var SE=null;
var CB='.f-b{display:inline-flex;align-items:center;min-height:1.6em;padding:0 .55em;background:#ffffff14;color:#fff;font-size:1.05em;font-weight:600;border-radius:.35em;white-space:nowrap;border:1px solid #ffffff33;margin:.12em;box-sizing:border-box}.f-ri{width:1em;height:1em;flex-shrink:0}.f-l{max-width:16em;max-height:4.5em;object-fit:contain}.f-t{font-size:1.15em;opacity:.85;text-shadow:0 2px 8px #000e}';
var CTV='body.f-o .full-start__background{position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;width:100vw!important;height:100vh!important;z-index:0!important;object-fit:cover!important;-webkit-mask-image:none!important;mask-image:none!important;pointer-events:none!important;filter:none!important;opacity:0;transition:opacity .5s ease-in-out}body.f-o .full-start__background.loaded{opacity:.8!important}body.f-o .full-start__background.dim{opacity:0!important;transition:opacity 0s!important}body.f-o:not(.f-s) .background{opacity:0!important;transition:none!important}body.f-o.f-s .background{opacity:1!important;transition:opacity .4s!important}body.f-o:not(.f-s) .head{background:transparent!important}body.f-o .full-start-new{position:relative!important;overflow:visible!important}body.f-o .full-start-new__body{min-height:calc(100vh - 6em)!important;align-items:stretch!important;justify-content:center!important;overflow:visible!important}body.f-o .full-start-new__right{display:flex!important;flex-direction:column!important;min-height:calc(100vh - 6em)!important;justify-content:flex-end!important;align-items:center!important;text-align:center!important;padding-bottom:.8em!important;overflow:visible!important;position:relative!important}body.f-o.f-s .full-start-new__right{min-height:0!important}body.f-o .full-start-new__left{display:none!important}body.f-o .full-start-new__right>*:not(.f-m):not(.f-pf):not(.f-rb){display:none!important}.f-m{display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important;margin-bottom:.2em!important;width:100%!important}body.f-o.f-s .f-m{display:none!important}body.f-o .full-start-new__title{text-align:center!important;max-width:100%!important;text-shadow:0 2px 12px #000f!important;margin-bottom:.15em!important;display:block!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:ellipsis!important;-webkit-line-clamp:unset!important;line-clamp:unset!important}body.f-o .full-start-new__title.f-ts{white-space:normal!important;text-overflow:clip!important;display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:2!important;line-clamp:2!important}.f-l{max-width:18em!important;max-height:5em!important}.f-t{margin-bottom:.3em!important}.f-cr{display:flex!important;flex-wrap:wrap!important;align-items:center!important;justify-content:center!important;margin-bottom:.2em!important}.f-b{height:1.5em!important;padding:0 .5em!important;background:#000a!important;font-size:1.25em!important;margin:.05em!important;text-shadow:none!important}.f-pf{flex:1 1 0!important;min-height:0!important;max-width:60%!important;object-fit:cover!important;object-position:center top!important;margin-bottom:.5em!important;border-radius:1em!important}.f-rb{position:absolute!important;bottom:1em!important;right:0!important;z-index:10!important}body.f-o.f-s .f-rb{display:none!important}body.f-o .f-m .full-start-new__buttons{margin-top:.5em!important}';
var CMB='body.f-o .full-start-new__poster{position:relative!important;overflow:hidden!important;padding-bottom:150%!important;background:transparent!important}body.f-o .full-start-new__img{position:absolute!important;left:0!important;top:0!important;width:100%!important;height:100%!important;object-fit:cover!important}body.f-o .full--poster.f-ld{opacity:0!important}body.f-o .full-start-new__poster::after{content:""!important;position:absolute!important;left:0!important;right:0!important;bottom:0!important;height:GRAD%!important;background:linear-gradient(to bottom,rgba(RGB,0) 0%,rgba(RGB,1) 100%)!important;pointer-events:none!important;z-index:1!important}body.f-o .full-start-new__right{position:relative!important;z-index:2!important;border-radius:0!important;background:transparent!important;padding-top:.6em!important;display:flex!important;flex-direction:column!important;align-items:center!important;text-align:center!important}body.f-o .full-start-new__right>*:not(.f-r):not(.full-start-new__buttons){display:none!important}.f-r{width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:.35em}.f-r:empty{display:none}.f-r-t{margin-bottom:.15em}.f-tt{font-size:2em;font-weight:600;line-height:1.15;text-shadow:0 2px 10px #000e}.f-r-n .f-b{max-width:92%;white-space:normal;text-align:center}body.f-o .full-start-new__buttons{margin-top:.6em!important;order:99!important}';
function ATS(gp){
var cm=getComputedStyle(document.body).backgroundColor;
var mt=cm&&cm.match(/(\d+),\s*(\d+),\s*(\d+)/);
var br=mt?mt[1]+','+mt[2]+','+mt[3]:(S.field('black_style')?'0,0,0':'29,31,32');
if(!SE){SE=document.createElement('style');document.head.appendChild(SE);}
SE.textContent=CB+(TV?CTV:CMB.replace('GRAD',gp||32).replace(/RGB/g,br));
}
var P=TV?{
prepare:$.noop,
openCard:function(){if(!S.field('card_interfice_cover'))$('body').removeClass('card--no-cover');},
closeCard:function(){if(!S.field('card_interfice_cover'))$('body').addClass('card--no-cover');},
getTitle:function(r){return r.find('.full-start-new__title');},
setTitleText:function(el,t,sp){if(sp)el.html(EH(sp[0])+'<br>'+EH(sp[1])).addClass('f-ts');else el.text(t);},
setTitleLogo:function(el,u){el.html('<img class="f-l" src="'+u+'" alt="">').removeClass('f-ts');},
mount:function(c){
var mn=$('<div class="f-m"></div>');
mn.append(c.titleEl);
if(c.tagline)mn.append($('<span class="f-t"></span>').text(c.tagline));
var stx=c.isTv?JP(c.info.tv.parts.concat(c.info.tv.nextEpisodeText?[c.info.tv.nextEpisodeText]:[])):c.info.upcomingStatus;
var sr=MR(MB(stx));
if(sr)mn.append(sr);
mn.append(MR(c.dynBadge));
mn.append(c.buttons);
c.right.find('.f-m,.f-rb,.f-pf').remove();
c.right.append(mn);
if(c.reactions)c.right.append(c.reactions);
if(!c.movie.backdrop_path&&c.movie.poster_path)c.right.prepend($('<img class="f-pf">').attr('src',TM.image('t/p/original'+c.movie.poster_path)));
},
dynParts:function(i,d){var rt=d.kp>=1?d.kp.toFixed(1)+' KP':(i.tmdb>=1?i.tmdb.toFixed(1)+' TMDB':'');return[i.year,i.runtime,i.countries,i.genres,d.pg,rt,d.quality];},
afterMount:function(c){
if(c.fullComp.scroll&&!c.fullComp.scroll._fcuWrapped){
c.fullComp.scroll._fcuWrapped=true;
var o=c.fullComp.scroll.onScroll;
c.fullComp.scroll.onScroll=function(pos){if(o)o(pos);$('body').toggleClass('f-s',pos>30);};
}
},
applyPoster:$.noop,revealPoster:$.noop
}:{
prepare:function(){
window.lampa_settings=window.lampa_settings||{};
window.lampa_settings.blur_poster=false;
S.listener.follow('change',function(e){if(e.name==='black_style'||e.name==='cub_theme')ATS(32);});
},
openCard:$.noop,closeCard:$.noop,
getTitle:function(){return $('<span class="f-tt"></span>');},
setTitleText:function(el,t,sp){if(sp)el.append(document.createTextNode(sp[0]),$('<br>'),document.createTextNode(sp[1]));else el.text(t);},
setTitleLogo:function(el,u){el.html('<img class="f-l" src="'+u+'" alt="">');},
mount:function(c){
var pi=c.render.find('.full--poster')[0];
if(pi)pi.classList.add('f-ld');
var rows=[
MR(c.titleEl).addClass('f-r-t'),
c.tagline&&MR($('<span class="f-t"></span>').text(c.tagline)),
c.isTv&&c.info.tv.parts.length&&MR(MB(JP(c.info.tv.parts))),
c.isTv&&c.info.tv.nextEpisodeText&&MR(MB(c.info.tv.nextEpisodeText)).addClass('f-r-n'),
MR(MB(JP([c.info.year,c.info.runtime,c.info.countries])),MB(c.info.upcomingStatus),c.dynBadge),
MR(MB(c.ratingText),MB(c.info.genres)),
MR(MB(c.info.companies),MB(c.info.budget&&'Бюджет '+c.info.budget),c.reactions)
];
c.right.find('.f-r').remove();
rows.forEach(function(r){if(r)c.right.append(r);});
c.right.append(c.buttons);
},
dynParts:function(i,d){var p=[i.releasedLabel,d.pg,d.quality];if(d.kp>=1)p.push(d.kp.toFixed(1)+' KP');if(d.imdb>=1)p.push(d.imdb.toFixed(1)+' IMDB');return p;},
afterMount:function(c){
requestAnimationFrame(function(){
if(!c.isActive())return;
var ph=c.render.find('.full-start-new__poster').outerHeight()||0;
var lf=Math.min((c.right.outerHeight()||0)+12,Math.max(ph*.6,0));
c.right.css('margin-top',-lf+'px');
ATS(ph>0?Math.min(78,Math.ceil(lf/ph*100)+12):32);
});
},
applyPoster:function(c,u){
var pi=c.render.find('.full--poster')[0];
var rv=function(){if(pi)pi.classList.remove('f-ld');};
var at=0;
var ap=function(){
if(!c.isActive()||++at>20){if(at>20)rv();return;}
if(pi&&pi.src){pi.onload=rv;pi.onerror=rv;pi.src=u;setTimeout(rv,3000);}
else setTimeout(ap,200);
};
ap();
},
revealPoster:function(c){var pi=c.render.find('.full--poster')[0];if(pi)pi.classList.remove('f-ld');}
};
var RTI=null,FTI=null,LB=null;
function SI(b,s){b.find('svg').replaceWith(s);}
function TF(el,s){el.on('hover:focus hover:hover hover:touch',function(ev){s.last=ev.target;LB=ev.target;});}
function MC(src,sel,s){
var c=src.clone();
c.removeClass('hide').addClass('selector button--extracted');
c.on('hover:enter',function(){src.trigger('hover:enter');});
TF(c,s);
SI(c,IC[sel]);
return c;
}
function MPC(card,play,s){
var c=play.clone();
c.removeClass('hide button--play').addClass('selector button--extracted');
c.off();
TF(c,s);
c.on('hover:enter',function(){
var b=card.find('.buttons--container > .button--menu-item');
if(!b.length)return;
if(b.length===1){b.trigger('hover:enter');return;}
var it=[];
b.each(function(){
var ic=$(this).find('svg').prop('outerHTML');
it.push({title:$(this).text(),subtitle:$(this).data('subtitle'),template:ic?'selectbox_icon':'selectbox_item',icon:ic,btn:$(this)});
});
Lampa.Select.show({title:L.translate('settings_rest_source'),items:it,onSelect:function(a){a.btn.trigger('hover:enter');},onLong:$.noop,onBack:function(){CT.toggle('content');}});
});
SI(c,IC.play);
return c;
}
function BB(card,s){
var cont=card.find('.full-start-new__buttons');
var play=cont.find('.button--play').not('.button--extracted').first();
if(!cont.length||!play.length)return;
S.set('full_btn_priority','');
card.find('.full-start-new__buttons .button--priority').remove();
cont.find('.button--extracted').remove();
var tor=card.find('.buttons--container > .view--torrent').first();
var trl=card.find('.buttons--container > .view--trailer').first();
var fb=null;
if(tor.length&&!tor.hasClass('hide')){var tc=MC(tor,'.view--torrent',s);play.before(tc);fb=tc;}
var pc=MPC(card,play,s);
play.before(pc);
if(!fb)fb=pc;
if(trl.length&&!trl.hasClass('hide')){var rc=MC(trl,'.view--trailer',s);pc.after(rc);}
card.find('.buttons--container > .full-start__button').not('.view--torrent, .view--trailer').filter(function(){return!$(this).hasClass('hide');}).addClass('button--menu-item');
card.find('.buttons--container > .full-start__button').addClass('hide');
play.addClass('hide');
if(FTI)clearTimeout(FTI);
FTI=setTimeout(function(){
CT.collectionSet(cont);
var sv=(LB&&$.contains(cont[0],LB))?LB:null;
CT.collectionFocus(sv||fb[0],cont);
},50);
}
var curTok=null,curFC=null,curW=null,fT=null;
function FCF(e){
var fc=e.link;
var tok={};
curTok=tok;
curFC=fc;
var isA=function(){return curTok===tok;};
$('body').addClass('f-o').removeClass('f-s');
P.openCard();
clearTimeout(fT);
fT=setTimeout(function(){
if(!isA())return;
var r=fc.render?fc.render():fc.activity.render();
var rt=r.find('.full-start-new__right');
var bt=r.find('.full-start-new__buttons');
if(!rt.length||!bt.length)return;
var mv=(e.data&&e.data.movie)||{};
var isT=!!(mv.name||mv.first_air_date);
var inf=CCI(mv,isT);
var dyn={pg:'',quality:'',kp:0,imdb:0};
var db=$('<span class="f-b"></span>');
var rbd=function(){var p=P.dynParts(inf,dyn);db.text(JP(p));db.toggle(p.length>0);};
if(TV)dyn.pg=r.find('.full-start__pg').not('.hide').text().trim();
rbd();
if(curW)curW.disconnect();
curW=WLF(r,isA,dyn,rbd);
var te=P.getTitle(r);
if(!te.length)return;
var raw=r.find('.full-start-new__title').text().trim();
var cx={render:r,right:rt,buttons:bt,movie:mv,isTv:isT,info:inf,dynBadge:db,titleEl:te,tagline:mv.tagline||'',reactions:MRB(e.data&&e.data.reactions),ratingText:inf.tmdb>=1?inf.tmdb.toFixed(1)+' TMDB':'',fullComp:fc,isActive:isA};
P.mount(cx);
P.afterMount(cx);
if(!mv.id){P.revealPoster(cx);return;}
var sp=ST(raw);
P.setTitleText(te,raw,sp);
LI(mv,isT,function(im){
if(!isA())return;
if(im.logo)P.setTitleLogo(te,im.logo);
if(im.poster)P.applyPoster(cx,im.poster);else P.revealPoster(cx);
});
},0);
}
LT.follow('activity',function(e){
if(e.type==='archive'&&e.component==='full'&&TV){
$('body').addClass('f-o').removeClass('f-s');
P.openCard();
curFC=e.object&&e.object.activity&&e.object.activity.component;
}
if(e.type==='destroy'&&e.component==='full'){
clearTimeout(fT);
if(curW){curW.disconnect();curW=null;}
var dc=e.object&&e.object.activity&&e.object.activity.component;
if(dc&&dc.scroll)dc.scroll._fcuWrapped=false;
if(!TV||dc===curFC){
curTok=null;curFC=null;
$('body').removeClass('f-o f-s');
P.closeCard();
}
}
});
window.lampa_settings=window.lampa_settings||{};
window.lampa_settings.disable_features=window.lampa_settings.disable_features||{};
window.lampa_settings.disable_features.metadata=true;
P.prepare();
ATS(32);
HOOKS.full.push(FCF);
LT.follow('full',function(e){
if(e.type!=='complite')return;
var act=e.object&&e.object.activity;
if(!act)return;
var s=e.link&&e.link.items&&e.link.items[0];
var cd=$(act.render());
if(RTI)clearTimeout(RTI);
RTI=setTimeout(function(){BB(cd,s||{});},100);
});
CT.listener.follow('toggle',function(e){
if(e.name!=='full_start'||!LB)return;
if(FTI)clearTimeout(FTI);
FTI=setTimeout(function(){
if(!$.contains(document.body,LB)){LB=null;return;}
var c=$(LB).closest('.full-start-new__buttons');
if(c.length){c.find('.button--priority').remove();CT.collectionSet(c);CT.collectionFocus(LB,c);}
},60);
});
LT.follow('app',function(e){
if(e.type==='destroy'){if(RTI)clearTimeout(RTI);if(FTI)clearTimeout(FTI);LB=null;}
});
}
// === ЖАНРЫ (патч — переопределяет Part 1) ===
function genreList(d, max, useMap){
if(!d)return[];
if(d.profile_path!==undefined||d.known_for_department)return[];
var isT=!!(d.name||d.original_name||d.first_air_date);
var gArr=Array.isArray(d.genres)?d.genres:[];
var ids=Array.isArray(d.genres)?d.genres.map(function(g){return typeof g==='object'?g.id:g;}):(d.genre_ids||[]);
var pr=null;
if(ids.indexOf(16)!==-1&&d.original_language==='ja')pr='Аниме';
else if(ids.indexOf(10763)!==-1)pr='Новости';
else if(ids.indexOf(10767)!==-1)pr='Ток-шоу';
else if(ids.indexOf(10764)!==-1)pr='Реалити-шоу';
else if(ids.indexOf(99)!==-1)pr='Документальный';
else if(ids.indexOf(10766)!==-1)pr='Мыльная опера';
else if(ids.indexOf(16)!==-1)pr=isT?'Мультсериал':'Мультфильм';
var r=[];
if(pr)r.push(pr);
if(useMap){
if(!r.length)return ids.length?[ALLG[ids[0]]||(isT?'Сериал':'Фильм')]:[];
return r;
}
for(var i=0;i<gArr.length&&r.length<(max||2);i++){
var g=gArr[i];if(!g)continue;
var id=typeof g==='object'?g.id:g;
if(pr&&id===16)continue;
var nm=Lampa.Utils.capitalizeFirstLetter(typeof g==='object'?g.name:g);
if(nm&&r.indexOf(nm)===-1)r.push(nm);
}
return r;
}
function initIFACE(){
var CL=200;
var PTD=Lampa.Utils.parseToDate;
var TM=Lampa.TMDB,LT=Lampa.Listener;
var A=false;
var IF={},SC={};
var MS=[
':root{--fm-top:0px;--fm-bg:#262829;--fm-blur:none}',
'body.black--style{--fm-bg:#000}',
'body.glass--style{--fm-bg:rgba(0,0,0,.3);--fm-blur:blur(.8em)}',
'body.glass--style-opacity--medium{--fm-bg:rgba(20,20,20,.6);--fm-blur:blur(.5em)}',
'body.glass--style-opacity--blacked{--fm-bg:rgba(20,20,20,.9);--fm-blur:blur(.3em)}',
'body.iface .wrap__left{position:fixed!important;margin-left:0!important;padding-top:0!important;height:auto!important;top:var(--fm-top)!important;left:1em!important;width:auto!important;min-width:15em!important;max-width:32em!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;transform:translate3d(calc(-100% - 2em),0,0)!important;overflow:hidden!important;contain:layout style!important;will-change:transform!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',
'body.iface .wrap__left>.scroll{height:auto!important;max-height:calc(100vh - var(--fm-top) - .5em)!important;overflow:hidden!important}',
'body.iface .wrap__left .scroll--mask{-webkit-mask-image:none!important;mask-image:none!important}',
'body.iface .wrap__left .scroll--mask .scroll__content{padding:0!important}',
'body.iface .wrap__left .menu__list{padding-left:0!important}',
'body.iface .wrap__left .menu__text{white-space:nowrap!important;padding-right:.6em!important}',
'body.iface.menu--open .wrap__left{transform:translate3d(0,0,0)!important}',
'body.iface.menu--open .wrap__content{transform:translate3d(0,0,0)!important}',
'body.iface .wrap__left--hidden{visibility:visible!important}',
'body.iface .settings__content,body.iface .selectbox__content{top:.5em!important;bottom:.5em!important;height:auto!important;max-height:calc(100vh - 1em)!important;border-radius:1em!important;background:var(--fm-bg)!important;border:2px solid rgba(255,255,255,.25)!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;-webkit-backdrop-filter:var(--fm-blur)!important;backdrop-filter:var(--fm-blur)!important}',
'body.iface.settings--open .settings__content,body.iface.selectbox--open .selectbox__content{transform:translate3d(calc(-100% - .5em),0,0)!important}',
'body.iface .settings__head,body.iface .selectbox__head{flex-shrink:0!important}',
'body.iface .settings__body,body.iface .selectbox__body{flex:1 1 auto!important;min-height:0!important;display:flex!important;flex-direction:column!important}',
'body.iface .settings__content .scroll,body.iface .selectbox__content .scroll{flex:1 1 auto!important;min-height:0!important;height:auto!important}',
'body.iface .settings__content .scroll--mask .scroll__content,body.iface .selectbox__content .scroll--mask .scroll__content{padding-bottom:.5em!important}',
'body.iface .modal__content{border:2px solid rgba(255,255,255,.25)!important;border-radius:1em!important}',
'body.iface.black--style .modal__content{background:#000!important}'
].join('');
var CS=[
'body.iface .card[data-list-card]{height:auto!important}',
'body.iface .card[data-list-card] .card__view{margin-bottom:0!important;background:#1a1a1a;border-radius:1em}',
'body.iface .card[data-list-card] .card__title,body.iface .card[data-list-card] .card__age,body.iface .card[data-list-card] .card__promo,body.iface .card[data-list-card] .card-watched,body.iface .card[data-list-card] .card__marker{display:none!important}',
'body.iface .card[data-list-card] .card__icons{top:.5em!important;left:auto!important;right:.5em!important;justify-content:flex-end!important}',
'body.iface .card[data-list-card] .card__icons-inner{background:none!important;border-radius:0!important;flex-direction:column!important}',
'body.iface .card[data-list-card] .card__icons-inner>.card__icon{margin-bottom:.2em}',
'body.iface .card[data-list-card] .card__icon{filter:drop-shadow(0 1px 4px rgba(0,0,0,1)) drop-shadow(0 0 8px rgba(0,0,0,.9))!important}',
'body.iface .card__overlay{position:absolute;left:0;right:0;bottom:0;padding:.3em .3em .15em .3em;background:rgb(40,40,40);border-radius:.5em .5em 1em 1em;box-shadow:0 .1em .2em rgba(0,0,0,.4);z-index:1;pointer-events:none;display:flex;flex-direction:column}',
'body.iface .card__overlay-title{font-size:1.3em;font-weight:600;line-height:1.2;color:#fff;overflow:hidden;margin-bottom:.1em;display:-webkit-box;-webkit-line-clamp:2;line-clamp:2;-webkit-box-orient:vertical;word-break:normal;overflow-wrap:break-word;padding-bottom:.08em}',
'body.iface .card--wide .card__overlay-title{font-size:1.2em;-webkit-line-clamp:1;line-clamp:1}',
'body.iface .card__status-row{display:flex;align-items:baseline;margin-bottom:.1em;line-height:1;overflow:hidden;white-space:nowrap;min-width:0}',
'body.iface .card__status-row:empty{display:none}',
'body.iface .card__status-row .card__status{position:static!important;background:none!important;padding:0!important;font-size:.9em!important;display:flex!important;align-items:baseline!important;pointer-events:none;white-space:nowrap;visibility:visible!important}',
'body.iface .card__status-row .card__status .tvs-icon{font-size:1.1em;margin-right:.2em;flex-shrink:0}',
'body.iface .card__status-row .card__status .tvs-text{font-size:.9em;font-weight:500;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex-shrink:1;min-width:0}',
'body.iface .card__badge{display:flex;flex-wrap:nowrap;align-items:center;line-height:1;width:100%;overflow:hidden}',
'body.iface .card__badge-year{font-size:.9em;line-height:1;color:#aaa;flex-shrink:0}',
'body.iface .card__badge .card__type{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:.4em;color:#aaa;line-height:1;font-size:.9em;position:static!important;background:none!important;padding:0!important;visibility:visible!important}',
'body.iface .card__badge-right{display:flex;align-items:center;flex-shrink:0;margin-left:auto}',
'body.iface .card__badge-right>*+*{margin-left:.4em}',
'body.iface .card__badge-right .card__quality{position:static!important;padding:0!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;border-radius:0!important;visibility:visible!important}',
'body.iface .card__badge-right .card__quality>div{display:inline}',
'body.iface .card__badge-right .card__vote{position:static!important;background:none!important;color:#fff!important;font-size:1.1em!important;line-height:1!important;font-weight:500;padding:0!important;border-radius:0!important;visibility:visible!important}'
].join('');
function C(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
function M(t,i,c){return{text:t,icon:i,color:c};}
function ZP(y){return'Запланировано'+(y?' '+y:'');}
function IFM(){
if(!Lampa.Platform.screen('tv'))return;
if(!document.getElementById('floating-menu-plugin'))document.head.insertAdjacentHTML('beforeend','<style id="floating-menu-plugin">'+MS+'</style>');
var h;
function u(){if(!h||!h.isConnected)h=document.querySelector('.head');var hh=h?h.getBoundingClientRect().height:0;document.documentElement.style.setProperty('--fm-top',hh+'px');}
LT.follow('resize_end',u);
S.listener.follow('change',function(e){if(e.name==='interface_size')u();});
u();
}
function RE(card){
var v=card.querySelector('.card__view');if(!v)return;
var sr=card.querySelector('.card__status-row');var b=card.querySelector('.card__badge');var br=card.querySelector('.card__badge-right');
if(!sr||!b||!br)return;
var st=v.querySelector('.card__status');var tp=v.querySelector('.card__type');
if(st&&st.parentNode===v)sr.appendChild(st);
if(tp&&tp.parentNode===v)b.insertBefore(tp,br);
var q=card.querySelectorAll('.card__quality');var vt=card.querySelectorAll('.card__vote');var d=[],i;
for(i=0;i<q.length;i++)d.push(q[i]);
for(i=0;i<vt.length;i++)d.push(vt[i]);
var cu=br.children;
if(cu.length===d.length){var same=true;for(i=0;i<d.length;i++)if(cu[i]!==d[i]){same=false;break;}if(same)return;}
for(i=0;i<d.length;i++)br.appendChild(d[i]);
}
function PO(card){
if(!A)return;
var v=card.querySelector('.card__view');if(!v||v.querySelector('.card__overlay'))return;
var d=card.card_data||{};
var ov=C('div','card__overlay');var ot=C('div','card__overlay-title');
var sr=C('div','card__status-row');var b=C('div','card__badge');
var yr=((d.release_date||d.first_air_date||d.release_year||'')+'').slice(0,4);
if(yr&&yr!=='0000')b.appendChild(C('span','card__badge-year',yr));
var br=C('div','card__badge-right');b.appendChild(br);
ov.appendChild(ot);ov.appendChild(sr);ov.appendChild(b);v.appendChild(ov);
var te=card.querySelector('.card__title');
var t=d.title||d.name||(te?te.textContent:'')||'';
if(t)ot.textContent=t;else ot.style.display='none';
RE(card);
}
function GL(d){var r=genreList(d,1,true);return r.length?r[0]:'';}
function PL(card){
if(!A||!card.card_data)return;
var ts=card.querySelectorAll('.card__type');
for(var k=0;k<ts.length;k++)if(ts[k].textContent==='TV')ts[k].parentNode.removeChild(ts[k]);
if(card.querySelector('.card__type'))return;
var v=card.querySelector('.card__view');if(!v)return;
var l=GL(card.card_data);if(!l)return;
var el=C('div','card__type',l);
var b=card.querySelector('.card__badge');var br=card.querySelector('.card__badge-right');
if(b&&br)b.insertBefore(el,br);else v.appendChild(el);
}
function DU(ds){if(!ds)return-1;var td=new Date();td.setHours(0,0,0,0);var tm=PTD(ds).getTime();if(isNaN(tm))return-1;return Math.round((tm-td.getTime())/86400000);}
function FDL(ds,px){
if(!ds)return px?'Премьера':null;
var p=ds.split('-');
if(p.length===1&&p[0].length===4)return px+p[0];
if(p.length===2)return px+p[1]+'.'+p[0].slice(2);
var d=DU(ds);
if(d<=0)return px?px+p[2]+'.'+p[1]+'.'+p[0].slice(2):null;
if(d<=30)return px+d+'дн.';
return px+p[2]+'.'+p[1]+'.'+p[0].slice(2);
}
function NES(n){
if(!n||!n.air_date)return'';
var p=n.air_date.split('-');
if(p.length===1&&p[0].length===4)return' | '+p[0];
if(p.length===2)return' | '+p[1]+'.'+p[0].slice(2);
var d=DU(n.air_date);
if(d<0)return'';
if(d<=30)return' | '+d+'дн.';
return' | '+p[2]+'.'+p[1]+'.'+p[0].slice(2);
}
function BET(i){
var l=i.last_episode_to_air,n=i.next_episode_to_air,ss=i.seasons||[];
if(!l&&ss.length){
var td=new Date();td.setHours(0,0,0,0);
var ls=null,k;
for(k=0;k<ss.length;k++){var s=ss[k];if(s.season_number>0&&s.episode_count>0&&s.air_date){var t=PTD(s.air_date).getTime();if(!isNaN(t)&&t<=td.getTime()&&(!ls||s.season_number>ls.season_number))ls=s;}}
if(!ls){for(k=0;k<ss.length;k++){var s2=ss[k];if(s2.season_number>0&&s2.episode_count>0&&(!ls||s2.season_number>ls.season_number))ls=s2;}}
if(ls)l={season_number:ls.season_number,episode_number:ls.episode_count};
}
if(!l)return null;
var cs=l.season_number,at=0;
for(var j=0;j<ss.length;j++){var s3=ss[j];if(s3.season_number>0&&s3.season_number<cs)at+=s3.episode_count;}
at+=l.episode_number;
var sp='S'+cs,ep='E'+at;
if(n){
var te=i.number_of_episodes;
if(n.season_number>cs){sp+='/S'+n.season_number;if(te&&te>at)ep+='/E'+te;}
else if(n.season_number===cs&&te&&te>at){ep+='/E'+te;}
}
return sp+':'+ep+NES(n);
}
function GTV(i){
var n=i.next_episode_to_air,st=i.status,et=BET(i);
var ny=i.first_air_date&&DU(i.first_air_date)>0;
var yr=(i.first_air_date||'').split('-')[0];
if(!et||ny){
if(st==='Returning Series'||(ny&&st==='In Production')){
if(ny&&i.first_air_date)return M(FDL(i.first_air_date,'Премьера '),'✦','#E040FB');
var dl=FDL(i.first_air_date,'');
return M(dl||'Онгоинг','▶','#00E676');
}
if(st==='In Production'){if(!i.first_air_date)return M('В производстве','❱','#E040FB');return M(FDL(i.first_air_date,'Премьера '),'✦','#E040FB');}
if(st==='Planned')return M(ZP(yr),'❱','#E040FB');
if(st==='Ended')return M('Завершён','✔','#FFD740');
if(st==='Canceled')return M('Отменён','✘','#FF5252');
if(st==='Pilot')return M('Пилот','✔','#FFD740');
return null;
}
if(st==='Returning Series'||st==='In Production'){
var nd=(n&&n.air_date)?DU(n.air_date):999;
if(nd>=0&&nd<=8)return M(et,'▶','#00E676');
return M(et,'⏯︎','#40C4FF');
}
if(st==='Ended')return M(et,'✔','#FFD740');
if(st==='Canceled')return M(et,'✘','#FF5252');
if(st==='Pilot')return M('Пилот','✔','#FFD740');
if(st==='Planned')return M(ZP(yr),'❱','#E040FB');
return M(et,'⏯︎','#40C4FF');
}
function GMV(i){
var st=i.status,rd=i.release_date,yr=(rd||'').split('-')[0];
if(st==='Rumored')return M('По слухам'+(yr?' '+yr:''),'❱','#E040FB');
if(st==='Planned')return M(ZP(yr),'❱','#E040FB');
if(st==='In Production'||st==='Post Production'){if(!rd)return M('В производстве','❱','#E040FB');return M(FDL(rd,'Премьера '),'✦','#E040FB');}
if(st==='Canceled')return M('Отменён','✘','#FF5252');
return null;
}
function RSL(ce,li){
var ve=ce.querySelector('.card__view');if(!ve)return;
var l=C('div','card__status');
var ic=C('span','tvs-icon');ic.style.color=li.color;ic.textContent=li.icon;
var tx=C('span','tvs-text',li.text);
l.appendChild(ic);l.appendChild(tx);
var sr=ce.querySelector('.card__status-row');
if(sr)sr.appendChild(l);else ve.appendChild(l);
}
function AL(ce,li,ei){if(!A||ce._tvsDone)return;ce._tvsDone=true;if(!ce.card_data||ce.card_data.id!==ei)return;if(!li||!li.text)return;RSL(ce,li);}
function LCS(ce,d){
if(!A||ce._tvsDone)return;
if(d.known_for_department!==undefined||(d.profile_path&&!d.poster_path&&!d.backdrop_path)){ce._tvsDone=true;return;}
var isTV=!!(d.original_name||d.first_air_date);
if(!(isTV||d.release_date||d.original_title)){ce._tvsDone=true;return;}
var ck=(isTV?'tv':'movie')+'_'+d.id;
if(Object.prototype.hasOwnProperty.call(SC,ck)){AL(ce,SC[ck],d.id);return;}
if(IF[ck]){IF[ck].push(ce);return;}
IF[ck]=[ce];
var NC=new Lampa.Reguest();
NC.silent(
TM.api((isTV?'tv/':'movie/')+d.id+'?api_key='+TM.key()),
function(resp){
var q=IF[ck]||[];delete IF[ck];
var li=(resp&&resp.id)?(isTV?GTV(resp):GMV(resp)):null;
if(Object.keys(SC).length>CL)SC={};
SC[ck]=li;
for(var i=0;i<q.length;i++)AL(q[i],li,d.id);
},
function(){var q=IF[ck]||[];delete IF[ck];for(var i=0;i<q.length;i++)q[i]._tvsDone=true;},
false,{cache:{life:1440},timeout:10000}
);
}
function OCV(){this.removeEventListener('visible',OCV);if(!A||this._tvsDone)return;if(this.card_data)LCS(this,this.card_data);}
function HC(card){
if(!A||card._tvsAttached)return;
card._tvsAttached=true;
if(!card.getAttribute('data-list-card')){card.setAttribute('data-list-card','1');PO(card);}
PL(card);
if(card.called_visible){if(card.card_data)LCS(card,card.card_data);}
else card.addEventListener('visible',OCV);
}
function FPC(node){
var el=node.parentNode;
while(el&&el!==document.body){if(el.classList&&el.classList.contains('card'))return el;el=el.parentNode;}
return null;
}
function PN(node){
if(node.nodeType!==1||!node.isConnected)return;
if(node.classList&&node.classList.contains('card'))HC(node);
else{
var pc=FPC(node);
if(pc&&!(node.parentNode&&node.parentNode.classList&&node.parentNode.classList.contains('card__badge-right')))RE(pc);
}
if(node.querySelectorAll){var cs=node.querySelectorAll('.card');for(var i=0;i<cs.length;i++)HC(cs[i]);}
}
function ICARDS(){
if(!A)return;
var cs=document.querySelectorAll('.card');
for(var i=0;i<cs.length;i++)HC(cs[i]);
}
function DCARDS(){
A=false;IF={};SC={};
document.body.classList.remove('iface');
var sc=document.getElementById('floating-cards-plugin');if(sc)sc.parentNode.removeChild(sc);
var sm=document.getElementById('floating-menu-plugin');if(sm)sm.parentNode.removeChild(sm);
document.documentElement.style.removeProperty('--fm-top');
var ov=document.querySelectorAll('.card__overlay');for(var i=0;i<ov.length;i++)ov[i].parentNode.removeChild(ov[i]);
var lst=document.querySelectorAll('.card[data-list-card]');for(var j=0;j<lst.length;j++)lst[j].removeAttribute('data-list-card');
}
function START(){
if(A)return;
A=true;
document.body.classList.add('iface');
if(!document.getElementById('floating-cards-plugin'))document.head.insertAdjacentHTML('beforeend','<style id="floating-cards-plugin">'+CS+'</style>');
IFM();
HOOKS.cards.push({fn:PN,forAll:true});
ICARDS();
}
LT.follow('app',function(e){if(e.type==='destroy')DCARDS();});
START();
}

// === QUAL ===
function initQUAL(){
var SV=['http://jac.red','https://jr.maxvol.pro'];
var R_TS=/\b(tsrip|ts|telesync|telecine|cam|camrip|workprint|wp|scr|screener|dvdscr|dcprip)\b|звук\s*с\s*ts|sound\s*ts|audio\s*ts|dub\s*ts/i;
var R_4K=/\b(2160p|2160р|4k|uhd|4к)\b/i;
var R_HD=/\b(1080p|1080р|720p|720р|blu\-ray|bdrip|bdremux|web\-dl|webdl|web\-dlrip|webrip|hdtv|hdtvrip|hddvd|hddvdrip|fullhd|fhd|hd|hdrip)\b/i;
var N=new Lampa.Reguest();
var QC={},QCS=0;
function GQ(t){
if(!t)return null;
if(R_TS.test(t))return'TS';
if(R_4K.test(t))return'4K';
if(R_HD.test(t))return'HD';
return null;
}
function SQ(k,v){if(QCS>200){QC={};QCS=0;}QC[k]=v;QCS++;}
function FQ(d,cb){
var k=d.id;
if(k&&QC[k]!==undefined)return cb(QC[k]);
var ti=d.title||d.name;
var ty=parseInt((d.release_date||d.first_air_date||'').substring(0,4))||null;
var i=0,ts=[];
function dn(){
if(!ts.length){if(k)SQ(k,null);return cb(null);}
var tsc=0,h4=false,hd=false;
for(var a=0;a<ts.length;a++){var q=GQ(ts[a]);if(q==='TS')tsc++;else if(q==='4K')h4=true;else if(q==='HD')hd=true;}
var r=tsc/ts.length>=0.5?'TS':h4?'4K':hd?'HD':null;
if(k)SQ(k,r);
cb(r);
}
function nx(){
if(i>=SV.length)return dn();
var u=SV[i]+'/api/v2.0/indexers/all/results?apikey=&Query='+encodeURIComponent(ti)+(ty?'&year='+ty:'');
N.silent(u,function(res){
var rs=(res&&res.Results)||[];
for(var a=0;a<rs.length;a++){
var r=rs[a];
var y=parseInt((r.info&&r.info.released)||r.year);
var inT=!ty||(r.Title&&(r.Title.indexOf(ty+'')!==-1||r.Title.indexOf((ty-1)+'')!==-1||r.Title.indexOf((ty+1)+'')!==-1));
if((y&&Math.abs(y-ty)<=1)||(!y&&inT))ts.push(r.Title);
}
i++;nx();
},function(){i++;nx();});
}
nx();
}
function MB(q,c){
var b=document.createElement('div');b.className=c;
var n=document.createElement('div');n.textContent=q;
b.appendChild(n);return b;
}
function UC(c,q){
var v=c.querySelector('.card__view');if(!v)return;
var e=c.querySelector('.card__quality');
if(e){var n=e.querySelector('div');if(n)n.textContent=q;return;}
var b=MB(q,'card__quality');
var bi=v.querySelector('.card__bottom-info');
if(bi)bi.insertBefore(b,bi.firstChild);else v.appendChild(b);
}
function PCQ(c){var d=c.card_data;if(!d||!d.id)return;FQ(d,function(q){if(!q)return;UC(c,q);});}
function OC(c){if(!c.card_data||!c.card_data.id||c.dataset.qlty)return;c.dataset.qlty='1';if(GIO)GIO.observe(c);else PCQ(c);}
HOOKS.cards.push({fn:OC,forAll:false});
HOOKS.intersect.push(PCQ);
HOOKS.full.push(function(e){
if(!e.data||!e.data.movie||!e.object||!e.object.activity)return;
FQ(e.data.movie,function(q){
if(!q)return;
var c=e.object.activity.render().find('.full-start-new__rate-line, .full-start__rate-line, .full-start__tags');
if(!c.length)return;
c.find('.tag--quality').remove();
c[0].appendChild(MB(q,'full-start__tag tag--quality'));
});
});
[].forEach.call(document.querySelectorAll('.card'),OC);
}

// === KPR ===
function initKPR(){
var CS1=15*864e5,CE=864e5,CSRC=108e5;
var AK='14342b35-714b-449d-bf10-30d0d9ac22e6';
var N=new Lampa.Reguest();
var RC=S.cache('kp_rating',500,{});
document.head.insertAdjacentHTML('beforeend','<style>.card__vote{display:flex!important;align-items:center!important}.card__vote .source--name{width:.85em;height:1.1em;background-repeat:no-repeat;background-position:center;background-size:contain;margin-left:.2em;flex-shrink:0;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath fill=\'white\' d=\'M12.049 0C5.45 0 .104 5.373.104 12S5.45 24 12.049 24c3.928 0 7.414-1.904 9.592-4.844l-9.803-5.174l6.256 6.418h-3.559l-4.373-6.086V20.4h-2.89V3.6h2.89v6.095L14.535 3.6h3.559l-6.422 6.627l9.98-5.368C19.476 1.911 15.984 0 12.05 0zm10.924 7.133l-9.994 4.027l10.917-.713a12 12 0 0 0-.923-3.314m-10.065 5.68l10.065 4.054c.458-1.036.774-2.149.923-3.314z\'/%3E%3C/svg%3E")}</style>');
function GC(id,t){var k=t==='search'?'search_'+id:id;var it=RC[k];if(!it)return null;var ttl=t==='search'?CSRC:it.kp===0?CE:CS1;return Date.now()-it.timestamp<ttl?it:null;}
function SC1(id,d,t){var k=t==='search'?'search_'+id:id;RC[k]=Object.assign({},d,{timestamp:Date.now()});S.set('kp_rating',RC);}
function SFR(kp,tm,r){$('.wait_rating',r).remove();if(kp>0)$('.rate--kp',r).removeClass('hide').find('> div').eq(0).text(kp.toFixed(1));if(tm>0)$('.rate--tmdb',r).removeClass('hide').find('> div').eq(0).text(tm.toFixed(1));}
function UCV(card,kp,tm){
var el=card.querySelector('.card__vote');
if(!el){el=document.createElement('div');el.className='card__vote';var v=card.querySelector('.card__view');if(v)v.appendChild(el);}
var rt=kp>0?kp:tm;
if(rt>0){el.innerHTML='<span style="display:flex;align-items:center">'+rt.toFixed(1)+(kp>0?'<span class="source--name"></span>':'')+'</span>';el.style.display='';}
else el.style.display='none';
}
function FFKA(id,card,cb){
var tm=card.vote_average||0;
N.silent('https://kinopoiskapiunofficial.tech/api/v2.2/films/'+id,function(d){var kp=d.ratingKinopoisk||0;SC1(card.id,{kp:kp,tmdb:tm});cb(kp,tm);},function(){SC1(card.id,{kp:0,tmdb:tm});cb(0,tm);},false,{timeout:3000,headers:{'X-API-KEY':AK}});
}
function GRBI(id,card,cb){
var tm=card.vote_average||0;
N.silent('https://rating.kinopoisk.ru/'+id+'.xml',function(s){
if(s&&s.indexOf('<rating>')!==-1){try{var kp=parseFloat($($.parseXML(s)).find('kp_rating').text())||0;if(kp>0){SC1(card.id,{kp:kp,tmdb:tm});cb(kp,tm);return;}}catch(e){}}
FFKA(id,card,cb);
},function(){FFKA(id,card,cb);},false,{timeout:1000,dataType:'text'});
}
function FR(card,cb){
var c=GC(card.id);if(c){cb(c.kp,c.tmdb);return;}
var sc=GC(card.id,'search');if(sc){GRBI(sc.kp_id,card,cb);return;}
var yr=parseInt((card.release_date||card.first_air_date||'').slice(0,4))||null;
var ti=card.title||card.name;
var tm=card.vote_average||0;
var pe=function(){SC1(card.id,{kp:0,tmdb:tm});cb(0,tm);};
function sbt(){
var q=(ti||'').toLowerCase().replace(/[^\wа-яё\s]/gi,' ').replace(/\s+/g,' ').trim();
N.silent('https://kinopoiskapiunofficial.tech/api/v2.1/films/search-by-keyword?keyword='+encodeURIComponent(q),function(j){
if(!j.films||!j.films.length){pe();return;}
var fs=j.films,b=null;
if(yr){b=fs.find(function(f){return parseInt((f.year||'').slice(0,4))===yr;});if(!b)b=fs.find(function(f){var y=parseInt((f.year||'').slice(0,4));return y&&y>yr-3&&y<yr+3;});}
b=b||fs[0];
if(b){SC1(card.id,{kp_id:b.filmId},'search');GRBI(b.filmId,card,cb);}else pe();
},pe,false,{timeout:5000,headers:{'X-API-KEY':AK}});
}
if(card.imdb_id){
N.silent('https://kinopoiskapiunofficial.tech/api/v2.2/films?imdbId='+encodeURIComponent(card.imdb_id),function(d){
var f=d.items&&d.items[0];
var id=(f&&(f.kinopoiskId||f.filmId))||d.kinopoiskId||d.filmId;
if(id){SC1(card.id,{kp_id:id},'search');GRBI(id,card,cb);}else sbt();
},sbt,false,{timeout:5000,headers:{'X-API-KEY':AK}});
}else sbt();
}
function PCR(card){if(!card||!card.card_data)return;FR(card.card_data,function(kp,tm){UCV(card,kp,tm);});}
function OC(card){if(!card.card_data||!card.card_data.id||card.dataset.kp)return;var d=card.card_data;if(!d.release_date&&!d.first_air_date)return;card.dataset.kp='true';if(GIO)GIO.observe(card);else PCR(card);}
HOOKS.cards.push({fn:OC,forAll:false});
HOOKS.intersect.push(PCR);
HOOKS.full.push(function(e){
if(!e.data||!e.data.movie||!e.object||!e.object.activity)return;
var card=e.data.movie;
if(!card.release_date&&!card.first_air_date)return;
var r=e.object.activity.render();
var c=GC(card.id);
if(c){SFR(c.kp,c.tmdb,r);return;}
if($('.rate--kp',r).hasClass('hide')&&!$('.wait_rating',r).length){
$('.info__rate',r).after('<div style="width:2em;margin-top:1em;margin-right:1em" class="wait_rating"><div class="broadcast__scan"><div></div></div></div>');
FR(card,function(kp,tm){SFR(kp,tm,r);});
}
});
[].forEach.call(document.querySelectorAll('.card'),OC);
}

// === RUS ===
function initRUS(){
var N=new Lampa.Reguest();
var M_='discover/movie?with_original_language=ru&',T_='discover/tv?with_original_language=ru&';
var BU=function(q){return Lampa.TMDB.api(q+'&api_key='+Lampa.TMDB.key()+'&language=ru');};
var SP=function(a,b){return(b.popularity||0)-(a.popularity||0);};
var SD=function(a,b){return(b.release_date||b.first_air_date||'').localeCompare(a.release_date||a.first_air_date||'');};
var LD=function(qs,ti,cb,sf){
qs=Array.isArray(qs)?qs:[qs];
var rs=[],dn=0;
var on=function(){if(++dn<qs.length)return;if(sf)rs.sort(sf);cb(Lampa.Utils.addSource({results:rs.slice(0,20),title:ti,source:'tmdb',total_pages:2,params:{card:{card_small:true}}},'tmdb'));};
qs.forEach(function(q){N.silent(BU(q),function(j){rs=rs.concat(j.results||[]);on();},on,false,{cache:{life:1440}});});
};
function GD(){
var t=new Date();
var p=function(n){return(n<10?'0':'')+n;};
var f=function(d){return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());};
var m=new Date(t);m.setMonth(m.getMonth()-1);
var y=new Date(t);y.setFullYear(y.getFullYear()-1);
return{now:f(t),month:f(m),year:f(y)};
}
function GQ(){
var d=GD();
return{
nowPlaying:[M_+'with_runtime.gte=71&primary_release_date.gte='+d.month+'&primary_release_date.lte='+d.now+'&sort_by=popularity.desc&page=1',T_+'first_air_date.gte='+d.month+'&first_air_date.lte='+d.now+'&sort_by=popularity.desc&page=1'],
yearlyPopular:[M_+'with_runtime.gte=71&primary_release_date.gte='+d.year+'&primary_release_date.lte='+d.now+'&sort_by=popularity.desc&page=1',T_+'first_air_date.gte='+d.year+'&first_air_date.lte='+d.now+'&sort_by=popularity.desc&page=1'],
movies:M_+'with_runtime.gte=71&without_genres=16,99&primary_release_date.lte='+d.now+'&sort_by=primary_release_date.desc',
series:T_+'without_genres=16,10764,10767,99&first_air_date.lte='+d.now+'&sort_by=first_air_date.desc',
cartoons:M_+'with_genres=16&with_runtime.gte=70&primary_release_date.lte='+d.now+'&sort_by=primary_release_date.desc',
cartoonSeries:T_+'with_genres=16&first_air_date.lte='+d.now+'&sort_by=first_air_date.desc',
reality:T_+'with_genres=10764&first_air_date.lte='+d.now+'&sort_by=first_air_date.desc',
talkShows:T_+'with_genres=10767&first_air_date.lte='+d.now+'&sort_by=first_air_date.desc',
documentary:[M_+'with_genres=99&primary_release_date.lte='+d.now+'&sort_by=primary_release_date.desc&page=1',T_+'with_genres=99&first_air_date.lte='+d.now+'&sort_by=first_air_date.desc&page=1']
};
}
Lampa.Component.add('russian_category',function(params){
var comp=Lampa.Maker.make('Main',params);
var Q=GQ();
var IT=[
{q:Q.nowPlaying,t:'Сейчас смотрят',c:'russian_now_full',s:SP},
{q:Q.yearlyPopular,t:'Популярное за год',c:'russian_year_full',s:SP},
{q:Q.movies,t:'Русские фильмы',c:'category_full',u:Q.movies,s:SD},
{q:Q.series,t:'Русские сериалы',c:'category_full',u:Q.series,s:SD},
{q:Q.cartoons,t:'Русские мультфильмы',c:'category_full',u:Q.cartoons,s:SD},
{q:Q.cartoonSeries,t:'Русские мультсериалы',c:'category_full',u:Q.cartoonSeries,s:SD},
{q:Q.reality,t:'Русские реалити-шоу',c:'category_full',u:Q.reality,s:SD},
{q:Q.talkShows,t:'Русские ток-шоу',c:'category_full',u:Q.talkShows,s:SD},
{q:Q.documentary,t:'Русские документальные',c:'russian_documentary_full',s:SD}
];
var SEC=IT.map(function(it){return function(cb){LD(it.q,it.t,cb,it.s);};});
var RT={};
IT.forEach(function(it){RT[it.t]={c:it.c,u:it.u||''};});
comp.use({
onCreate:function(){this.activity.loader(true);Lampa.Api.partNext(SEC,2,function(d){this.build(d);this.activity.loader(false);this.activity.toggle();}.bind(this),function(){this.empty();this.activity.loader(false);}.bind(this));},
onNext:function(rs,rj){if(SEC.some(function(s){return typeof s==='function';}))Lampa.Api.partNext(SEC,2,rs,rj);else rj();},
onInstance:function(item,id){
item.use({
onMore:function(){var r=RT[id.title];if(r)Lampa.Activity.push({url:r.u,title:id.title,component:r.c,page:1,source:'tmdb'});},
onInstance:function(c,cd){c.use({onEnter:function(){Lampa.Router.call('full',cd);},onFocus:function(){Lampa.Background.change(Lampa.Utils.cardImgBackground(cd));}});}
});
}
});
return comp;
});
var FM={now:['nowPlaying',SP],year:['yearlyPopular',SP],documentary:['documentary',SD]};
['now','year','documentary'].forEach(function(type){
Lampa.Component.add('russian_'+type+'_full',function(params){
var comp=Lampa.Maker.make('Category',params);
var pc={};
var Q=GQ();
var qs=Q[FM[type][0]];
var sf=FM[type][1];
var LP=function(pn,cb){
if(pc[pn])return cb(pc[pn]);
var ap=Math.ceil(pn/2);
var rs=[],dn=0;
var on=function(){if(++dn<2)return;var d={results:rs.sort(sf),total_pages:500,source:'tmdb'};pc[pn]=d;cb(d);};
[0,1].forEach(function(i){N.silent(BU(qs[i].replace(/page=1/,'page='+ap)),function(j){rs=rs.concat(j.results||[]);on();},on,false,{cache:{life:1440}});});
};
comp.use({
onCreate:function(){this.activity.loader(true);LP(params.page||1,function(d){this.build(d);this.render().find('.category-full').addClass('cols--6');this.activity.loader(false);this.activity.toggle();}.bind(this));},
onNext:function(rs){params.page=(params.page||1)+1;LP(params.page,rs);},
onInstance:function(c,cd){c.use({onEnter:function(){Lampa.Router.call('full',cd);},onFocus:function(){Lampa.Background.change(Lampa.Utils.cardImgBackground(cd));}});}
});
return comp;
});
});
var SM='<svg width="36" height="36" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
Lampa.Menu.addButton(SM,'Русское',function(){Lampa.Activity.push({url:'',title:'Русский контент',component:'russian_category',page:1});});
}

// === SWITCH TORRSERVER (всегда) ===
function initTORR(){
var R=new Lampa.Reguest();
document.head.insertAdjacentHTML('beforeend','<style>.head__action.switch-server.focus img,.head__action.switch-server.hover img{-webkit-filter:brightness(.3);filter:brightness(.3)}</style>');
var F=function(){NS('TorrServer недоступен');};
var SS=function(){
R.silent('http://185.87.48.42:8090/random_torr',function(r){
var ip=(r||'').trim();
if(ip){var u='http://'+ip+':8090';S.set('torrserver_url_two',u);NS('TorrServer изменён '+u);}
else F();
},F,false,{timeout:5000,dataType:'text'});
};
if(!S.field('internal_torrclient')||S.get('torrserver_use_link')!=='two')return;
var b=Lampa.Head.addIcon('<img src="./img/icons/settings/server.svg" />',SS).addClass('switch-server');
Lampa.Listener.follow('activity',function(e){
if(e.type!=='start')return;
var t=e.component==='torrents';
b.toggle(t);
if(t)SS();
});
var a=Lampa.Activity.active();
b.toggle(a&&a.component==='torrents');
}

// === START ALL ===
function startAll(){
setupObservers();
initManager();
for(var i=0;i<PL.length;i++){
var p=PL[i];
if(!p.inl)continue;
if(!en(pk(p)))continue;
if(p.inl==='fc')initFC();
else if(p.inl==='iface')initIFACE();
else if(p.inl==='qual')initQUAL();
else if(p.inl==='kpr')initKPR();
else if(p.inl==='rus')initRUS();
}
initTORR();
}
if(window.appready)startAll();
else Lampa.Listener.follow('app',function(e){if(e.type==='ready')startAll();});
})();

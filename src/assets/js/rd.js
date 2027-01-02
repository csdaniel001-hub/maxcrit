/* MaxCrit page script (2026-12-29): countdowns, copy buttons, filters, homepage slider, sidebar boxes, ads, menu and cookie consent */
(function(){
'use strict';
var DAY=864e5,M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function all(s,r){return[].slice.call((r||document).querySelectorAll(s));}
function one(s,r){return(r||document).querySelector(s);}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function left(ms){var m=Math.floor(ms/6e4),h=Math.floor(m/60);return h>=24?Math.floor(h/24)+'d '+h%24+'h':h>0?h+'h '+m%60+'m':m+'m';}
function days(ms){var d=Math.floor(ms/DAY);return d>1?d+' days':d===1?'1 day':left(ms);}
function date(d){d=new Date(d);return M[d.getUTCMonth()]+' '+d.getUTCDate();}

/* anything with a clock */
function tick(){var now=Date.now();
all('.rcs').forEach(function(s){var d=new Date(+now-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),n=0;all('li',s).forEach(function(li){if(li.dataset.day<d)li.remove();else li.classList.toggle('x',++n>8);});});
all('.ev').forEach(function(s){var n=0,mx=+s.dataset.max;all('li',s).forEach(function(li){var ms=Date.parse(li.dataset.end)-now,ok=ms>0&&n<mx;li.hidden=!ok;if(!ok)return;n++;one('[data-cd]',li).textContent=left(ms);li.classList.toggle('hot',ms<DAY);});s.hidden=!n;});
all('.cdx').forEach(function(s){var n=0,mx=innerWidth<=600?5:8;all('li',s).forEach(function(li){var ms=Date.parse(li.dataset.end)-now,ok=ms>0&&n<mx;li.hidden=!ok;if(!ok)return;n++;var t=one('time',li);t.textContent=left(ms);t.classList.toggle('hot',ms<DAY);});s.hidden=!n;});
all('.td ul[data-max]').forEach(function(u){var n=0,mx=+u.dataset.max;all('li',u).forEach(function(li){var ms=Date.parse(li.dataset.end)-now,ok=ms>0&&n<mx;li.hidden=!ok;if(!ok)return;n++;if(!('keep' in li.dataset)){var t=one('time',li);t.textContent=left(ms);t.classList.toggle('hot',ms<DAY);}});});}
tick();setInterval(tick,30000);
all('time[data-rel]').forEach(function(t){var d=(Date.now()-new Date(t.getAttribute('datetime')))/6e4;if(isNaN(d)||d<0)return;if(d<60)t.textContent=Math.max(1,Math.round(d))+' min ago';else if(d<1440)t.textContent=Math.round(d/60)+' h ago';else if(d<2880)t.textContent='Yesterday';});
/* gacha banner timeline: same maths as the bannerLine filter in eleventy.config.js */
(function(){var s=one('.tml');if(!s)return;var N=37.5,now=new Date(),s0=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()-((now.getUTCDay()+6)%7)),n=0;
all('.twk span',s).forEach(function(e,k){var a=s0+7*k*DAY,b=a+6*DAY;e.textContent=k===0?'This week':k===1?'Next week':k===5?date(a).slice(0,3):s.closest('.hm')?date(a):date(a)+' to '+(new Date(a).getUTCMonth()===new Date(b).getUTCMonth()?new Date(b).getUTCDate():date(b));});
all('li[data-end]',s).forEach(function(li){var end=Date.parse(li.dataset.end),op=li.dataset.open?Date.parse(li.dataset.open):0,wait=op>+now,i=one('time i',li);li.hidden=end<=+now;if(li.hidden)return;n++;var a=wait?Math.max(0,(op-s0)/DAY/N*100):0;li.style.setProperty('--a',a.toFixed(2)+'%');li.style.setProperty('--w',Math.max(4,Math.min(35.2,(end-s0)/DAY)/N*100-a).toFixed(2)+'%');one('.br',li).classList.toggle('ft',wait);i.textContent=wait?'opens '+date(op):days(end-now)+' left';});s.hidden=!n;})();

/* copy buttons: codes and page link */
function copy(b,text,put,done){function ok(m){put(m);b.classList.add('ok');clearTimeout(b._t);b._t=setTimeout(function(){put(done);b.classList.remove('ok');},1500);}
function old(){var t=el('textarea');t.value=text;t.setAttribute('readonly','');t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();var y=false;try{y=document.execCommand('copy');}catch(e){}t.remove();ok(y?'Copied':'Press and hold');}
if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(function(){ok('Copied');},old);else old();}
document.addEventListener('click',function(e){var b=e.target.closest('.cb,.cpb,.js-copy');if(!b)return;var s=one('span',b)||b;copy(b,b.dataset.c||location.href.split('#')[0],function(x){s.textContent=x;},b.dataset.c||'Copy link');});

/* story grids: genre tabs, game icons, load more. The first visible story leads the grid */
var grids={},ready=false;
function grid(id){if(grids[id])return grids[id];var o=document.getElementById(id);if(!o)return null;var li=all(':scope>li',o),g={f:'all',k:'s',show:+o.dataset.show||1e4,step:0};g.first=g.show;g.more=one('[data-more="'+id+'"]');
g.paint=function(){var n=0,t=0;li.forEach(function(x){var ok=g.f==='all'||x.dataset[g.k]===g.f;if(ok)t++;var v=ok&&n<g.show;x.hidden=!v;if(!o.classList.contains('flat'))x.classList.toggle('lead',v&&n===0);if(v)n++;});if(g.more)g.more.hidden=n>=t;if(ready)hug();};return grids[id]=g;}
all('.tabs[data-for],.fi[data-for]').forEach(function(t){var g=grid(t.dataset.for);if(!g)return;t.hidden=false;var ic=t.classList.contains('fi');all('button',t).forEach(function(b){b.addEventListener('click',function(){all('button',t).forEach(function(x){if(ic)x.setAttribute('aria-pressed',x===b);else x.classList.toggle('on',x===b);});g.k=ic?'g':'s';g.f=(ic?b.dataset.g:b.dataset.f)||'all';g.show=g.first;g.paint();});});});
/* new guides: rows wrapped out of the box are not reachable by keyboard */
var ngl=one('.ng-l');if(ngl&&window.ResizeObserver)new ResizeObserver(function(){var w=matchMedia('(min-width:1001px)').matches;all('li',ngl).forEach(function(l){l.style.visibility=w&&l.offsetLeft-ngl.offsetLeft>20?'hidden':'';});}).observe(ngl);
all('[data-more]').forEach(function(b){var g=grid(b.dataset.more);if(!g)return;g.paint();b.addEventListener('click',function(){g.show+=+b.dataset.step;g.paint();});});

/* text cut into a picture: the box is exactly as wide as its longest line, so no empty corner is left */
function hug(){all('.cl,.lead .nt,.td-t,.gy-w b,.gw h2').forEach(function(e){e.style.width='';e.classList.remove('wide');var s=getComputedStyle(e);if(!e.offsetWidth||s.position!=='absolute')return;var r=document.createRange(),L=1e9,R=0,w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode())){if(!n.nodeValue.trim())continue;r.selectNodeContents(n);[].forEach.call(r.getClientRects(),function(q){L=Math.min(L,q.left);R=Math.max(R,q.right);});}if(R>L){var w2=Math.ceil(R-L+parseFloat(s.paddingLeft)+parseFloat(s.paddingRight))+1,p=e.offsetParent;/* a leftover strip of picture that is taller than wide looks odd: take the full width then */if(e.matches('.cl,.nt,.td-t')&&p&&p.clientWidth-w2<e.offsetHeight*1.7)e.classList.add('wide');else e.style.width=w2+'px';}});}
hug();var ht;addEventListener('resize',function(){clearTimeout(ht);ht=setTimeout(hug,120);});if(document.fonts)document.fonts.ready.then(hug);
/* homepage: news slider and games to try */
all('.gw').forEach(function(w){var s=all('.gw-s',w),b=all('.gw-f button',w),i=0,over=false,seen=true;function load(k){var a=one('.gw-a',s[k%s.length]);if(a&&a.dataset.src){if(a.dataset.srcset)a.srcset=a.dataset.srcset;a.src=a.dataset.src;delete a.dataset.src;}}
function fit(){if(innerWidth>760)return;var m=0;s.forEach(function(x){var t=one('.gw-t',x);m=Math.max(m,t.offsetTop+t.offsetHeight);});one('.gw-v',w).style.setProperty('--vh',m+'px');}
function go(k){load(k);i=k;s.forEach(function(x,j){x.classList.toggle('on',j===k);x.inert=j!==k;});b.forEach(function(x,j){x.setAttribute('aria-pressed',j===k);});setTimeout(function(){load(k+1);},2500);}
function run(){w.classList.toggle('off',over||!seen||document.hidden||!!one(':focus-visible',w));}
b.forEach(function(x,k){x.addEventListener('click',function(){go(k);});x.addEventListener('pointerenter',function(){load(k);});one('.g',x).addEventListener('animationend',function(){var k2=(i+1)%s.length,a=one('.gw-a',s[k2]);load(k2);if(a.complete&&a.naturalWidth)go(k2);else a.addEventListener('load',function(){setTimeout(function(){go(k2);},80);},{once:true});});});
s.forEach(function(x,j){x.inert=j!==0;});
all('.gw-b a',w).forEach(function(x){x.addEventListener('pointerenter',function(e){over=e.pointerType==='mouse';run();});x.addEventListener('pointerleave',function(){over=false;run();});});
var tx=0;w.addEventListener('touchstart',function(e){tx=e.changedTouches[0].clientX;},{passive:true});w.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)go((i+(d<0?1:s.length-1))%s.length);},{passive:true});
w.addEventListener('focusin',run);w.addEventListener('focusout',function(){setTimeout(run,0);});document.addEventListener('visibilitychange',run);
if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen)load(i+1);run();},{threshold:.25}).observe(w);
fit();addEventListener('resize',fit);if(document.fonts)document.fonts.ready.then(fit);addEventListener('load',function(){setTimeout(function(){if(w.classList.contains('nw'))load(1);},1500);});});
ready=true;
/* homepage: player hub tabs */
(function(){var T=all('.hub [role=tab]');T.forEach(function(b,k){b.tabIndex=k?-1:0;b.addEventListener('click',function(){T.forEach(function(o){var y=o===b;o.setAttribute('aria-selected',y);o.tabIndex=y?0:-1;document.getElementById(o.getAttribute('aria-controls')).hidden=!y;});});b.addEventListener('keydown',function(e){var d=/ArrowRight|ArrowDown/.test(e.key)?1:/ArrowLeft|ArrowUp/.test(e.key)?-1:0;if(d){e.preventDefault();var n=T[(k+d+T.length)%T.length];n.focus();n.click();}});});})();
/* homepage: find your game */
(function(){var q=one('[data-games]');if(!q)return;var g=one('.gg'),z=one('.gg-0'),old=g.innerHTML,L=null;
function norm(x){return x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function get(){if(!L){L=[];fetch(q.dataset.games).then(function(r){return r.json();}).then(function(j){L=j;run();}).catch(function(){});}}
function run(){var v=norm(q.value.trim());if(!v){g.innerHTML=old;z.hidden=true;return;}if(!L||!L.length)return;var h=L.filter(function(x){return norm(x[1]).indexOf(v)>-1;}).slice(0,16);g.textContent='';h.forEach(function(x){var a=el('a'),m=new Image(84,84);a.href='games/'+x[0];m.alt='';m.src='assets/img/icons/'+x[0]+'.webp';a.appendChild(m);a.appendChild(el('span','',x[1]));g.appendChild(a);});z.hidden=h.length>0;}
q.addEventListener('focus',get);q.addEventListener('input',function(){get();run();});})();
/* homepage: games to try, the dashes change the pick */
(function(){var w=one('.sn');if(!w)return;var tb=all('.sn-n button',w),gr=all('.sn-g',w),g=0,k=0;
function load(a,c){var s=all('.sn-s',gr[(a+gr.length)%gr.length]),m=s.length&&one('.sn-i',s[(c+s.length)%s.length]);if(m&&m.dataset.src){if(m.dataset.srcset)m.srcset=m.dataset.srcset;m.src=m.dataset.src;delete m.dataset.src;}}
function cards(a){all('.sn-r img[data-src]',gr[a]).forEach(function(m){m.src=m.dataset.src;delete m.dataset.src;});}
function show(a,c){g=a;cards(a);var s=all('.sn-s',gr[g]),b=all('.sn-r button',gr[g]);k=(c+s.length)%s.length;load(g,k);load(g,k+1);gr.forEach(function(x,n){x.classList.toggle('on',n===g);});tb.forEach(function(x,n){x.setAttribute('aria-selected',n===g);x.tabIndex=n===g?0:-1;});s.forEach(function(x,n){x.classList.toggle('on',n===k);});b.forEach(function(x,n){x.setAttribute('aria-pressed',n===k);});}
tb.forEach(function(x,n){x.addEventListener('pointerenter',function(){load(n,0);cards(n);});x.addEventListener('click',function(){show(n,0);var p=x.parentNode;p.scrollTo({left:x.offsetLeft-(p.clientWidth-x.offsetWidth)/2,behavior:'smooth'});});x.addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();var q=(n+d+tb.length)%tb.length;show(q,0);tb[q].focus();});});
gr.forEach(function(x,n){all('.sn-r button',x).forEach(function(b,c){b.addEventListener('pointerenter',function(){load(n,c);});b.addEventListener('click',function(){show(n,c);});});});
all('.sn-d button',w).forEach(function(b){b.addEventListener('click',function(){show(g,k+(+b.dataset.go));});});
var x0=0;w.addEventListener('touchstart',function(e){x0=e.target.closest('.sn-a')?e.changedTouches[0].clientX:0;},{passive:true});w.addEventListener('touchend',function(e){var d=x0&&e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)show(g,k+(d<0?1:-1));},{passive:true});})();
/* homepage: don't miss */
(function(){var b=document.getElementById('dmMore');if(!b)return;var box=one('.nl'),L=null;
function put(){var have={};all('#gzAll>li:not([hidden]) a,.nw a,.td a,.dz a').forEach(function(a){have[a.getAttribute('href').replace(/\.html$/,'').replace(/^\//,'')]=1;});var n=0,f=null;while(L.length&&n<10){var x=L.shift();if(have[x.u])continue;n++;var a=el('a','nr'),p=new Image(308,174),t=el('span','nr-t'),s=el('small');a.href=x.u;p.className='nr-p';p.alt='';p.loading='lazy';p.src=x.i;t.appendChild(el('b','',x.t));t.appendChild(el('span','',x.s));if(x.k){var k=new Image(26,26);k.alt='';k.src='assets/img/icons/'+x.k+'.webp';s.appendChild(k);}if(x.g)s.appendChild(el('em','',x.g));s.appendChild(el('time','',x.d));t.appendChild(s);a.appendChild(p);a.appendChild(t);box.appendChild(a);f=f||a;}if(f)f.focus({preventScroll:true});if(!L.length){b.hidden=true;document.getElementById('dmAll').hidden=false;}}
b.addEventListener('click',function(){if(L)return put();fetch(b.dataset.src).then(function(r){return r.json();}).then(function(j){L=j;put();}).catch(function(){location.href='news';});});})();

/* News page: day strip, genre row, older days, sidebar that stays in view */
/* a tall sidebar stays in view with its last box, a short one with its first */
var sbar=one('.ng2 .sb');function side(){if(sbar)sbar.style.top=Math.min(20,innerHeight-sbar.offsetHeight-20)+'px';}side();addEventListener('resize',side);addEventListener('load',side);if(sbar&&window.ResizeObserver)new ResizeObserver(side).observe(sbar);
all('[data-gone]').forEach(function(x){if(Date.parse(x.dataset.gone)<=Date.now())x.remove();});
/* section pages: "Show all" opens a shortened list in place; links into a hidden part open it too */
all('.xb').forEach(function(b){b.addEventListener('click',function(){var c=b.closest('.cut'),f=all('.x2,.x1',c).filter(function(x){return !x.offsetParent&&x.closest('.cut')===c;})[0];c.classList.remove('cut');b.remove();f=f&&one('a,button',f);if(f)f.focus({preventScroll:true});side();});});
all('.nh-d a[href^="#"]').forEach(function(a){a.addEventListener('click',function(){var t=document.getElementById(a.hash.slice(1)),c=t&&t.parentNode.closest('.cut');if(c&&!t.offsetParent){c.classList.remove('cut');t.scrollIntoView();}});});
(function(){var w=one('.eb');if(!w)return;function run(){var n=Date.now(),k=new Date().toISOString().slice(0,10),y=new Date(n+DAY).toISOString().slice(0,10);all('[data-end]').forEach(function(x){var ms=Date.parse(x.dataset.end)-n,t='left' in x.dataset?x:one('[data-left]',x);if(ms<=0){if(x.tagName==='LI')x.remove();else x.textContent='ended';return;}if(t){t.textContent='long' in t.dataset?left(ms)+' left':ms<DAY?left(ms).replace(/ .*/,''):days(ms);t.classList.toggle('hot',ms<DAY);}});
all('[data-day]',w).forEach(function(d){if(!one('li',d)){d.remove();var a=one('.nh-d a[href="#'+d.id+'"]');if(a)a.remove();return;}if(d.dataset.day===k||d.dataset.day===y)one('h2 span',d).textContent=d.dataset.day===k?'Today':'Tomorrow';});}run();setInterval(run,60000);})();
(function(){var w=one('#dyMore')&&one('.dys');if(!w)return;var D=all('.dy',w),T=all('.nh-d a[href^="#d-"]'),B=document.getElementById('dyMore'),F=one('.nf'),L=el('a','dy-m'),shown=D.filter(function(d){return !d.hidden;}).length,f='';
var now=new Date().toISOString().slice(0,10),y=new Date(Date.now()-864e5).toISOString().slice(0,10);
D.forEach(function(d){var k=d.dataset.day;if(k===now||k===y)one('h2 span',d).textContent=k===now?'Today':'Yesterday';});
function paint(){w.classList.toggle('f',!!f);D.forEach(function(d,i){var n=0;all('li',d).forEach(function(l){l.hidden=f?l.dataset.s!==f:l.hasAttribute('data-x');if(!l.hidden)n++;});d.hidden=f?!n:i>=shown;});B.hidden=!!f||shown>=D.length;}
B.addEventListener('click',function(){var d=D[shown];shown+=2;paint();if(d)one('a',d).focus({preventScroll:true});side();});
/* the rest of a day opens in place; without this script the link leads to the archive */
all('.dy-m',w).forEach(function(m){m.addEventListener('click',function(e){var d=m.parentNode,n=null;e.preventDefault();all('li[data-x]:not([data-l])',d).forEach(function(l){l.removeAttribute('data-x');n=n||one('a',l);});m.hidden=true;paint();if(n)n.focus({preventScroll:true});side();});});
T.forEach(function(a,i){a.addEventListener('click',function(){if(f)one('button',F).click();if(i>=shown){shown=i+1;paint();side();}});});
if(F){F.hidden=false;all('button',F).forEach(function(b){b.addEventListener('click',function(){all('button',F).forEach(function(x){x.classList.toggle('on',x===b);});f=b.dataset.f;paint();if(f){L.href=b.dataset.u;L.textContent='More in '+b.textContent;L.className='btn mo';w.appendChild(L);}else L.remove();side();});});}
/* phones and tablets: the sidebar sits under all the news, so the new guides move up between two days */
var G=document.getElementById('nGuides'),GP=G&&G.nextElementSibling,mq=matchMedia('(max-width:1000px)');function place(){if(!G||!D[1])return;if(mq.matches)D[1].after(G);else if(GP)GP.before(G);}place();mq.addEventListener('change',place);
var q=0;function mark(){q=0;var c=-1;D.forEach(function(d,i){if(!d.hidden&&d.getBoundingClientRect().top<160)c=i;});T.forEach(function(a,i){a.classList.toggle('on',i===(c<0?0:c));});}mark();addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(mark);},{passive:true});
if(location.hash.indexOf('#d-')===0){var i=D.findIndex(function(d){return '#'+d.id===location.hash;});if(i>=shown){shown=i+1;paint();D[i].scrollIntoView();}}})();
/* sidebar boxes from side.json and latest.json */
(function(){var w=one('.sx[data-side]');if(!w||!window.fetch)return;var pre=w.dataset.pre||'',g=w.dataset.game,now=Date.now(),self=(w.dataset.self||'').replace(/\.html$/,'').replace(/^\//,'');
function box(k){return one('[data-b="'+k+'"]',w);}
function pic(src,W,H){var m=new Image(W,H);m.alt='';m.loading='lazy';m.src=pre+src;return m;}
function row(c,u,img,b,s,e,hot){var a=el('a',c),t=el('span');a.href=pre+u;a.appendChild(img);t.appendChild(el('b','',b));t.appendChild(el('small','',s));a.appendChild(t);if(e)a.appendChild(el('em',hot?'hot':'',e));return a;}
function code(c,r,ic){var d=el('div','cr'),s=el('span'),b=el('button','cb');if(ic)s.appendChild(pic('assets/img/icons/'+ic+'.webp',28,28));s.appendChild(document.createTextNode(r));b.type='button';b.dataset.c=c;b.appendChild(el('span','',c));d.appendChild(s);d.appendChild(b);return d;}
function show(k,items){var b=box(k);if(!b||!items.length)return;items.forEach(function(x){b.appendChild(x);});b.hidden=false;}
function utc(d){return date(d)+', '+new Date(d).toISOString().slice(11,16)+' UTC';}
fetch(w.dataset.side,{cache:'no-cache'}).then(function(r){return r.ok?r.json():null;}).then(function(j){if(!j)return;
if(g)show('eg',j.t.filter(function(x){return x.g===g&&Date.parse(x.e)>now&&x.i;}).slice(0,3).map(function(x){var ms=Date.parse(x.e)-now;return row('sr',x.u,pic(x.i,78,54),x.l,'until '+utc(x.e),days(ms),ms<2*DAY);}));
var c=j.c[g],own=c&&!w.hasAttribute('data-nocodes')?c.l.filter(function(x){return!x.e||Date.parse(x.e)>now;}).slice(0,w.hasAttribute('data-all')?6:3):[];
if(own.length){one('header a',box('codes')).href=pre+c.u;one('header a',box('codes')).textContent=c.n>own.length?'All '+c.n:'How to redeem';show('codes',own.map(function(x){return code(x.c,x.r);}));}
var L=j.b.filter(function(x){return Date.parse(x.e)>now&&(!x.o||Date.parse(x.o)<=now)&&x.u!==self;}).slice(0,4);
show('banners',L.map(function(x,k){var d=days(Date.parse(x.e)-now);if(k)return row('gi',x.u,pic('assets/img/icons/'+x.g+'.webp',46,46),x.l,x.n,d);var a=el('a','lbi'),i=el('span','ck'),t=el('span','cl');a.href=pre+x.u;a.appendChild(pic(x.i,480,270));i.appendChild(pic('assets/img/icons/'+x.g+'.webp',52,52));a.appendChild(i);t.appendChild(el('b','',x.l));t.appendChild(el('small','',x.n+', '+d+' left'));a.appendChild(t);return a;}));
show('rel',(j.r||[]).filter(function(x){return x.d>=new Date(now).toISOString().slice(0,10)&&x.u!==self;}).slice(0,5).map(function(x){return row('gi',x.u,x.k==='1'?pic('assets/img/icons/'+x.g+'.webp',46,46):el('i'),x.n,x.s,date(Date.parse(x.d)));}));
var seen={};show('free',innerWidth>1000&&one('.ar')&&w.parentElement.offsetHeight>one('.body').offsetHeight?[]:j.f.filter(function(x){if(x.g===g||seen[x.g]||Date.parse(x.e)<=now)return false;return seen[x.g]=1;}).slice(0,3).map(function(x){return code(x.c,x.n+': '+x.r,x.k==='1'?x.g:'');}));trim();}).catch(function(){});
function trim(){var t=one('.ar .body');if(!t||innerWidth<=1000)return;['free','rel','banners','latest'].forEach(function(k){var b=box(k);if(b&&w.parentElement.offsetHeight-t.offsetHeight>160&&(k!=='latest'||box('codes').hidden===false))b.hidden=true;});}
if(w.dataset.latest)fetch(w.dataset.latest,{cache:'no-cache'}).then(function(r){return r.ok?r.json():{};}).then(function(j){show('latest',(j.latest||[]).filter(function(n){return n.u.replace(/\.html$/,'')!==self;}).slice(0,4).map(function(n){return row('sr',n.u.replace(/\.html$/,''),pic(n.i,78,54),n.t,n.s);}));trim();}).catch(function(){});})();
/* tab rows: the open tab is on screen */
all('.lt').forEach(function(n){var a=one('[aria-current],.on',n);if(a&&a.offsetLeft+a.offsetWidth>n.clientWidth-40)n.scrollLeft=a.offsetLeft-28;});
/* contents: the section on screen */
(function(){var a=all('.toc a[href^="#"]'),h=a.map(function(x){return document.getElementById(x.getAttribute('href').slice(1));}),q=0;if(!a.length)return;function m(){q=0;var k=0;h.forEach(function(x,i){if(x&&x.getBoundingClientRect().top<180)k=i;});a.forEach(function(x,i){if(i===k)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current');});}addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(m);},{passive:true});m();})();

/* ads: one unit per spot, asked for when the spot is close to the screen, so phones don't load ads nobody scrolls to */
(function(){var U={at:['6650845159',{}],ae:['6650845159',{}],ba:['6650845159',{adFormat:'auto',fullWidthResponsive:'true'}],bx:['4264580308',{adFormat:'auto',fullWidthResponsive:'true'}],ia:['2293023087',{adLayout:'in-article',adFormat:'fluid'}]},S=all('.ad[data-ad]');if(!S.length)return;
if(!/(^|\.)maxcrit\.com$/.test(location.hostname))return;
function fill(d){if(d.dataset.on||!d.offsetWidth)return;d.dataset.on='1';var u=U[d.dataset.ad],i=el('ins','adsbygoogle');i.style.cssText=/^a[te]$/.test(d.dataset.ad)?'':'display:block'+(d.dataset.ad==='ia'?';text-align:center':'');i.dataset.adClient='ca-pub-3935132633491454';i.dataset.adSlot=u[0];for(var k in u[1])i.dataset[k]=u[1][k];d.appendChild(i);try{(window.adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}}
if(window.IntersectionObserver){var o=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){o.unobserve(x.target);fill(x.target);}});},{rootMargin:'700px 0px'});S.forEach(function(d){o.observe(d);});}else S.forEach(fill);
addEventListener('load',function(){setTimeout(function(){if(!window.adsbygoogle||!window.adsbygoogle.loaded)S.forEach(function(d){d.classList.add('none');});},6000);});})();

/* menu: the games button changes game every 3 s and opens the list; phone menu closes with Escape */
(function(){var c=document.getElementById('gzMenu');document.addEventListener('keydown',function(e){if(e.key==='Escape'&&c&&c.checked){c.checked=false;c.focus();}});
var g=one('.hb-g');if(!g)return;var b=one('.hb-b',g),s=one('.hb-s',g),as=all('.hb-gl a:not(.hb-all)',g),i=0,over=false,cur=s.firstElementChild,next=null;
function open(v){g.classList.toggle('open',v);b.setAttribute('aria-expanded',v);}
b.addEventListener('click',function(){open(!g.classList.contains('open'));});document.addEventListener('pointerdown',function(e){if(!g.contains(e.target))open(false);});g.addEventListener('focusout',function(e){if(e.relatedTarget&&!g.contains(e.relatedTarget))open(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&g.classList.contains('open')){open(false);b.focus();}});
b.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')over=true;});b.addEventListener('pointerleave',function(){over=false;});
function make(k){var a=as[k],o=el('span','hb-o dn'),m=new Image(34,34);m.src=one('img',a).getAttribute('src');m.alt='';o.appendChild(m);o.appendChild(el('b','',a.textContent.trim()));s.appendChild(o);return o;}
if(!as.length||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
setInterval(function(){if(over||document.hidden||!b.offsetWidth||g.classList.contains('open')||b===document.activeElement)return;if(!next){next=make(i=(i+1)%as.length);return;}var o=cur;o.classList.add('up');next.classList.remove('dn');cur=next;setTimeout(function(){o.remove();},700);next=make(i=(i+1)%as.length);},3000);})();
/* back to top */
(function(){var b=one('.kx-top'),on=false;if(!b)return;b.addEventListener('click',function(){scrollTo({top:0,behavior:'smooth'});});addEventListener('scroll',function(){var s=scrollY>900;if(s!==on){on=s;b.classList.toggle('on',s);}},{passive:true});})();
/* hot bar on phones: moves on by itself and waits while someone swipes */
(function(){var h=one('.hotbar');if(!h||h.scrollWidth<=h.clientWidth+4||matchMedia('(prefers-reduced-motion:reduce)').matches)return;var a=all('a',h),quiet=0,seen=false,k=0;['pointerdown','touchstart','wheel','focusin'].forEach(function(e){h.addEventListener(e,function(){quiet=Date.now()+7000;},{passive:true});});
if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[0].isIntersecting;}).observe(h);setInterval(function(){if(document.hidden||!seen||Date.now()<quiet)return;k=(k+1)%a.length;h.scrollTo({left:a[k].offsetLeft-a[0].offsetLeft,behavior:'smooth'});},3500);})();
})();

/* Cookie consent: asks only when site.consent lists an optional service. Gated scripts are written as
   <script type="text/plain" data-consent="analytics|ads" ...> and start only after consent.
   Google's own message (AdSense > Privacy & messaging) comes first: it asks about ads and Analytics in the EEA, UK and
   Switzerland, and googlefc tells us the answer. Our banner is the fallback when Google's message is not set up or blocked. */
(function(){
  var KEY='mc-consent',DAYS=365;
  function read(){try{var v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&Date.now()-v.t<DAYS*864e5)return v;}catch(e){}return null;}
  function run(c){
    // the choice goes out before the tags start, so the first page view already carries it
    if(window.gtag)gtag('consent','update',c.google?{analytics_storage:c.analytics?'granted':'denied'}:{analytics_storage:c.analytics?'granted':'denied',ad_storage:c.ads?'granted':'denied',ad_user_data:c.ads?'granted':'denied',ad_personalization:c.ads?'granted':'denied'});
    document.querySelectorAll('script[type="text/plain"][data-consent]').forEach(function(s){
      if(!c[s.dataset.consent]||s.dataset.done)return;s.dataset.done='1';var n=document.createElement('script');
      [].slice.call(s.attributes).forEach(function(a){if(a.name!=='type'&&a.name!=='data-consent')n.setAttribute(a.name,a.value);});n.text=s.text;s.parentNode.insertBefore(n,s.nextSibling);});
    if(!c.analytics){document.cookie.split(';').forEach(function(k){var n=k.split('=')[0].trim();if(/^_ga/.test(n)){var h=location.hostname.split('.');for(var i=0;i<h.length;i++){var d=h.slice(i).join('.');document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.'+d;}document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';}});}
  }
  function go(){
    var p=document.getElementById('kxConsent');if(!p)return;
    var boxes=p.querySelectorAll('input[data-cat]'),saved=read();
    function open(){var c=read()||{};boxes.forEach(function(b){b.checked=!!c[b.dataset.cat];});p.hidden=false;var f=p.querySelector('button');if(f)f.focus({preventScroll:true});}
    function close(){p.hidden=true;}
    function save(c){c.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(c));}catch(e){}run(c);close();}
    p.addEventListener('click',function(e){var a=e.target.closest('[data-cc]');if(!a)return;var k=a.dataset.cc,c={};
      if(k==='close'){close();return;}
      boxes.forEach(function(b){c[b.dataset.cat]=k==='accept'?true:k==='reject'?false:b.checked;});save(c);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden&&!p.dataset.auto)close();});
    document.querySelectorAll('.kx-cookie-open').forEach(function(b){b.addEventListener('click',open);});
    if(!p.dataset.auto){if(saved)run(saved);return;}
    var fc=window.googlefc=window.googlefc||{},gpc=navigator.globalPrivacyControl===true,eu=false,told=false,done=false,last=0,timer;
    fc.callbackQueue=fc.callbackQueue||[];
    // Our own question: outside the EEA, UK and Switzerland, or when Google's message is missing or doesn't cover Analytics
    function own(){
      if(done)return;done=true;clearTimeout(timer);
      if(saved)run(saved);
      else if(gpc){var g={};boxes.forEach(function(b){g[b.dataset.cat]=false;});g.gpc=true;save(g);}
      else if(!/\/privacy(\.html)?$/.test(location.pathname))open(); // the privacy page stays readable before a choice
    }
    // Google's answer for Analytics: 1 granted, 2 denied, 3 not applicable here, 4 not covered by the message, 0 not known yet
    function answer(){try{return fc.getGoogleConsentModeValues().analyticsStoragePurposeConsentStatus;}catch(e){return 0;}}
    function google(){
      var s=answer();
      if(s===1||s===2){if(s===last)return;last=s;done=true;clearTimeout(timer);if(!p.hidden)close();run({analytics:s===1&&!gpc,google:true});}
      else if(s===3)own();
      else if(s===4)setTimeout(function(){if(!eu||told)own();},1500); // never two questions on screen at once
    }
    timer=setTimeout(function(){if(!eu)own();},6000);
    fc.callbackQueue.push({CONSENT_API_READY:function(){
      if(typeof window.__tcfapi==='function')try{window.__tcfapi('addEventListener',2,function(d,ok){
        if(ok&&d&&d.gdprApplies){eu=true;if(d.eventStatus==='useractioncomplete'||d.eventStatus==='tcloaded'){told=true;setTimeout(google,300);}}});}catch(e){}
    }});
    fc.callbackQueue.push({CONSENT_MODE_DATA_READY:google});
    // Footer link: opens Google's message again where it applies, then follows the new answer
    document.querySelectorAll('.kx-cookie-open').forEach(function(b){b.addEventListener('click',function(e){
      if(!eu||typeof fc.showRevocationMessage!=='function')return;
      e.stopImmediatePropagation();close();last=0;fc.showRevocationMessage();
      var asked=false,n=0,w=setInterval(function(){var s=answer();if(s!==1&&s!==2)asked=true;else if(asked){clearInterval(w);google();}if(++n>600)clearInterval(w);},1000);},true);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

/* Tap-to-play video: the YouTube player loads only after a tap (cookie-free address), in the box the still was in. The bar below turns into a link */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a.mv[data-yt]');
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
  e.preventDefault();
  var d=document.createElement('div'),b=document.createElement('div'),l=document.createElement('a'),f=document.createElement('iframe');
  d.className='mv';b.className='mv-p';l.className='mv-b';l.href=a.href;l.target='_blank';l.rel='noopener';l.textContent='Watch on YouTube';
  f.title=a.dataset.title;f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;
  f.referrerPolicy='strict-origin-when-cross-origin';
  f.src='https://www.youtube-nocookie.com/embed/'+a.dataset.yt+'?autoplay=1&playsinline=1&rel=0';
  b.appendChild(f);d.appendChild(b);d.appendChild(l);a.replaceWith(d);f.focus();
});
/* News line beside the homepage heading: the headlines glide to the left, can be dragged, and stop on hover, focus, touch or with the button */
(function(){
var box=document.querySelector('.nq');if(!box||!window.requestAnimationFrame)return;
var v=box.querySelector('.nq-v'),ol=box.querySelector('ol'),btn=box.querySelector('.nq-p'),items=[].slice.call(ol.children);if(items.length<3)return;
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
var x=0,w=0,last=0,hold=0,hover=false,seen=true,off=calm,down=null,moved=0,running=false;
items.forEach(function(li){var c=li.cloneNode(true);c.setAttribute('aria-hidden','true');c.firstElementChild.tabIndex=-1;ol.appendChild(c);});
box.classList.add('js');btn.hidden=false;
function size(){w=ol.children[items.length].offsetLeft-items[0].offsetLeft;}
function draw(){if(w){while(x<=-w)x+=w;while(x>0)x-=w;}ol.style.transform='translate3d('+x+'px,0,0)';}
function step(t){if(!running)return;var d=Math.min(60,t-last);last=t;if(!off&&!hover&&!down&&t>hold){x-=d*(innerWidth<761?.03:.036);draw();}requestAnimationFrame(step);}
function go(){var r=seen&&!document.hidden;if(r&&!running){running=true;last=performance.now();requestAnimationFrame(step);}else if(!r)running=false;}
function label(){btn.setAttribute('aria-pressed',off);btn.setAttribute('aria-label',off?'Play the headlines':'Pause the headlines');}
btn.addEventListener('click',function(){off=!off;hold=0;label();});
v.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hover=true;});v.addEventListener('pointerleave',function(){hover=false;});
v.addEventListener('pointerdown',function(e){if(e.button)return;down={x:e.clientX,o:x};moved=0;});
window.addEventListener('pointermove',function(e){if(!down)return;var d=e.clientX-down.x;if(Math.abs(d)>moved)moved=Math.abs(d);if(moved>5){box.classList.add('drag');x=down.o+d;if(w&&(x<=-w||x>0)){draw();down.o=x-d;}else draw();}});
function up(){if(!down)return;down=null;box.classList.remove('drag');hold=performance.now()+1600;}
window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
v.addEventListener('click',function(e){if(moved>5){e.preventDefault();moved=0;}},true);
ol.addEventListener('focusin',function(e){var li=e.target.closest('li');if(!li||!e.target.matches(':focus-visible'))return;hold=Infinity;v.scrollLeft=0;x=34-li.offsetLeft+items[0].offsetLeft-30;draw();});
ol.addEventListener('focusout',function(){hold=0;});
if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[0].isIntersecting;go();}).observe(box);
document.addEventListener('visibilitychange',go);window.addEventListener('resize',size);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(size);
size();label();hold=performance.now()+1200;go();
})();
/* Coming up: days left until the big release, recounted in the browser */
(function(){function all(s){return[].slice.call(document.querySelectorAll(s));}function one(s,r){return r.querySelector(s);}
all('.cx .cx-c[data-to]').forEach(function(e){var d=Math.round((Date.parse(e.dataset.to)-Date.parse(new Date().toISOString().slice(0,10)))/864e5);if(d<1){one('b',e).textContent='Out';one('small',e).textContent=d?'now':'today';}else{one('b',e).textContent=d;one('small',e).textContent=d===1?'day to go':'days to go';}});
/* the wheel: pick a launch and the panel, the line and the countdown follow */
all('.cx-r').forEach(function(r){var box=r.parentNode,M=[].slice.call(r.querySelectorAll('.cx-m')),img=one('.cx-p img',box),arm=one('.cx-h path',r),turn=parseFloat(arm.style.transform.slice(7))||0,c=one('.cx-c',r);
function pick(g){var d=g.dataset,now=new Date().getUTCDate(),n=Math.max(0,Math.round((Date.parse(d.day)-Date.parse(new Date().toISOString().slice(0,10)))/864e5));M.forEach(function(x){x.classList.toggle('on',x===g);x.setAttribute('aria-pressed',x===g);});
['date','note','where','name','why'].forEach(function(f){[].forEach.call(box.querySelectorAll('[data-f='+f+']'),function(e){e.textContent=d[f];});});
[].forEach.call(box.querySelectorAll('.cx-p,.cx-n'),function(a){a.setAttribute('href',d.url);});img.removeAttribute('srcset');img.src=d.img;img.style.objectPosition=img.style.transformOrigin=d.pos;img.style.setProperty('--z',d.z);
one('b',c).textContent=n||'Out';one('small',c).textContent=n?(n===1?'day to go':'days to go'):'today';
turn+=((+d.mid-turn)%360+540)%360-180;arm.style.transform='rotate('+turn+'deg)';
var T=r.querySelectorAll('.cx-y path'),wide=180/M.length+4;[].forEach.call(T,function(t){var k=+t.dataset.d;t.classList.toggle('hid',Math.abs(((k-.5)*360/T.length-d.mid+540)%360-180)<wide);t.classList.toggle('way',k>=now&&k<=now+n);});
box.classList.remove('swap');void box.offsetWidth;box.classList.add('swap');}
M.forEach(function(g,k){g.addEventListener('click',function(){pick(g);});g.addEventListener('pointerenter',function(){new Image().src=g.dataset.img;},{once:true});g.addEventListener('keydown',function(e){var d=/ArrowRight|ArrowDown/.test(e.key)?1:/ArrowLeft|ArrowUp/.test(e.key)?-1:0;if(d||e.key==='Enter'||e.key===' '){e.preventDefault();var x=M[(k+d+M.length)%M.length];x.focus();pick(x);}});});
if(window.IntersectionObserver&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)){r.classList.add('wait');var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){r.classList.remove('wait');r.classList.add('in');io.disconnect();}},{threshold:.35});io.observe(r);}});
all('.cx [data-end]').forEach(function(e){var ms=Date.parse(e.dataset.end)-Date.now();if(ms<=0){e.hidden=true;return;}var h=Math.max(1,Math.floor(ms/36e5)),d=h>47?Math.floor(h/24):0;one('.cx-t b',e).textContent=d?d:h;one('.cx-t small',e).textContent=d?'days left':(h===1?'hour left':'hours left');});
})();

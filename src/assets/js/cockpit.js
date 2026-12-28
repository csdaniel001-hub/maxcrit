/* Cockpit design (2026-12-28): countdowns, copy buttons, game display, banner timeline, genre browser, sidebar deadlines */
(function(){
var DAY=864e5,M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function all(s,r){return[].slice.call((r||document).querySelectorAll(s));}
function left(ms){var m=Math.floor(ms/6e4),h=Math.floor(m/60);return h>=24?Math.floor(h/24)+'d '+h%24+'h':h+'h '+m%60+'m';}
/* codes: the eight that end first; expired ones go */
function codes(){var now=Date.now();all('.cdx').forEach(function(s){var n=0;all('li',s).forEach(function(li){var ms=Date.parse(li.dataset.end)-now,ok=ms>0&&n<8;li.hidden=!ok;if(!ok)return;n++;var t=li.querySelector('time');t.textContent=left(ms);t.classList.toggle('hot',ms<DAY);});s.hidden=!n;});}
/* deadlines of the article's own game */
function eg(){all('.eg').forEach(function(s){var n=0,now=Date.now();all('li',s).forEach(function(li){var ms=Date.parse(li.dataset.end)-now,ok=ms>0&&n<3;li.hidden=!ok;if(ok){n++;li.querySelector('time').textContent=left(ms)+' left';}});s.hidden=!n;});}
var g=document.querySelector('.eg');
if(g&&window.fetch)fetch(g.dataset.src,{cache:'no-cache'}).then(function(r){return r.ok?r.json():[];}).then(function(j){var ol=g.querySelector('ol'),nm=g.dataset.name;j.filter(function(x){return x.g===g.dataset.eg;}).slice(0,8).forEach(function(x){var l=x.l;[nm,'NIKKE','P5X','BD2','HSR'].forEach(function(p){if(l.indexOf(p)===0&&/^[:\s]/.test(l.slice(p.length)))l=l.slice(p.length).replace(/^[:\s]+/,'');});var li=document.createElement('li'),a=document.createElement('a'),t=document.createElement('time'),b=document.createElement('b');li.dataset.end=x.e;a.href=(g.dataset.pre||'')+x.u;b.textContent=l.charAt(0).toUpperCase()+l.slice(1);a.appendChild(t);a.appendChild(b);li.appendChild(a);ol.appendChild(li);});eg();}).catch(function(){});
/* gacha banner timeline: same maths as the bannerLine filter in eleventy.config.js */
function line(){var s=document.querySelector('.tml');if(!s)return;var N=37.5,now=new Date(),s0=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()-((now.getUTCDay()+6)%7)),shown=0,last='',wt=[];
function f(d){d=new Date(d);return M[d.getUTCMonth()]+' '+d.getUTCDate();}
all('.twk span',s).forEach(function(e,k){var a=s0+7*k*DAY,b=a+6*DAY;wt[k]=e.textContent=k===0?'This week':k===1?'Next week':k===5?f(a).slice(0,3):f(a)+' to '+(new Date(a).getUTCMonth()===new Date(b).getUTCMonth()?new Date(b).getUTCDate():f(b));});
all('li',s).forEach(function(li){var end=Date.parse(li.dataset.end),op=li.dataset.open?Date.parse(li.dataset.open):0,wait=op>+now;li.hidden=end<=+now;if(li.hidden)return;shown++;var a=wait?Math.max(0,(op-s0)/DAY/N*100):0,w=Math.max(4,Math.min(35.2,(end-s0)/DAY)/N*100-a);li.style.setProperty('--a',a.toFixed(2)+'%');li.style.setProperty('--w',w.toFixed(2)+'%');li.classList.toggle('sh',w<18);var em=li.querySelector('em'),o;em.textContent=f(end);if(wait){o=document.createElement('small');o.textContent='opens '+f(op);em.appendChild(o);}var k=Math.min(5,Math.floor((end-s0)/DAY/7)),t='Ends '+(k<2?wt[k].toLowerCase():k===5?'later':wt[k]),h=li.querySelector('.wl');h.textContent=t;h.hidden=t===last;last=t;});s.hidden=!shown;}
function tick(){codes();eg();}
tick();line();setInterval(tick,30000);
all('.cdx [data-c],.cpb').forEach(function(b){b.addEventListener('click',function(){function sel(){getSelection().selectAllChildren(b);}if(!navigator.clipboard)return sel();navigator.clipboard.writeText(b.dataset.c).then(function(){b.textContent='Copied';setTimeout(function(){b.textContent=b.dataset.c;},1400);}).catch(sel);});});
})();
/* game display: runs all the time; stops under the mouse, can be dragged or swiped */
(function(){var n=document.querySelector('.dk'),k=n&&n.querySelector('.dkt');if(!k)return;
var N=k.children.length,still=matchMedia('(prefers-reduced-motion:reduce)').matches,x=0,v=0,hold=false,drag=null,moved=false,t0=0,half=1,SP=38;
[].slice.call(k.children).forEach(function(e){var q=e.cloneNode(true);q.setAttribute('aria-hidden','true');q.tabIndex=-1;k.appendChild(q);});
function size(){half=k.children[N].getBoundingClientRect().left-k.children[0].getBoundingClientRect().left||1;}
function draw(){x=((x%half)+half)%half;k.style.transform='translate3d('+(-x)+'px,0,0)';}
size();if(document.fonts)document.fonts.ready.then(size);window.addEventListener('load',size);window.addEventListener('resize',size);
requestAnimationFrame(function f(t){var d=Math.min(.05,(t-t0)/1000);t0=t;if(!drag){var g=(hold||still)?0:SP;v+=(g-v)*Math.min(1,d*5);if(Math.abs(v)>.3){x+=v*d;draw();}}requestAnimationFrame(f);});
n.addEventListener('mouseenter',function(){hold=true;});n.addEventListener('mouseleave',function(){hold=false;});
n.addEventListener('focusin',function(e){if(!e.target.matches(':focus-visible'))return;hold=true;n.scrollLeft=0;size();x=e.target.offsetLeft-40;draw();});n.addEventListener('focusout',function(){hold=false;});
n.addEventListener('pointerdown',function(e){if(e.button)return;drag={p:e.clientX,x:x,l:e.clientX,t:e.timeStamp};moved=false;v=0;});
window.addEventListener('pointermove',function(e){if(!drag)return;var d=e.clientX-drag.p;if(Math.abs(d)>5)moved=true;if(moved){var q=e.timeStamp-drag.t;if(q>0)v=(drag.l-e.clientX)/q*1000;drag.l=e.clientX;drag.t=e.timeStamp;x=drag.x-d;draw();}});
['pointerup','pointercancel'].forEach(function(w){window.addEventListener(w,function(){if(drag){drag=null;v=Math.max(-1500,Math.min(1500,v));}});});
n.addEventListener('dragstart',function(e){e.preventDefault();});n.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);})();
/* browse by genre */
(function(){var T=[].slice.call(document.querySelectorAll('.bgt button'));T.forEach(function(b,k){b.tabIndex=k?-1:0;b.addEventListener('click',function(){T.forEach(function(o){var s=o===b;o.classList.toggle('on',s);o.setAttribute('aria-selected',s);o.tabIndex=s?0:-1;document.getElementById(o.getAttribute('aria-controls')).hidden=!s;});});b.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();var n=T[(k+d+T.length)%T.length];n.focus();n.click();}});});})();

/* Cockpit design (2026-12-28): countdowns, copy buttons, header, banner timeline, genre browser, sidebar deadlines */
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
/* homepage tiles: working codes, the next banner moment, the next deadline */
function tiles(){var now=Date.now(),c=document.querySelector('.bn-c');if(c){var n=c.dataset.ends.split(',').filter(function(e){return Date.parse(e)>now;}).length;c.querySelector('b').textContent=n+(n===1?' code':' codes');}
all('.bn-g,.bn-e').forEach(function(t){var got=false;all('a[data-at]',t).forEach(function(a){var ms=Date.parse(a.dataset.at)-now,ok=!got&&ms>0&&(!a.dataset.from||Date.parse(a.dataset.from)<=now);a.hidden=!ok;if(ok){got=true;a.querySelector('b').textContent=left(ms).replace(/^0h /,'');}});});}
function tick(){codes();eg();tiles();}
tick();line();setInterval(tick,30000);
all('.cdx [data-c],.cpb').forEach(function(b){b.addEventListener('click',function(){function sel(){getSelection().selectAllChildren(b);}if(!navigator.clipboard)return sel();navigator.clipboard.writeText(b.dataset.c).then(function(){b.textContent='Copied';setTimeout(function(){b.textContent=b.dataset.c;},1400);}).catch(sel);});});
})();
/* header: the line follows the mouse and keyboard; the games button changes game every 3 s and opens the list */
(function(){var h=document.querySelector('.hb'),n=h&&h.querySelector('.hb-nav'),L=window.hbLine;if(!n||!L)return;
var ws=[].slice.call(n.querySelectorAll(':scope>a,.hb-more>button'));
function hov(w){ws.forEach(function(x){x.classList.toggle('hv',x===w);});if(w)L.go(w);else L.rest();}
ws.forEach(function(w){var z=w.parentElement.classList.contains('hb-more')?w.parentElement:w;z.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hov(w);});z.addEventListener('focusin',function(){hov(w);});});
n.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!n.contains(document.activeElement))hov(null);});n.addEventListener('focusout',function(e){if(!n.contains(e.relatedTarget))hov(null);});
var q=h.querySelector('.hb-search');q.addEventListener('focusin',function(){L.go(null);});q.addEventListener('focusout',function(){L.rest();});
var g=h.querySelector('.hb-g'),b=g.querySelector('.hb-b'),s=g.querySelector('.hb-s'),as=[].slice.call(g.querySelectorAll('.hb-gl a:not(.hb-all)')),i=0,over=false,cur=s.firstElementChild;
function open(v){g.classList.toggle('open',v);b.setAttribute('aria-expanded',v);}
b.addEventListener('click',function(){open(!g.classList.contains('open'));});
document.addEventListener('pointerdown',function(e){if(!g.contains(e.target))open(false);});g.addEventListener('focusout',function(e){if(e.relatedTarget&&!g.contains(e.relatedTarget))open(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&g.classList.contains('open')){open(false);b.focus();}});
b.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')over=true;});b.addEventListener('pointerleave',function(){over=false;});
function make(k){var a=as[k],o=document.createElement('span'),m=new Image(34,34),t=document.createElement('b');o.className='hb-o dn';m.src=a.querySelector('img').getAttribute('src');m.alt='';t.textContent=a.textContent.trim();o.appendChild(m);o.appendChild(t);s.appendChild(o);return o;}
if(matchMedia('(prefers-reduced-motion:reduce)').matches||!as.length)return;
var next=null;setInterval(function(){if(over||document.hidden||!b.offsetWidth||g.classList.contains('open')||b===document.activeElement)return;if(!next){next=make(i=(i+1)%as.length);return;}var o=cur;o.classList.add('up');next.classList.remove('dn');cur=next;setTimeout(function(){o.remove();},700);next=make(i=(i+1)%as.length);},3000);
})();
/* browse by genre */
(function(){var T=[].slice.call(document.querySelectorAll('.bgt button'));T.forEach(function(b,k){b.tabIndex=k?-1:0;b.addEventListener('click',function(){T.forEach(function(o){var s=o===b;o.classList.toggle('on',s);o.setAttribute('aria-selected',s);o.tabIndex=s?0:-1;document.getElementById(o.getAttribute('aria-controls')).hidden=!s;});});b.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();var n=T[(k+d+T.length)%T.length];n.focus();n.click();}});});})();

/* HOT bar on phones and small tablets: moves on to the next story by itself, loops, and waits while someone swipes */
(function(){var h=document.querySelector('.hotbar');if(!h||h.scrollWidth<=h.clientWidth+4||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var as=[].slice.call(h.querySelectorAll('a')),n=as.length,quiet=0,seen=true,idle;if(n<2)return;
as.forEach(function(a){var c=a.cloneNode(true),m=c.querySelector('img');c.setAttribute('aria-hidden','true');c.tabIndex=-1;if(m)m.loading='lazy';c.style.cssText=as[0].style.cssText;h.appendChild(c);});
as[n-1].style.cssText=as[0].style.cssText;
function step(){return as[1].offsetLeft-as[0].offsetLeft;}
function wrap(){var L=step()*n;if(h.scrollLeft>=L-1)h.scrollLeft-=L;}
h.addEventListener('scroll',function(){clearTimeout(idle);idle=setTimeout(wrap,140);},{passive:true});
['pointerdown','touchstart','wheel','focusin'].forEach(function(e){h.addEventListener(e,function(){quiet=Date.now()+7000;},{passive:true});});
if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[0].isIntersecting;}).observe(h);
setInterval(function(){if(document.hidden||!seen||Date.now()<quiet||h.scrollWidth<=h.clientWidth+4)return;wrap();var s=step();h.scrollTo({left:(Math.round(h.scrollLeft/s)+1)*s,behavior:'smooth'});},3500);
})();

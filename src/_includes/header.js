(function(){var h=document.querySelector('.hb'),V=h.querySelector('.hb-l'),N=h.querySelector('.hb-nav'),P=[].slice.call(V.querySelectorAll('[data-p]')),G=V.querySelector('#hbq'),Q=V.querySelectorAll('.hb-q'),L=h.querySelector('.hb-logo'),c=null,r=0;
function draw(){var W=h.offsetWidth,B=h.offsetHeight-2,big=N.offsetWidth>0,x=L.getBoundingClientRect().right+(big?29:13),k=big?1:.93,d='M'+x+' -14C'+(x+16*k)+' 16 '+(x+16*k)+' '+B+' '+(x+54*k)+' '+B;
if(big&&c&&c[2]>.01){var l=c[0],e=c[1],s=25,t=B-(B-11)*c[2];d+='L'+(l-s)+' '+B+'C'+(l-s*.42)+' '+B+' '+(l-s*.42)+' '+t+' '+(l+s*.34)+' '+t+'L'+(e-s*.34)+' '+t+'C'+(e+s*.42)+' '+t+' '+(e+s*.42)+' '+B+' '+(e+s)+' '+B}
d+='L'+(W+6)+' '+B;P.forEach(function(p){p.setAttribute('d',p.dataset.p==='f'?d+'V-20H'+x+'Z':d)});
var m=c?(c[0]+c[1])/2:W/2,o=c&&big?1-.65*c[2]:1;G.setAttribute('x1',m-820);G.setAttribute('x2',m+820);[].forEach.call(Q,function(q){q.setAttribute('stop-opacity',o)})}
function box(b){var a=b.getBoundingClientRect();return[a.left+4,a.right-4,1]}
function go(b,now){var to=b?box(b):c?[c[0],c[1],0]:null;cancelAnimationFrame(r);if(b&&c&&c[2]<.02)c=[to[0],to[1],0];if(!to||now||!c&&!b||matchMedia('(prefers-reduced-motion:reduce)').matches){c=to;return draw()}
if(!c)c=[to[0],to[1],0];var f=c.slice(),t0=performance.now();r=requestAnimationFrame(function a(n){var p=Math.min(1,Math.max(0,(n-t0)/340)),e=1-Math.pow(1-p,3);c=[0,1,2].map(function(i){return f[i]+(to[i]-f[i])*e});draw();if(p<1)r=requestAnimationFrame(a)})}
function on(){return N.offsetWidth?N.querySelector('.on'):null}
window.hbLine={go:go,rest:function(now){go(on(),now)}};
go(on(),true);h.classList.add('js');if(document.fonts)document.fonts.ready.then(function(){go(on(),true)});addEventListener('resize',function(){go(on(),true)})})();
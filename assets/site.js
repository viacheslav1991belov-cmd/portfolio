
(()=>{const root=document.documentElement,b=document.getElementById('tt');
function set(t){root.dataset.theme=t;document.body.classList.toggle('is-dark',t==='dark');if(b)b.setAttribute('aria-pressed',String(t==='dark'))}
try{set(localStorage.getItem('theme')||'light')}catch(e){set('light')}
if(b)b.addEventListener('click',()=>{let t=root.dataset.theme==='dark'?'light':'dark';set(t);try{localStorage.setItem('theme',t)}catch(e){}});
const page=root.dataset.pageId;
function event(id){window.dispatchEvent(new CustomEvent('portfolio:interaction',{detail:{event:id,page_id:page}}))}
if(page&&page.startsWith('case-'))event('case_view');
document.querySelectorAll('[data-event]').forEach(x=>x.addEventListener('click',()=>event(x.dataset.event)));
const d=document.getElementById('contact-dialog');if(!d)return;let opener;
function open(e){if(typeof d.showModal!=='function')return;e.preventDefault();opener=e.currentTarget;d.showModal();document.getElementById('dlg-close').focus()}
document.querySelectorAll('[data-contact]').forEach(x=>x.addEventListener('click',open));
document.getElementById('dlg-close').addEventListener('click',()=>d.close());
d.addEventListener('click',e=>{if(e.target===d)d.close()});
d.addEventListener('close',()=>{if(opener)opener.focus()});})();

// Decorative sheen: repeat only while visible, pause control, keep all numbers readable.
(()=>{const section=document.getElementById('cases'),button=document.getElementById('metric-motion');if(!section||!button||!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const flows=section.querySelectorAll('.metric-flow');if(!flows.length)return;button.hidden=false;const observer=new IntersectionObserver(entries=>{for(const entry of entries){entry.target.classList.toggle('metric-play',entry.isIntersecting)}},{threshold:.65});flows.forEach(flow=>observer.observe(flow));button.addEventListener('click',()=>{const paused=section.classList.toggle('motion-paused');button.textContent=paused?'▶':'Ⅱ';button.setAttribute('aria-pressed',String(paused));button.setAttribute('aria-label',paused?'Возобновить анимацию':'Приостановить анимацию');button.title=button.getAttribute('aria-label')})})();
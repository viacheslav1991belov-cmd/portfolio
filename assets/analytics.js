/* Basic Yandex Metrica, enabled by default; prior opt-out is respected. */
(function(){
'use strict';
const cfg=document.currentScript.dataset;
const id=Number(cfg.counterId),demo=cfg.mode==='demo',webvisor=false;
const version=String(cfg.consentVersion||'');
const production=cfg.mode==='production'&&Number.isSafeInteger(id)&&id>0&&version&&location.protocol==='https:'&&location.hostname===cfg.domain;
if(!demo&&!production)return;
const key='portfolio.analytics.'+version;
const goals=new Set(['case_view','pdf_download','resume_click','contact_open','telegram_click','email_click','phone_click','article_scroll_50','article_scroll_90','article_contact_open','article_contact_click','article_portfolio_click']);
const panel=document.getElementById('analytics-consent'),settings=document.getElementById('analytics-settings'),accept=document.getElementById('analytics-accept'),reject=document.getElementById('analytics-reject'),close=document.getElementById('analytics-close'),status=document.getElementById('analytics-status');
if(!panel||!settings||!accept||!reject||!close||!status)return;
let choice=null,active=false,loading=null,seenCase=false,fromSettings=false;
const articlePage=document.documentElement.dataset.pageId==='article-ai-workflow';
const seenArticleScroll=new Set();
let scrollFrame=0,scrollListening=false;
function read(){try{const v=JSON.parse(localStorage.getItem(key));if(v&&['allow','deny'].includes(v.choice))return v.choice}catch(e){}return null}
function store(v){try{localStorage.setItem(key,JSON.stringify({choice:v,version:version,at:new Date().toISOString()}));return true}catch(e){return false}}
function hide(){panel.hidden=true;settings.setAttribute('aria-expanded','false');if(fromSettings)settings.focus()}
function show(bySettings){fromSettings=bySettings;panel.hidden=false;settings.setAttribute('aria-expanded','true');status.textContent=demo?'Только демонстрация — без передачи данных.':choice==='allow'?'Сейчас аналитика разрешена.':choice==='deny'?'Сейчас аналитика отключена.':'Сейчас аналитика включена по умолчанию.';if(bySettings)accept.focus()}
function checkArticleScroll(){
scrollFrame=0;
if(!production||choice!=='allow'||!active||!articlePage)return;
const first=document.querySelector('main .hero'),last=document.getElementById('section-7');if(!first||!last)return;
const top=first.getBoundingClientRect().top+window.scrollY,bottom=last.getBoundingClientRect().bottom+window.scrollY;
if(bottom<=top)return;
const progress=(window.scrollY+window.innerHeight-top)/(bottom-top);
for(const [threshold,goal] of [[.5,'article_scroll_50'],[.9,'article_scroll_90']]){
if(progress>=threshold&&!seenArticleScroll.has(goal)){seenArticleScroll.add(goal);emit(goal)}
}
}
function scheduleArticleScroll(){if(!scrollFrame)scrollFrame=window.requestAnimationFrame(checkArticleScroll)}
function startArticleScroll(){if(!articlePage||scrollListening)return;scrollListening=true;window.addEventListener('scroll',scheduleArticleScroll,{passive:true});window.addEventListener('resize',scheduleArticleScroll,{passive:true});scheduleArticleScroll()}
function stopArticleScroll(){if(!scrollListening)return;scrollListening=false;window.removeEventListener('scroll',scheduleArticleScroll);window.removeEventListener('resize',scheduleArticleScroll);if(scrollFrame)window.cancelAnimationFrame(scrollFrame);scrollFrame=0}
function clearQueuedCalls(){
const q=window.ym&&window.ym.a;if(!Array.isArray(q))return false;
for(let i=q.length-1;i>=0;i--){const a=q[i];if(!a||Number(a[0])!==id)continue;
if(a[1]==='reachGoal'){if(a[2]==='case_view')seenCase=false;seenArticleScroll.delete(a[2])}q.splice(i,1)}
return true
}
function stop(){stopArticleScroll();
if(production)window['disableYaCounter'+id]=true;
const had=active;active=false;
if(loading){loading.remove();loading=null}
if(production&&typeof window.ym==='function'){
try{if(!clearQueuedCalls()&&had)window.ym(id,'destruct')}catch(e){}
}
}
function safePage(){
const u=new URL(location.origin+location.pathname);
const actual=new URL(location.href);
const allowed={utm_source:['hh','telegram','email','portfolio','linkedin','direct','chatgpt.com','perplexity.ai','gemini.google.com','claude.ai','copilot.microsoft.com','tenchat','max','instagram','vc_ru'],utm_medium:['application','profile','social','email','referral','organic','stories'],utm_campaign:['portfolio','job_search','ai_workflow']};
for(const [k,v] of Object.entries(allowed)){const value=actual.searchParams.get(k);if(v.includes(value))u.searchParams.set(k,value)}
return u.href
}
function safeReferer(){try{return document.referrer?new URL(document.referrer).origin:''}catch(e){return ''}}
function emit(goal){if(!production||choice!=='allow'||!active||!goals.has(goal)||typeof window.ym!=='function')return;if(goal==='case_view'){if(seenCase)return;seenCase=true}window.ym(id,'reachGoal',goal)}
function start(){
if(!production||choice!=='allow'||active)return;
window['disableYaCounter'+id]=false;
active=true;
window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};window.ym.l=1*new Date();
window.ym(id,'init',{clickmap:false,trackLinks:false,webvisor:webvisor,defer:true,accurateTrackBounce:false,disableYtm:true,ecommerce:false,trackHash:false,childIframe:false,sendTitle:false,referrer:safeReferer()});
window.ym(id,'hit',safePage(),{referer:safeReferer(),title:document.title});
if(document.documentElement.dataset.pageId.startsWith('case-'))emit('case_view');
const script=document.createElement('script');loading=script;script.async=true;script.src='https://mc.yandex.ru/metrika/tag.js';script.referrerPolicy='strict-origin-when-cross-origin';script.onerror=function(){if(loading===script)stop()};document.head.appendChild(script);startArticleScroll()
}
function decide(v){
const wasActive=active;choice=v;const persisted=demo?true:store(v);
if(v==='allow'){start();hide();return}
stop();hide();
if(wasActive&&persisted&&production)location.reload()
}
settings.hidden=false;settings.setAttribute('aria-expanded','false');
const heading=panel.querySelector('#analytics-heading'),intro=panel.querySelector('p');
if(heading)heading.textContent='Настройки аналитики';
if(intro){const link=intro.querySelector('a');intro.textContent='Яндекс Метрика помогает оценивать посещаемость, источники переходов и интерес к материалам сайта. Запись визитов Вебвизором отключена. Вы можете отключить статистику.';if(link)intro.appendChild(link);}
accept.textContent='Включить аналитику';reject.textContent='Отключить аналитику';
choice=demo?null:(read()||'allow');if(production)window['disableYaCounter'+id]=choice!=='allow';
settings.addEventListener('click',()=>show(true));accept.addEventListener('click',()=>decide('allow'));reject.addEventListener('click',()=>decide('deny'));close.addEventListener('click',hide);
panel.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
window.addEventListener('portfolio:interaction',e=>{if(e.detail&&typeof e.detail.event==='string')emit(e.detail.event)});
window.addEventListener('storage',e=>{if(!production||(e.key!==key&&e.key!==null))return;const next=read()||'allow',wasActive=active;choice=next;if(next!=='allow'){stop();if(wasActive)location.reload()}else start()});
if(choice==='allow')start();
})();

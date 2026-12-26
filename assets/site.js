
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

/* Preserve native table data; adapt its presentation on small screens. */
(function(){
  function prepareCaseTables(){
    document.querySelectorAll('.case-page .table-wrap table').forEach(function(table){
      const head=table.tHead;
      if(!head||head.rows.length!==1)return;
      const headers=Array.from(head.rows[0].cells);
      const rows=Array.from(table.tBodies).flatMap(body=>Array.from(body.rows));
      if(headers.length<2||!rows.length||headers.some(cell=>cell.colSpan!==1||cell.rowSpan!==1)||rows.some(row=>row.cells.length!==headers.length||Array.from(row.cells).some(cell=>cell.colSpan!==1||cell.rowSpan!==1)))return;
      const hasLongText=rows.some(row=>Array.from(row.cells).slice(1).some(cell=>cell.textContent.trim().length>72));
      const stacked=headers.length>2||hasLongText;
      table.classList.add(stacked?'mobile-stack':'mobile-summary');
      if(!stacked)return;
      if(hasLongText)table.classList.add('mobile-text');
      table.setAttribute('role','table');
      head.setAttribute('role','rowgroup');
      head.rows[0].setAttribute('role','row');
      headers.forEach(cell=>cell.setAttribute('role','columnheader'));
      Array.from(table.tBodies).forEach(body=>body.setAttribute('role','rowgroup'));
      rows.forEach(row=>{
        row.setAttribute('role','row');
        Array.from(row.cells).forEach((cell,index)=>{
          cell.setAttribute('role',index===0?'rowheader':'cell');
          if(index>0&&!(hasLongText&&headers.length===2))cell.dataset.mobileLabel=headers[index].textContent.trim();
        });
      });
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',prepareCaseTables,{once:true});
  else prepareCaseTables();
})();

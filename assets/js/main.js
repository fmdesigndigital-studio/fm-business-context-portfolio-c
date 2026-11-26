'use strict';
// Uvećanje je progresivna dopuna: bez JS-a slika se otvara lokalnim linkom.
const dialog=document.querySelector('#lightbox');
const image=document.querySelector('#lightbox-image');
const caption=document.querySelector('#lightbox-caption');
const zoom=document.querySelector('#zoom');
const scrollArea=document.querySelector('.image-scroll');
let opener=null,readingY=0;
function openEvidence(trigger){
 opener=trigger;readingY=window.scrollY;
 const figure=trigger.closest('figure'),preview=figure.querySelector('img');
 image.src=preview.getAttribute('src');image.alt=preview.alt;
 image.width=preview.width;image.height=preview.height;
 caption.textContent=figure.querySelector('figcaption').textContent;
 scrollArea.classList.remove('is-zoomed');zoom.setAttribute('aria-pressed','false');zoom.textContent='Prikaži izvornu veličinu';
 dialog.showModal();document.body.classList.add('modal-open');
 document.querySelector('#close-lightbox').focus();scrollArea.scrollTo(0,0);
}
if(dialog && typeof dialog.showModal==='function'){
 document.querySelectorAll('.enlarge').forEach(button=>{button.hidden=false;button.addEventListener('click',()=>openEvidence(button));});
 document.querySelectorAll('.evidence-link').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();openEvidence(link);}));
 document.querySelector('#close-lightbox').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');opener?.focus({preventScroll:true});window.scrollTo(0,readingY);image.removeAttribute('src');});
 zoom.addEventListener('click',()=>{const expanded=scrollArea.classList.toggle('is-zoomed');zoom.setAttribute('aria-pressed',String(expanded));zoom.textContent=expanded?'Prilagodi ekranu':'Prikaži izvornu veličinu';});
}

// Prvo izdanje: GA4 ostaje isključen i mrežna politika ne dozvoljava Google zahteve.
const ANALYTICS_ENABLED=false;
// Obaveštenje o privatnosti radi i bez analitike.
if(!ANALYTICS_ENABLED){
 const privacy=document.querySelector('#privatnost');
 const title=document.querySelector('#privacy-title');
 const close=document.querySelector('#close-privacy');
 let trigger=null,scrollY=0;
 privacy.hidden=window.location.hash!=='#privatnost';
 close.hidden=false;
 document.querySelectorAll('[data-open-privacy]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();trigger=link;scrollY=window.scrollY;privacy.hidden=false;
  title.focus({preventScroll:true});privacy.scrollIntoView({block:'start'});
 }));
 close.addEventListener('click',()=>{privacy.hidden=true;(trigger||document.querySelector('footer [data-open-privacy]'))?.focus({preventScroll:true});window.scrollTo(0,scrollY);});
}
// Direktni GA4: samo odobreni origin/putanja, tek posle novog produkcionog opt-in.
(()=>{
 if(!ANALYTICS_ENABLED)return;
 const ID='G-9B7Z742HQ5';
 const ORIGIN='https://fmdesigndigital-studio.github.io';
 const PATH='/fm-business-context-portfolio-c/';
 const PAGE=ORIGIN+PATH;
 const PREFIX='fm_portfolio_c';
 const production=window.location.origin===ORIGIN && (window.location.pathname===PATH || window.location.pathname===PATH+'index.html');
 const safePage=production&&window.location.search==='';
 const KEY=production?'fm_portfolio_c_ga4_production_consent_v2':'fm_portfolio_c_ga4_local_consent_v2';
 const BLOCK='fm_portfolio_c_ga4_withdrawn_v2';
 const DISABLE='ga-disable-'+ID;
 const banner=document.querySelector('#consent-banner');
 const accept=document.querySelector('#consent-accept');
 const reject=document.querySelector('#consent-reject');
 const settings=document.querySelector('#consent-settings');
 const status=document.querySelector('#consent-status');
 const privacy=document.querySelector('#privatnost');
 const close=document.querySelector('#close-privacy');
 let choice=null,storageAvailable=true,privacyOpener=null,privacyY=0;
 let tag=null,ready=false,requested=false,pageViewed=false,generation=0,revoking=false;
 window[DISABLE]=true;
 const valid=value=>value==='accepted'||value==='rejected';
 function historyBlocked(){try{return window.history.state?.[BLOCK]===true;}catch{return true;}}
 function historyBlock(blocked){try{window.history.replaceState({...window.history.state,[BLOCK]:blocked},'');return true;}catch{return false;}}
 function readChoice(){try{const value=window.localStorage.getItem(KEY);storageAvailable=true;return valid(value)?value:null;}catch{storageAvailable=false;return null;}}
 function permitted(){return safePage && choice==='accepted' && storageAvailable && !historyBlocked() && !revoking;}
 function deleteOwnCookies(){
  if(!production)return;
  // Dokumentovani prefix + podeseni cookie_path/domain; bez brisanja _ga ili tudjih preferencija.
  for(const name of [PREFIX+'_ga',PREFIX+'_ga_'+ID.slice(2).replace(/-/g,'')]){
   const expiry=name+'=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path='+PATH+'; SameSite=Lax; Secure';
   document.cookie=expiry;
   document.cookie=expiry+'; Domain=fmdesigndigital-studio.github.io';
  }
 }
 function stopAnalytics(){
  const hadTag=requested;
  revoking=hadTag;generation++;ready=false;window[DISABLE]=true;
  if(tag){tag.onload=null;tag.onerror=null;tag.remove();tag=null;}
  // Nema consent-update pinga; prethodno poslati zahtev nije moguce opozvati.
  if(production){if(Array.isArray(window.dataLayer))window.dataLayer.length=0;window.gtag=()=>{};deleteOwnCookies();}
  if(hadTag){
   const blocked=historyBlock(true);
   // Odbijanje u storage-u ili history blokada prezivljava reload cak i pri gresci skladistenja.
   let rejectedStored=false;try{rejectedStored=window.localStorage.getItem(KEY)==='rejected';}catch{}
   if(rejectedStored||blocked)window.location.reload();
  }
 }
 function startAnalytics(){
  if(!permitted()||requested)return;
  requested=true;const token=++generation;
  window.dataLayer=[];
  window.gtag=function(){window.dataLayer.push(arguments);};
  // Komande se postavljaju tek posle opt-in; bez prethodnog Google zahteva.
  window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('set','ads_data_redaction',true);
  tag=document.createElement('script');tag.async=true;
  tag.src='https://www.googletagmanager.com/gtag/js?id='+ID;
  tag.referrerPolicy='no-referrer';
  tag.onload=()=>{
   if(token!==generation||!permitted()||ready)return;
   window[DISABLE]=false;ready=true;
   window.gtag('js',new Date());
   window.gtag('config',ID,{
    send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
    cookie_prefix:PREFIX,cookie_path:PATH,cookie_domain:'fmdesigndigital-studio.github.io',cookie_flags:'SameSite=Lax;Secure',
    cookie_expires:2592000,cookie_update:false,
    page_location:PAGE,page_referrer:'',page_title:'FM Business Context | Kako istražujem biznis pre digitalnog projekta',ignore_referrer:true,
    linker:{accept_incoming:false}
   });
   if(!pageViewed){pageViewed=true;window.gtag('event','page_view');}
   render(banner.hidden===false);
  };
  tag.onerror=()=>{if(token!==generation)return;ready=false;window[DISABLE]=true;render(banner.hidden===false);};
  document.head.appendChild(tag);
 }
 function render(showBanner){
  banner.hidden=!showBanner;settings.setAttribute('aria-expanded',String(showBanner));
  accept.setAttribute('aria-pressed',String(choice==='accepted'));reject.setAttribute('aria-pressed',String(choice==='rejected'));
  const label=choice==='accepted'?'prihvaćeno':choice==='rejected'?'odbijeno':'nije dat';
  const mode=!production?'Lokalni prikaz: analitika je isključena na ovoj adresi.':ready&&permitted()?'Analitika je omogućena uz pristanak.':permitted()?'Pristanak je sačuvan; analitika čeka učitavanje taga.':'Analitika je isključena.';
  status.textContent='Trenutni izbor: '+label+'. '+mode+(storageAvailable?'':' Skladište nije dostupno; izbor se ne pamti.');
  document.querySelector('.consent-local').textContent=production?'Google Analytics se učitava samo uz vaš produkcioni pristanak.':'Lokalna proba: na ovoj adresi nema učitavanja Google Analytics-a ni slanja podataka.';
 }
 function saveChoice(value){
  // Pre upisa odmah gasimo merenje pri povlacenju, cak i ako upis ne uspe.
  if(value!=='accepted')window[DISABLE]=true;
  let persisted=false;
  try{window.localStorage.setItem(KEY,value);persisted=window.localStorage.getItem(KEY)===value;}catch{}
  storageAvailable=persisted;choice=persisted?value:null;
  if(value==='accepted'&&persisted){historyBlock(false);startAnalytics();}
  else{historyBlock(true);stopAnalytics();}
  render(false);settings.focus({preventScroll:true});
 }
 choice=readChoice();if(production&&historyBlocked())choice='rejected';
 status.hidden=false;accept.disabled=false;reject.disabled=false;settings.hidden=false;close.hidden=false;privacy.hidden=true;
 if(choice!=='accepted')deleteOwnCookies();
 render(choice===null);startAnalytics();
 accept.addEventListener('click',()=>saveChoice('accepted'));
 reject.addEventListener('click',()=>saveChoice('rejected'));
 settings.addEventListener('click',()=>{render(true);banner.scrollIntoView({block:'center'});accept.focus({preventScroll:true});});
 document.querySelectorAll('[data-open-privacy]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();privacyOpener=link;privacyY=window.scrollY;privacy.hidden=false;
  document.querySelector('#privacy-title').focus({preventScroll:true});privacy.scrollIntoView({block:'start'});
 }));
 close.addEventListener('click',()=>{privacy.hidden=true;privacyOpener?.focus({preventScroll:true});window.scrollTo(0,privacyY);});
 window.addEventListener('storage',event=>{
  if(event.key!==KEY&&event.key!==null)return;
  choice=readChoice();
  if(choice==='accepted'){historyBlock(false);startAnalytics();}else{historyBlock(true);stopAnalytics();}
  render(choice===null);
 });
 window.addEventListener('pageshow',event=>{if(event.persisted){choice=readChoice();if(choice!=='accepted'||historyBlocked()){stopAnalytics();render(choice===null);}}});
 // Samo namerni klikovi na dva vec odobrena kontakt linka; href/tekst/adresa se ne salju.
 const contacts=document.querySelectorAll('.contact-draft a');
 contacts.forEach(link=>{
  const href=link.getAttribute('href');
  const channel=href==='https://www.linkedin.com/in/mihalj-fildeak/'?'linkedin':href?.startsWith('mailto:fmdesigndigital@gmail.com?subject=')?'email':null;
  if(channel)link.addEventListener('click',()=>{if(ready&&permitted())window.gtag('event','contact_click',{channel});});
 });
 if(window.location.hash==='#privatnost')privacy.hidden=false;
})();

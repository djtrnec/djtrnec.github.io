"use strict";
const cfg = window.DJ_CONFIG || {};
const qs = (selector, root=document) => root.querySelector(selector);
const qsa = (selector, root=document) => [...root.querySelectorAll(selector)];
const views = qsa("[data-view]");
const nav = qs(".navigation");
const toggle = qs(".menu-toggle");
const titles = {"uvod":"DJ TRNEC – OLDIES EXPERIENCE","o-mne":"O mne","hudba":"Hudobný štýl","podujatia":"Podujatia","fotogaleria":"Fotogaléria","videa":"Videá","referencie":"Referencie","novinky":"Novinky","rezervacia":"Rezervácia","kontakt":"Kontakt"};

function closeMenu(){
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded","false");
}
toggle.addEventListener("click",()=>{
  const expanded=nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded",String(expanded));
});
nav.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu()});
function route(scroll=true){
  const key=location.hash.slice(1);
  if(key==="main")return;
  const page=Object.hasOwn(titles,key)?key:"uvod";
  for(const view of views)view.hidden=view.dataset.view!==page;
  for(const a of qsa(".navigation a")){
    if(a.getAttribute("href")==="#"+page)a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  }
  document.title=page==="uvod"?titles.uvod:titles[page]+" | DJ TRNEC";
  closeMenu();
  if(scroll)window.scrollTo({top:0,behavior:"instant"});
}
window.addEventListener("hashchange",()=>route());
route(false);

for(const node of qsa(".equalizer")){
  const heights=[42,29,44,18,31,37,14,24,44,32,19,23,11,15,28,21,8,7,3,6,9,3];
  heights.forEach((value,i)=>{
    const bar=document.createElement("i");
    bar.style.setProperty("--h",value+"px");
    bar.style.setProperty("--speed",(0.8+(i%6)*.22)+"s");
    bar.style.setProperty("--delay",(-i*.12)+"s");
    node.append(bar);
  });
}
function safeExternal(url){
  if(typeof url!=="string"||!url.trim())return null;
  try{const parsed=new URL(url);return /^(https?:)$/.test(parsed.protocol)?parsed.href:null}catch{return null}
}
function validEmail(value){return typeof value==="string"&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)}
function textElement(tag,text,cls){
  const el=document.createElement(tag);el.textContent=text||"";
  if(cls)el.className=cls;return el;
}
const networkDefs=[["youtube","YouTube – Pavol Trník","▶","youtube"],["facebook","Facebook – DJ TRNEC","f","facebook"],["facebookPersonal","Facebook – Pavol Trník","f","facebook"]];
for(const root of qsa("[data-socials]")){
  for(const [key,name,symbol,networkClass] of networkDefs){
    const url=safeExternal(cfg.social?.[key]);
    const el=document.createElement(url?"a":"span");
    el.className="social "+networkClass;el.textContent=symbol;
    el.setAttribute("aria-label",url?name:name+" – odkaz zatiaľ nie je doplnený");
    el.title=url?name:name+" – odkaz zatiaľ nie je doplnený";
    if(url){el.href=url;el.target="_blank";el.rel="noopener noreferrer"}
    else el.setAttribute("aria-disabled","true");
    root.append(el);
  }
}
function empty(root,title,description){
  const box=document.createElement("article");
  box.className="panel empty";
  box.append(textElement("h2",title),textElement("p",description));root.append(box);
}
function formatDate(str){
  if(!str)return "";
  const d=new Date(str+"T12:00:00");
  return Number.isNaN(d.getTime())?str:new Intl.DateTimeFormat("sk-SK",{dateStyle:"long"}).format(d);
}
function makeList(rootId,values,emptyTitle,emptyDescription,render){
  const root=document.getElementById(rootId);
  if(!Array.isArray(values)||!values.length){empty(root,emptyTitle,emptyDescription);return}
  for(const value of values){if(value&&typeof value==="object"){const box=document.createElement("article");box.className="panel";render(box,value);root.append(box)}}
}
function externalLink(url,label){
  const checked=safeExternal(url);if(!checked)return null;
  const a=document.createElement("a");a.href=checked;a.target="_blank";a.rel="noopener noreferrer";a.className="small-button";a.textContent=label;return a;
}
makeList("events",cfg.events,"Termíny budú doplnené","Zatiaľ nie sú zverejnené žiadne nadchádzajúce podujatia.",(box,e)=>{
  box.append(textElement("h2",e.title||"Podujatie"),textElement("p",[formatDate(e.date),e.venue].filter(Boolean).join(" • "),"item-meta"));
  const link=externalLink(e.url,"Viac o podujatí");if(link)box.append(link);
});
makeList("news",cfg.news,"Novinky budú doplnené","Sledujte túto stránku pre nové informácie.",(box,e)=>{
  box.append(textElement("h2",e.title||"Novinka"),textElement("p",formatDate(e.date),"item-meta"),textElement("p",e.text));
});
makeList("references",cfg.references,"Referencie budú doplnené","Hodnotenia zákazníkov zatiaľ nie sú zverejnené.",(box,e)=>{
  box.append(textElement("h2","„"+(e.quote||"")+"“"),textElement("p",e.author,"item-meta"));
});
makeList("videos",cfg.videos,"Videá budú doplnené","Záznamy zo skutočných vystúpení ešte nie sú zverejnené.",(box,e)=>{
  box.append(textElement("h2",e.title||"Video"));
  const link=externalLink(e.url,"Prehrať video");if(link)box.append(link);
});
const gallery=qs("#gallery");
const photoDialog=qs("#photo-dialog");
const dialogImage=qs("#dialog-image");
const dialogCaption=qs("#dialog-caption");
qs(".dialog-close").addEventListener("click",()=>photoDialog.close());
photoDialog.addEventListener("click",e=>{if(e.target===photoDialog)photoDialog.close()});
function safePhoto(src){
  if(typeof src!=="string"||!src.trim())return null;
  try{const u=new URL(src,document.baseURI);return ["https:","http:","file:"].includes(u.protocol)?u.href:null}catch{return null}
}
const photos=Array.isArray(cfg.photos)?cfg.photos.filter(photo=>photo&&safePhoto(photo.src)):[];
const galleryNote=qs("#gallery-note");
galleryNote.hidden=photos.length>0;
galleryNote.textContent="Fotografie budú doplnené.";
for(const photo of photos){
  const button=document.createElement("button");
  button.type="button";button.className="gallery-photo";
  const caption=typeof photo.title==="string"?photo.title.trim():"";
  button.setAttribute("aria-label",caption?"Zobraziť fotografiu: "+caption:"Zobraziť fotografiu z galérie DJ TRNEC");
  const img=document.createElement("img");
  img.alt=caption||"Fotografia z galérie DJ TRNEC";
  img.loading="lazy";
  img.decoding="async";
  const label=textElement("span",caption);
  label.hidden=!caption;
  img.addEventListener("error",()=>{
    img.hidden=true;
    label.textContent="Fotografiu sa nepodarilo načítať.";
    label.hidden=false;
    button.disabled=true;
  },{once:true});
  button.append(img,label);
  img.src=safePhoto(photo.src);
  button.addEventListener("click",()=>{
    if(button.disabled)return;
    dialogImage.src=img.src;dialogImage.alt=img.alt;
    dialogCaption.textContent=caption;dialogCaption.hidden=!caption;
    photoDialog.showModal();
  });
  gallery.append(button);
}
const contact=qs("#contact-details");
if(validEmail(cfg.email)){
  const p=textElement("p","E-mail: ");const a=textElement("a",cfg.email);a.href="mailto:"+cfg.email;p.append(a);contact.append(p);
}
if(typeof cfg.phone==="string"&&cfg.phone.trim()){
  const p=textElement("p","Telefón: ");const a=textElement("a",cfg.phone);a.href="tel:"+cfg.phone.replace(/[^+\d]/g,"");p.append(a);contact.append(p);
}
if(typeof cfg.location==="string"&&cfg.location.trim())contact.append(textElement("p","Lokalita: "+cfg.location));
if(!contact.children.length)contact.append(textElement("p","Kontaktné údaje budú doplnené."));
for(const [key,name] of networkDefs){
  const url=safeExternal(cfg.social?.[key]);
  if(!url)continue;
  const p=textElement("p","");
  const a=textElement("a",name);a.href=url;a.target="_blank";a.rel="noopener noreferrer";p.append(a);contact.append(p);
}
const booking=qs("#booking");
const dateField=booking.elements.date;
const now=new Date();
const localToday=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
dateField.min=localToday;
const bookingText=qs("#booking-text");
const bookingStatus=qs("#booking-status");
const bookingFeedback=qs("#booking-feedback");
const bookingSubmit=qs("#booking-submit");
const bookingResult=qs("#booking-result");
function fallbackBooking(form){
  const output=["NEZÁVÄZNÝ DOPYT – DJ TRNEC","", "Meno: "+form.get("name"),"E-mail: "+form.get("email"),"Telefón: "+(form.get("phone")||"neuvedený"),"Termín: "+formatDate(form.get("date")),"Miesto: "+form.get("venue"),"Typ podujatia: "+form.get("type"),"", "Ďalšie informácie: "+(form.get("message")||"neuvedené")].join("\n");
  bookingText.value=output;
  bookingStatus.textContent="";
  bookingResult.hidden=false;
  const send=qs("#email-booking");
  if(validEmail(cfg.email)){
    send.hidden=false;
    send.href="mailto:"+cfg.email+"?subject="+encodeURIComponent("Nezáväzný dopyt – DJ TRNEC")+"&body="+encodeURIComponent(output);
    qs("#booking-info").textContent="Dopyt môžete skopírovať alebo odoslať DJ-ovi zo svojej e-mailovej aplikácie. Ak si nie ste istí, či už bol doručený, overte si to s DJ-om.";
  }else{
    send.hidden=true;
    qs("#booking-info").textContent="Dopyt môžete skopírovať alebo stiahnuť a poslať po dohode.";
  }
}
booking.addEventListener("submit",async e=>{
  e.preventDefault();
  if(bookingSubmit.disabled||!booking.reportValidity())return;
  const form=new FormData(booking);
  bookingResult.hidden=true;
  bookingStatus.textContent="";
  bookingFeedback.textContent="Odosielam dopyt…";
  bookingSubmit.disabled=true;
  bookingSubmit.textContent="ODOSIELAM…";
  booking.setAttribute("aria-busy","true");
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),20000);
  try{
    const response=await fetch(booking.action,{
      method:"POST",
      body:form,
      headers:{"Accept":"application/json"},
      signal:controller.signal
    });
    if(!response.ok)throw new Error("Formspree HTTP "+response.status);
    bookingFeedback.textContent="✅ Ďakujeme! Váš dopyt bol úspešne odoslaný na spracovanie. Termín potvrdí DJ TRNEC individuálne.";
    booking.reset();
    bookingText.value="";
  }catch{
    bookingFeedback.textContent="⚠️ Nepodarilo sa potvrdiť odoslanie dopytu. Skontrolujte pripojenie alebo použite náhradný spôsob nižšie.";
    fallbackBooking(form);
  }finally{
    clearTimeout(timeout);
    bookingSubmit.disabled=false;
    bookingSubmit.textContent="ODOSLAŤ DOPYT";
    booking.setAttribute("aria-busy","false");
  }
});
qs("#copy-booking").addEventListener("click",async()=>{
  try{
    if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(bookingText.value);
    else {bookingText.focus();bookingText.select();if(!document.execCommand("copy"))throw Error("unsupported");}
    bookingStatus.textContent="Dopyt bol skopírovaný.";
  }catch{bookingText.focus();bookingText.select();bookingStatus.textContent="Označený text skopírujte ručne (Ctrl+C)."}
});
qs("#download-booking").addEventListener("click",()=>{
  const url=URL.createObjectURL(new Blob([bookingText.value],{type:"text/plain;charset=utf-8"}));
  const link=document.createElement("a");link.href=url;link.download="DJ-TRNEC-dopyt.txt";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  bookingStatus.textContent="Dopyt je pripravený na stiahnutie.";
});

(() => {
  "use strict";
  const get = id => document.getElementById(id);
  const audio = get("mp-audio");
  if (!audio) return;
  const shell = audio.parentElement;
  const title = get("mp-track-title"), position = get("mp-track-position"), status = get("mp-status");
  const play = get("mp-play"), prev = get("mp-prev"), next = get("mp-next"), shuffle = get("mp-shuffle"), repeat = get("mp-repeat");
  const seek = get("mp-seek"), current = get("mp-current"), duration = get("mp-duration");
  const volume = get("mp-volume"), volumeLabel = get("mp-volume-label"), mute = get("mp-mute");
  const toggle = get("mp-toggle"), listWrap = get("mp-list-wrap"), list = get("mp-list");
  const musicRoot = new URL("assets/assets/music/", document.baseURI);
  const tracks = (Array.isArray(window.DJ_MUSIC) ? window.DJ_MUSIC : [])
    .filter(t => t && typeof t.file === "string" && /^[^/\\]+\.mp3$/i.test(t.file))
    .map(t => ({
      title: typeof t.title === "string" && t.title.trim() ? t.title.trim() : t.file.replace(/\.mp3$/i,""),
      url: new URL(encodeURIComponent(t.file), musicRoot).href
    }));
  let selected=0, loaded=-1, order=tracks.map((_,i)=>i), shuffled=false, repeatMode=0, playAttempt=0;
  let previousVolume=.35;
  const items=[];
  const setStatus=(message="",error=false)=>{
    status.textContent=message;
    status.classList.toggle("mp-error",error);
  };
  function formatTime(s){
    if (!Number.isFinite(s) || s < 0) return "–:––";
    const n=Math.floor(s);
    return Math.floor(n/60)+":"+String(n%60).padStart(2,"0");
  }
  function updateTime(){
    const total=audio.duration;
    const valid=loaded===selected&&Number.isFinite(total)&&total>0;
    seek.disabled=!valid;
    seek.max=valid?String(total):"0";
    seek.value=valid?String(Math.min(audio.currentTime||0,total)):"0";
    current.textContent=valid?formatTime(audio.currentTime):"0:00";
    duration.textContent=valid?formatTime(total):"–:––";
  }
  function updatePlaying(){
    const active=loaded===selected&&!audio.paused&&!audio.ended;
    shell.classList.toggle("mp-playing",active);
    play.textContent=active?"Ⅱ":"▶";
    play.setAttribute("aria-label",active?"Pozastaviť":"Prehrať");
    play.title=active?"Pozastaviť":"Prehrať";
    items.forEach((item,i)=>{item.lastElementChild.textContent=i===selected?(active?"Ⅱ":"▶"):"";});
  }
  function updateSelection(){
    if(!tracks.length){
      title.textContent="Zatiaľ nie sú pridané skladby";
      position.textContent="";
      [play,prev,next,shuffle,repeat,mute,volume].forEach(el=>{el.disabled=true;});
      setStatus("Hudobný zoznam bude doplnený.");
      return;
    }
    title.textContent=tracks[selected].title;
    position.textContent="Skladba "+(selected+1)+" z "+tracks.length;
    [prev,next,shuffle].forEach(el=>{el.disabled=tracks.length<2;});
    items.forEach((item,i)=>{
      if(i===selected)item.setAttribute("aria-current","true");
      else item.removeAttribute("aria-current");
    });
    updatePlaying();
    updateTime();
  }
  async function start(automatic=false){
    if(!tracks.length)return;
    const attempt=++playAttempt;
    if(loaded!==selected){
      audio.src=tracks[selected].url;
      loaded=selected;
    }
    setStatus("Načítavam skladbu…");
    try{
      if(audio.ended)audio.currentTime=0;
      await audio.play();
      if(attempt===playAttempt)setStatus("");
    }catch(error){
      if(attempt!==playAttempt)return;
      if(error?.name==="NotAllowedError"){
        setStatus(automatic?"Prehliadač nepovolil automatické prehrávanie so zvukom. Kliknite na ▶ Prehrať.":"Prehliadač zablokoval prehrávanie. Skúste opäť stlačiť Prehrať.");
      }else{
        setStatus("Skladbu sa nepodarilo prehrať. Skontrolujte nahraný MP3 súbor alebo skúste inú skladbu.",true);
      }
    }
    if(attempt===playAttempt)updatePlaying();
  }
  function select(index,autoplay){
    if(!tracks[index])return;
    if(index!==selected){
      ++playAttempt;
      audio.pause();
      loaded=-1;
      audio.removeAttribute("src");
      audio.load();
      selected=index;
      setStatus("");
      updateSelection();
    }
    if(autoplay)start();
  }
  function advance(direction,automatic=false){
    if(!tracks.length)return;
    if(automatic && repeatMode===2){
      audio.currentTime=0;
      start();
      return;
    }
    const here=order.indexOf(selected);
    let at=here+direction;
    if(at<0||at>=order.length){
      if(automatic&&repeatMode===0){
        setStatus("Koniec zoznamu skladieb.");
        updatePlaying();
        return;
      }
      at=(at+order.length)%order.length;
    }
    const keepPlaying=automatic||(!audio.paused&&!audio.ended);
    select(order[at],keepPlaying);
  }
  play.addEventListener("click",()=>{
    if(!audio.paused&&!audio.ended&&loaded===selected){
      ++playAttempt;
      audio.pause();
      setStatus("");
      updatePlaying();
    }else{
      if(audio.ended)audio.currentTime=0;
      start();
    }
  });
  prev.addEventListener("click",()=>advance(-1));
  next.addEventListener("click",()=>advance(1));
  shuffle.addEventListener("click",()=>{
    shuffled=!shuffled;
    if(shuffled){
      const rest=tracks.map((_,i)=>i).filter(i=>i!==selected);
      for(let i=rest.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];
      }
      order=[selected,...rest];
    }else order=tracks.map((_,i)=>i);
    shuffle.setAttribute("aria-pressed",String(shuffled));
    shuffle.title=shuffled?"Vypnúť náhodné prehrávanie":"Náhodné prehrávanie";
  });
  repeat.addEventListener("click",()=>{
    repeatMode=(repeatMode+1)%3;
    const label=["Opakovanie vypnuté","Opakovať všetky skladby","Opakovať jednu skladbu"][repeatMode];
    repeat.setAttribute("aria-pressed",String(repeatMode!==0));
    repeat.setAttribute("aria-label",label);repeat.title=label;
    get("mp-repeat-one").hidden=repeatMode!==2;
  });
  seek.addEventListener("input",()=>{
    if(!seek.disabled&&Number.isFinite(audio.duration))audio.currentTime=Math.max(0,Math.min(audio.duration,Number(seek.value)));
  });
  audio.volume=.35;
  function updateVolume(){
    const level=audio.muted?0:Math.round(audio.volume*100);
    volume.value=String(level);volumeLabel.textContent=level+" %";
    mute.textContent=audio.muted||level===0?"×":"♪";
    mute.setAttribute("aria-label",audio.muted||level===0?"Zapnúť zvuk":"Stíšiť");
    mute.title=audio.muted||level===0?"Zapnúť zvuk":"Stíšiť";
  }
  volume.addEventListener("input",()=>{
    audio.muted=false;audio.volume=Number(volume.value)/100;
    if(audio.volume>0)previousVolume=audio.volume;
    updateVolume();
  });
  mute.addEventListener("click",()=>{
    if(audio.muted||audio.volume===0){
      if(audio.volume===0)audio.volume=previousVolume||.35;
      audio.muted=false;
    }else{previousVolume=audio.volume;audio.muted=true;}
    updateVolume();
  });
  toggle.addEventListener("click",()=>{
    const opened=listWrap.hidden;
    listWrap.hidden=!opened;
    toggle.setAttribute("aria-expanded",String(opened));
  });
  tracks.forEach((track,i)=>{
    const row=document.createElement("li"), button=document.createElement("button");
    button.className="mp-list-item";button.type="button";
    for(const text of [String(i+1).padStart(2,"0"),track.title,""]){
      const span=document.createElement("span");span.textContent=text;button.append(span);
    }
    button.addEventListener("click",()=>{select(i,true);});
    row.append(button);list.append(row);items.push(button);
  });
  if(!tracks.length){
    const row=document.createElement("li");row.textContent="Zoznam je zatiaľ prázdny.";list.append(row);
  }
  for(const name of ["loadedmetadata","durationchange","timeupdate","seeked"])
    audio.addEventListener(name,updateTime);
  audio.addEventListener("play",updatePlaying);
  audio.addEventListener("pause",updatePlaying);
  audio.addEventListener("playing",()=>{setStatus("");updatePlaying();});
  audio.addEventListener("waiting",()=>{if(!audio.paused)setStatus("Načítavam skladbu…");});
  audio.addEventListener("ended",()=>{updatePlaying();advance(1,true);});
  audio.addEventListener("error",()=>{
    if(loaded===selected)setStatus("MP3 súbor sa nepodarilo načítať. Skontrolujte, či je nahratý na webe.",true);
    updatePlaying();
  });
  audio.addEventListener("volumechange",updateVolume);
  updateSelection();
  updateVolume();
  // Skús prehrávanie po načítaní. Rešpektuj blokovanie automatického zvuku v prehliadači.
  if(tracks.length) void start(true);
})();

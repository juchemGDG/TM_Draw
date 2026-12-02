"use strict";
(()=>{const menus=[...document.querySelectorAll(".app-menu")];const close=()=>menus.forEach(m=>m.open=false);for(const m of menus)m.addEventListener("toggle",()=>{if(m.open){for(const n of menus)if(n!==m)n.open=false;for(const b of m.querySelectorAll("[data-command]")){const target=document.getElementById(b.dataset.command);b.disabled=target.disabled}}});document.addEventListener("click",ev=>{const b=ev.target.closest("[data-command],[data-reveal]");if(b){if(b.dataset.command){const target=document.getElementById(b.dataset.command);if(!target.disabled)target.click()}else{const target=document.getElementById(b.dataset.reveal);document.getElementById("showRight").checked=true;document.getElementById("showRight").dispatchEvent(new Event("change"));target.querySelector("details").open=true;target.scrollIntoView({block:"nearest"})}close();return}if(!ev.target.closest(".app-menu"))close();else if(ev.target.closest(".menu-panel button")&&!ev.target.disabled)close()});document.addEventListener("keydown",ev=>{if(ev.key==="Escape")close()});document.getElementById("helpOpen").onclick=document.getElementById("btn-help-side").onclick=()=>document.getElementById("helpDialog").showModal();document.getElementById("helpClose").onclick=()=>document.getElementById("helpDialog").close()})();

(()=>{const get=id=>document.getElementById(id),work=get("workspace"),defaults={left:240,right:250},minimum={left:150,right:180},width={...defaults},visible={left:true,right:true};const saved=readUiPref("panels",{})||{};for(const side of ["left","right"]){if(Number.isFinite(saved.width?.[side]))width[side]=Math.max(minimum[side],Math.min(480,saved.width[side]));if(typeof saved.visible?.[side]==="boolean")visible[side]=saved.visible[side]}const narrow=()=>window.matchMedia("(max-width: 800px)").matches;if(narrow()){visible.left=false;visible.right=false}const persist=()=>{if(!narrow())writeUiPref("panels",{width,visible})};const cap=s=>s[0].toUpperCase()+s.slice(1);function limit(side,n){const other=side==="left"?"right":"left",available=work.clientWidth-(visible[other]?width[other]+6:0)-6-240;return Math.max(minimum[side],Math.min(480,Math.max(minimum[side],available),n))}function refresh(){const max=Math.max(0,work.clientWidth-12-200);let l=visible.left?width.left:0,r=visible.right?width.right:0;if(l+r>max){const ratio=max/(l+r||1);l=Math.floor(l*ratio);r=Math.floor(r*ratio)}work.style.setProperty("--left-width",l+"px");work.style.setProperty("--right-width",r+"px");for(const side of ["left","right"]){const c=cap(side);work.classList.toggle(side+"-hidden",!visible[side]);get("show"+c).checked=visible[side];get("toggle"+c).setAttribute("aria-pressed",String(visible[side]));get(side+"Splitter").setAttribute("aria-valuenow",String(width[side]));get(side+"Panel").inert=!visible[side];get(side+"Splitter").tabIndex=visible[side]?0:-1}persist()}for(const side of ["left","right"]){const c=cap(side),split=get(side+"Splitter");get("show"+c).onchange=ev=>{visible[side]=ev.target.checked;refresh()};get("toggle"+c).onclick=()=>{visible[side]=!visible[side];refresh()};get("hide"+c).onclick=()=>{visible[side]=false;refresh();get("toggle"+c).focus()};let start=null;split.onpointerdown=ev=>{if(ev.button!==0)return;ev.preventDefault();start={x:ev.clientX,w:get(side+"Panel").getBoundingClientRect().width};split.setPointerCapture(ev.pointerId);split.classList.add("dragging");document.body.classList.add("resizing-panels")};split.onpointermove=ev=>{if(!start)return;width[side]=limit(side,start.w+(side==="left"?1:-1)*(ev.clientX-start.x));refresh()};const end=()=>{start=null;split.classList.remove("dragging");document.body.classList.remove("resizing-panels")};split.onpointerup=split.onpointercancel=split.onlostpointercapture=end;split.ondblclick=()=>{width[side]=defaults[side];refresh()};split.onkeydown=ev=>{if(!["ArrowLeft","ArrowRight","Home"].includes(ev.key))return;ev.preventDefault();width[side]=ev.key==="Home"?defaults[side]:limit(side,width[side]+(ev.key==="ArrowRight"?1:-1)*(side==="left"?1:-1)*(ev.shiftKey?50:10));refresh()}}get("resetPanels").onclick=()=>{Object.assign(width,defaults);visible.left=visible.right=true;refresh()};window.addEventListener("resize",refresh);refresh()})();

(()=>{const b=document.getElementById("fullscreenToggle"),root=document.documentElement,menu=document.querySelector('[data-command="fullscreenToggle"]');const refresh=()=>{const active=!!document.fullscreenElement;b.textContent=active?"⛶ Vollbild beenden":"⛶ Vollbild";b.setAttribute("aria-pressed",String(active));if(menu)menu.textContent=active?"Vollbild beenden":"Vollbild";};b.disabled=!document.fullscreenEnabled||!root.requestFullscreen;b.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch(e){document.getElementById("status").textContent="Vollbild nicht verfügbar: "+e.message}refresh()};document.addEventListener("fullscreenchange",refresh);refresh();for(const id of ["gridToggle","snap","objectSnap","showSnapPoints"]){const c=document.getElementById(id),v=readUiPref("toggle."+id,c.checked);if(typeof v==="boolean"){c.checked=v;c.dispatchEvent(new Event("change"))}c.addEventListener("change",()=>writeUiPref("toggle."+id,c.checked))}document.getElementById("resetUi").onclick=async()=>{if(!await askConfirm("Alle gespeicherten Oberflächeneinstellungen zurücksetzen? Die Zeichnung bleibt unverändert."))return;document.getElementById("resetPanels").click();propertyOpen.clear();writeUiPref("properties",{});for(const d of document.querySelectorAll(".palette-category"))d.open=["Bauteile","Lager und Einspannungen","Kräfte und Lasten"].includes(d.querySelector("summary").textContent);for(const d of document.querySelectorAll(".palette-settings,#alignmentTools details,#mirrorTools details,#objectDetails"))d.open=false;for(const id of ["gridToggle","snap","objectSnap","showSnapPoints"]){const c=document.getElementById(id);c.checked=true;c.dispatchEvent(new Event("change"))}properties();document.getElementById("status").textContent="Oberflächeneinstellungen zurückgesetzt"};})();

(()=>{const get=id=>document.getElementById(id);get("manualOpen").onclick=()=>window.open("TM-Draw_Kurzanleitung.pdf","_blank","noopener");get("historyOpen").onclick=()=>get("historyDialog").showModal();get("historyClose").onclick=()=>get("historyDialog").close()})();

/* Schmale Screens/iPad (wie im PAP-Editor): Menüleiste hinter ⋮,
   Seitenleisten als Overlays. Ein Tipp auf die Zeichenfläche schließt sie,
   nach der Wahl eines Symbols schließt die Symbolleiste, damit man es
   direkt platzieren kann. */
(()=>{
  const get=id=>document.getElementById(id);
  const narrow=()=>window.matchMedia("(max-width: 800px)").matches;
  const menubar=get("menubar");
  const closeMenu=()=>menubar.classList.remove("open");
  get("menu-toggle").onclick=()=>menubar.classList.toggle("open");
  get("menu-overlay").onclick=closeMenu;
  // Aktion im Dropdown gewählt (kein Menütitel) → Dropdown schließen
  menubar.addEventListener("click",ev=>{
    if(ev.target.closest("button")&&!ev.target.closest("summary"))closeMenu();
  });
  const hide=side=>{const box=get("show"+side);if(box.checked){box.checked=false;box.dispatchEvent(new Event("change"))}};
  get("canvas-container").addEventListener("pointerdown",()=>{if(narrow()){hide("Left");hide("Right")}},true);
  get("palette").addEventListener("click",ev=>{if(narrow()&&ev.target.closest(".palette-items button"))hide("Left")});
})();

/* Löschen auch mit der ⌫-Taste (Mac-Tastaturen haben keine Entf-Taste).
   editor.js reagiert nur auf "Delete"; hier wird "Backspace" ergänzt.
   Wie im Editor: nicht beim Tippen in Eingabefeldern und nicht in Dialogen. */
document.addEventListener("keydown",ev=>{
  if(ev.key!=="Backspace"||ev.ctrlKey||ev.metaKey||ev.altKey)return;
  if(ev.target.closest("input,textarea,select,[contenteditable],dialog"))return;
  ev.preventDefault();   // verhindert in manchen Browsern "Seite zurück"
  const del=document.getElementById("delete");
  if(!del.disabled)del.click();
});

/* Tastenkürzel wie im PAP-Editor (ergänzt die Kürzel aus editor.js):
   Strg/⌘+A alles auswählen, Strg/⌘+C/X/V kopieren/ausschneiden/einfügen,
   Strg/⌘+D duplizieren, Pfeiltasten verschieben (ein Rasterkästchen,
   mit Shift eine Zeichnungseinheit).
   Nutzt die globalen Variablen/Funktionen aus editor.js (elements,
   selection, render, properties, checkpoint …). */
(()=>{
  const get=id=>document.getElementById(id);
  let clipboard=[];   // tiefe Kopien der zuletzt kopierten Elemente

  // Nur reagieren, wenn nicht getippt wird und kein Dialog offen ist
  const busy=ev=>ev.target.closest("input,textarea,select,[contenteditable]")||document.querySelector("dialog[open]");

  function selectAll(){
    selection.clear();
    for(const e of elements)selection.add(e.id);
    selected=elements.at(-1)?.id||null;
    render();properties();
    get("status").textContent=elements.length+" Elemente ausgewählt";
  }

  function copySelection(){
    clipboard=elements.filter(e=>selection.has(e.id)).map(e=>JSON.parse(JSON.stringify(e)));
    if(clipboard.length)get("status").textContent=clipboard.length+" Element(e) kopiert";
    return clipboard.length>0;
  }

  // Einfügen über die vorhandene Duplizieren-Funktion: fehlende Originale
  // (gelöscht oder auf einer anderen Seite) werden kurz als Vorlage
  // eingesetzt, dupliziert und wieder entfernt.
  function paste(){
    if(!clipboard.length)return;
    const present=new Set(elements.map(e=>e.id));
    const temps=clipboard.filter(e=>!present.has(e.id)).map(e=>JSON.parse(JSON.stringify(e)));
    elements.push(...temps);
    selection.clear();
    for(const e of clipboard)selection.add(e.id);
    get("duplicate").click();               // wählt danach die Kopien aus
    const tempIds=new Set(temps.map(e=>e.id));
    if(tempIds.size)for(let i=elements.length-1;i>=0;i--)if(tempIds.has(elements[i].id))elements.splice(i,1);
    render();properties();checkpoint();
    get("status").textContent=clipboard.length+" Element(e) eingefügt";
  }

  // Verschieben mit den Pfeiltasten – wie Ziehen mit der Maus
  function nudge(dx,dy,fine){
    if(!selection.size||!guardEdit())return;
    const moving=new Set(selection);
    const items=elements.filter(e=>moving.has(e.id));
    if(items.length===1&&!items[0].anchors){
      const e=items[0];
      // Feine Schritte: Rasterfang kurz aus, sonst rundet moveElement zurück
      const box=get("snap"),wasOn=box.checked;
      if(fine)box.checked=false;
      if(!e.forceRef)moveElement(e,{x:e.x+dx,y:e.y+dy});
      box.checked=wasOn;
    }else{
      for(const item of items){
        if(item.forceRef&&!moving.has(item.forceRef))delete item.forceRef;
        if(item.link&&moving.has(item.link.beam))continue;   // folgt dem Balken
        delete item.link;
        if(item.anchors){item.anchors=item.anchors.map(a=>a.id&&moving.has(a.id)?a:{x:a.x+dx,y:a.y+dy});continue}
        item.x+=dx;item.y+=dy;
      }
    }
    render();properties();checkpoint();
  }

  const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};

  document.addEventListener("keydown",ev=>{
    if(busy(ev))return;
    const mod=ev.ctrlKey||ev.metaKey,key=ev.key.toLowerCase();
    if(mod&&!ev.altKey&&!ev.shiftKey){
      if(key==="a"){ev.preventDefault();selectAll();return}
      if(key==="c"){if(copySelection())ev.preventDefault();return}
      if(key==="x"){if(copySelection()){ev.preventDefault();if(!get("delete").disabled)get("delete").click()}return}
      if(key==="v"){if(clipboard.length){ev.preventDefault();paste()}return}
      if(key==="d"){ev.preventDefault();if(!get("duplicate").disabled)get("duplicate").click();checkpoint();return}
    }
    if(arrows[ev.key]&&!mod&&!ev.altKey&&selection.size){
      ev.preventDefault();
      const step=ev.shiftKey||!get("snap").checked?1:20;   // 20 = ein Rasterkästchen
      nudge(arrows[ev.key][0]*step,arrows[ev.key][1]*step,step===1);
    }
  });
})();

/* iPad/Touch: mit zwei Fingern verschieben und zoomen (Pinch).
   Ein zweiter Finger startet die Geste; was der erste Finger kurz zuvor
   ausgelöst hat (Symbol platziert, Element angefasst, Auswahlrahmen),
   wird zurückgenommen. Die Ereignisse werden in der Capture-Phase am
   Container abgefangen, bevor editor.js sie an der Zeichenfläche sieht.
   Nutzt globale Funktionen aus editor.js: state, restorePageState,
   view, zoomAt, point, render, properties. */
(()=>{
  const box=document.getElementById("canvas-container");
  const touches=new Map();     // Finger-ID → letzte Bildschirmposition
  let before=null;             // Zustand beim Aufsetzen des ersten Fingers
  let gesture=null;            // läuft gerade eine Zwei-Finger-Geste?

  const mid=()=>{const [a,b]=[...touches.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}};

  function undoFirstFinger(){
    if(marquee){marquee.node?.remove();marquee=null}
    drag=null;pan=null;
    if(state()!==before.state){
      restoring=true;restorePageState(JSON.parse(before.state));restoring=false;
      lastState=before.state;
    }
    dimDraft=before.dimDraft;polyDraft=before.polyDraft;
    selection.clear();for(const id of before.selection)selection.add(id);
    selected=before.selected;
    // Werkzeug wieder aktivieren, falls der erste Finger es beendet hat
    placing=before.placing;canvas.style.cursor=before.cursor;
    for(const btn of palette.querySelectorAll("button"))btn.classList.toggle("active",btn===before.tool);
    document.getElementById("status").textContent=before.status;
    render();properties();
  }

  box.addEventListener("pointerdown",ev=>{
    if(ev.pointerType!=="touch")return;
    touches.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(touches.size===1&&!gesture){
      before={state:state(),dimDraft:dimDraft&&JSON.parse(JSON.stringify(dimDraft)),polyDraft:JSON.parse(JSON.stringify(polyDraft)),selection:[...selection],selected,placing,tool:palette.querySelector("button.active"),status:document.getElementById("status").textContent,cursor:canvas.style.cursor};
      return;   // erster Finger: normal an den Editor weitergeben
    }
    ev.stopPropagation();ev.preventDefault();
    if(touches.size===2&&!gesture){
      for(const id of touches.keys())if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
      if(before)undoFirstFinger();
      gesture=mid();
    }
  },true);

  box.addEventListener("pointermove",ev=>{
    if(ev.pointerType!=="touch"||!touches.has(ev.pointerId))return;
    touches.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(!gesture)return;
    ev.stopPropagation();ev.preventDefault();
    if(touches.size<2)return;
    const now=mid(),v=canvas.viewBox.baseVal,s=canvas.getScreenCTM().a;
    // Verschieben: Ansicht folgt der Fingermitte
    view(v.x-(now.x-gesture.x)/s,v.y-(now.y-gesture.y)/s,v.width,v.height);
    // Zoomen um die Fingermitte (Faktor > 1 = verkleinern, wie beim Mausrad)
    if(gesture.d>10&&now.d>10)zoomAt(point({clientX:now.x,clientY:now.y}),gesture.d/now.d);
    gesture=now;
  },true);

  for(const name of ["pointerup","pointercancel"])box.addEventListener(name,ev=>{
    if(ev.pointerType!=="touch")return;
    touches.delete(ev.pointerId);
    if(!gesture)return;
    ev.stopPropagation();
    if(!touches.size){gesture=null;before=null}
  },true);

  // Safari: eigenes Seiten-Zoomen per Pinch unterbinden
  document.addEventListener("gesturestart",ev=>ev.preventDefault());

  // Zoom-Knöpfe neben dem Zoomfeld (Faktor wie beim Mausrad)
  const zoomCenter=f=>{const v=canvas.viewBox.baseVal;zoomAt({x:v.x+v.width/2,y:v.y+v.height/2},f)};
  document.getElementById("zoomOut").onclick=()=>zoomCenter(1.25);
  document.getElementById("zoomIn").onclick=()=>zoomCenter(0.8);
})();

/* Symbol aus der Leiste auf die Zeichenfläche ziehen – mit Maus und Finger.
   Sobald der Zeiger über der Zeichenfläche ist, erscheint das echte Bauteil
   und folgt ihm (inkl. Einrasten am Balken, Fangpunkte sichtbar). Außerhalb
   der Fläche zeigt eine kleine Vorschau das Symbol; dort loslassen oder Esc
   bricht ab. Ersetzt das Browser-Drag-and-drop von editor.js, das nur ein
   Bild des Knopfes zeigt und mit dem Finger nicht zuverlässig funktioniert.
   Finger: senkrecht wischen scrollt weiter die Leiste (touch-action: pan-y),
   waagerecht ziehen nimmt das Symbol mit.
   Nutzt aus editor.js: add, moveElement, point, select, render, checkpoint. */
(()=>{
  const pal=document.getElementById("palette");
  const narrow=()=>window.matchMedia("(max-width: 800px)").matches;
  let start=null;          // Zeiger gedrückt auf einem Symbol
  let item=null;           // gerade mitgezogenes Bauteil auf der Zeichenfläche
  let ghost=null;          // Vorschau außerhalb der Zeichenfläche
  let swallowClick=false;

  // Symboltyp eines Knopfes über sein dragstart-Ereignis erfragen
  function typeOf(btn){
    try{const dt=new DataTransfer();btn.dispatchEvent(new DragEvent("dragstart",{dataTransfer:dt}));return dt.getData("text/plain")}
    catch{return ""}
  }

  // echtes Browser-Drag-and-drop abschalten (künstliche Ereignisse aus typeOf erlauben)
  pal.addEventListener("dragstart",ev=>{if(ev.isTrusted)ev.preventDefault()},true);

  function showGhost(ev){
    if(!ghost){
      ghost=document.createElement("div");
      ghost.className="palette-ghost";
      ghost.append(start.btn.querySelector("svg").cloneNode(true));
      document.body.append(ghost);
    }
    ghost.hidden=false;
    ghost.style.left=ev.clientX+"px";
    ghost.style.top=ev.clientY+"px";
  }

  function removeItem(){
    const i=elements.findIndex(e=>e.id===item);
    if(i>=0)elements.splice(i,1);
    item=null;
    select(null);
  }

  function finish(){
    ghost?.remove();ghost=null;
    placing=null;
    for(const b of pal.querySelectorAll("button"))b.classList.remove("active");
    document.body.classList.remove("palette-dragging");
    start=null;
    render();
  }

  pal.addEventListener("pointerdown",ev=>{
    const btn=ev.target.closest(".palette-items button[draggable=true]");
    if(!btn||ev.button!==0)return;
    start={x:ev.clientX,y:ev.clientY,btn,id:ev.pointerId,touch:ev.pointerType==="touch",moving:false};
  });

  window.addEventListener("pointermove",ev=>{
    if(!start||ev.pointerId!==start.id)return;
    if(!start.moving){
      const dx=ev.clientX-start.x,dy=ev.clientY-start.y;
      if(start.touch?(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)):Math.hypot(dx,dy)<5)return;
      start.moving=true;
      start.type=typeOf(start.btn);
      if(!start.type){start=null;return}
      placing=start.type;                       // zeigt die Fangpunkte aller Balken
      document.body.classList.add("palette-dragging");
      if(narrow()){const box=document.getElementById("showLeft");box.checked=false;box.dispatchEvent(new Event("change"))}
    }
    const over=document.elementFromPoint(ev.clientX,ev.clientY)?.closest("#canvas");
    if(over){
      if(ghost)ghost.hidden=true;
      const e=item&&elements.find(n=>n.id===item);
      if(e){moveElement(e,point(ev));render();properties()}
      else{add(start.type,point(ev));item=elements.at(-1)?.id;placing=start.type;render()}
    }else{
      if(item)removeItem();
      showGhost(ev);
    }
  });

  window.addEventListener("pointerup",ev=>{
    if(!start||ev.pointerId!==start.id)return;
    if(start.moving){
      // ein direkt folgender Klick soll kein Werkzeug aktivieren (nicht jeder Browser schickt einen)
      swallowClick=true;setTimeout(()=>{swallowClick=false},400);
      const keep=item;item=null;
      finish();
      if(keep){select(keep);checkpoint()}
    }else start=null;
  });

  const cancel=()=>{if(start?.moving){if(item)removeItem();finish()}else start=null};
  window.addEventListener("pointercancel",cancel);
  document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&start?.moving)cancel()},true);

  pal.addEventListener("click",ev=>{if(swallowClick){swallowClick=false;ev.stopPropagation();ev.preventDefault()}},true);
})();

"use strict";
/* Eigene Dialoge im Stil des PAP-Editors statt der Browser-Meldungen
   alert/confirm/prompt. Wird vor editor.js geladen.

   - alert(text)            → wird hier ersetzt; editor.js ruft es unverändert auf
   - await askConfirm(text) → true bei OK, false bei Abbrechen/Esc
   - await askPrompt(text, vorgabe) → eingegebener Text oder null

   confirm/prompt lassen sich nicht einfach ersetzen, weil der Browser dort
   anhält, bis geantwortet wird. Die Aufrufstellen in editor.js warten
   deshalb mit await auf askConfirm/askPrompt. */

function tmDialog({title,text,value,okText="OK",cancelText=null}){
  return new Promise(resolve=>{
    const dialog=document.createElement("dialog");
    dialog.className="tm-dialog";
    const heading=document.createElement("h2");
    heading.textContent=title;
    const body=document.createElement("p");
    body.className="tm-dialog-text";
    body.textContent=text;               // als Text, nie als HTML
    dialog.append(heading,body);

    let field=null;
    if(value!==undefined){
      field=document.createElement("input");
      field.type="text";
      field.value=value;
      field.autocomplete="off";
      field.spellcheck=false;
      dialog.append(field);
    }

    const row=document.createElement("div");
    row.className="dialog-buttons";
    let result=field?null:cancelText?false:undefined;   // Ergebnis bei Esc
    if(cancelText){
      const cancel=document.createElement("button");
      cancel.type="button";
      cancel.textContent=cancelText;
      cancel.onclick=()=>dialog.close();
      row.append(cancel);
    }
    const ok=document.createElement("button");
    ok.type="button";
    ok.className="btn-primary";
    ok.textContent=okText;
    ok.onclick=()=>{result=field?field.value:cancelText?true:undefined;dialog.close()};
    row.append(ok);
    dialog.append(row);

    if(field)field.addEventListener("keydown",ev=>{if(ev.key==="Enter"){ev.preventDefault();ok.click()}});
    dialog.addEventListener("close",()=>{dialog.remove();resolve(result)});

    document.body.append(dialog);
    dialog.showModal();
    if(field){field.focus();field.select()}else ok.focus();
  });
}

function askConfirm(text){return tmDialog({title:"Bitte bestätigen",text,cancelText:"Abbrechen"})}
function askPrompt(text,value=""){return tmDialog({title:"Eingabe",text,value:String(value??""),cancelText:"Abbrechen"})}

// Hinweise ohne Rückfrage: blockieren nicht, das Programm läuft weiter
window.alert=text=>{tmDialog({title:"Hinweis",text:String(text)})};

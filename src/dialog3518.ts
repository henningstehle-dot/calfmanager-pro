let asking=false
export function ask18(text:string, accept='Bestätigen', title='Bitte bestätigen', cancel='Abbrechen'):Promise<boolean>{
 if(asking)return Promise.resolve(false)
 if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return Promise.resolve(window.confirm(text))
 asking=true
 return new Promise(resolve=>{
  const box=document.createElement('dialog')
  box.className='confirm18'
  box.setAttribute('aria-labelledby','title18')
  box.setAttribute('aria-describedby','body18')
  const danger=/löschen|entfernen|verwerfen|not-aus aktivieren|nutzer sperren|widerrufen|übertragen\?/i.test(text+' '+accept)
  box.innerHTML='<header><span aria-hidden="true">?</span><h2 id="title18"></h2></header><p id="body18"></p><footer><button type="button" class="stay18" autofocus></button><button type="button" class="yes18"></button></footer>'
  box.querySelector('h2')!.textContent=title
  box.querySelector('p')!.textContent=text
  const [stay,yes]=box.querySelectorAll('button')
  stay.textContent=cancel
  yes.textContent=accept
  if(danger)yes.classList.add('danger18')
  const done=(value:boolean)=>{
   if(!box.isConnected)return
   box.close();box.remove();asking=false;resolve(value)
  }
  stay.onclick=()=>done(false)
  yes.onclick=()=>done(true)
  box.oncancel=e=>{e.preventDefault();done(false)}
  document.body.append(box)
  try{box.showModal()}catch{done(false)}
 })
}
const selector='form[data-draft18],form.calf-entry-dialog,form.event-entry-dialog,form.health-modal,form.task-form,form.farm-settings-form,.account-dialog form'
function mark(e:Event){
 if(!(e.target instanceof Element))return
 if(e.target.closest('.curve-day-picker'))return
 const form=e.target.closest<HTMLFormElement>(selector)
 if(form)form.dataset.changed18='1'
}
document.addEventListener('click',e=>{if(e.target instanceof Element&&e.target.closest('[data-mark18]'))mark(e)},true)
document.addEventListener('input',mark,true)
document.addEventListener('change',mark,true)
const dirty='form[data-changed18]'
window.addEventListener('beforeunload',event=>{
 if(document.querySelector(dirty)){event.preventDefault();event.returnValue=true}
})
export function saved18(scope:string){
 document.querySelectorAll<HTMLFormElement>(scope).forEach(f=>delete f.dataset.changed18)
}
export async function leave18(action:()=>void,scope='form'){
 if(Array.from(document.querySelectorAll('form[aria-busy=true]')).some(f=>f.matches(scope)&&f.querySelector('.save22')))return
 const forms=Array.from(document.querySelectorAll<HTMLFormElement>(dirty)).filter(f=>f.matches(scope))
 if(forms.length){
  if(!await ask18('Deine Änderungen sind noch nicht gespeichert. Wenn du jetzt gehst, gehen diese Eingaben verloren.','Verwerfen','Eingaben verwerfen?','Weiter bearbeiten'))return
  if(forms.some(f=>!f.isConnected))return
  forms.forEach(f=>delete f.dataset.changed18)
 }
 action()
}

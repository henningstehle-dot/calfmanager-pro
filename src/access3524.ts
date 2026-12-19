import type {KeyboardEvent} from 'react'

export function groupKeys24(e:KeyboardEvent<HTMLElement>){
 if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 const items=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > button:enabled'))
 const i=items.indexOf(e.target as HTMLButtonElement)
 if(i<0)return
 e.preventDefault()
 const n=items.length
 const next=items[e.key==='Home'?0:e.key==='End'?n-1:(i+(e.key==='ArrowRight'?1:-1)+n)%n]
 next.focus({preventScroll:true})
 next.scrollIntoView({block:'nearest',inline:'nearest'})
}

export function profileKeys24(e:KeyboardEvent<HTMLElement>,close:()=>void){
 if(e.defaultPrevented||e.nativeEvent.isComposing)return
 const target=e.target as HTMLElement
 if(target.closest('dialog[open],.modal-backdrop')!==e.currentTarget.parentElement)return
 if(e.key==='Escape'&&!target.matches('input,select,textarea,[contenteditable]')){
  e.preventDefault()
  close()
 }
 if(e.key!=='Tab')return
 const items=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:enabled,input:enabled,textarea:enabled,select:enabled,a[href],[tabindex]'))
  .filter(el=>el.tabIndex>=0&&el.getClientRects().length&&!el.closest('[inert]')&&getComputedStyle(el).visibility!=='hidden')
 if(!items.length)return
 const first=items[0],last=items[items.length-1]
 if(e.shiftKey&&target===first){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&target===last){e.preventDefault();first.focus()}
}

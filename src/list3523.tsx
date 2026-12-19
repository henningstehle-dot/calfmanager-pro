import React,{useLayoutEffect,useRef} from 'react'
import {ArrowUp,X} from 'lucide-react'
import './list3523.css'

function visibleRows(){
 return Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-calf23]')).filter(el=>el.getClientRects().length)
}
function jump(y:number){
 window.scrollTo({top:Math.max(0,y),behavior:'instant'})
}
export function useList23(scope:string,inList:boolean,detail:string|undefined,archive:boolean){
 const position=useRef(0)
 const anchor=useRef<{id:string;top:number;y:number;x:number}|null>(null)
 useLayoutEffect(()=>{anchor.current=null;position.current=0},[scope,archive])
 useLayoutEffect(()=>{
  if(!inList){anchor.current=null;return}
  if(detail)return
  const last=anchor.current
  anchor.current=null
  if(last){
   const rows=visibleRows()
   const row=rows.find(el=>el.dataset.calf23===last.id)
   const table=row?.closest('.table-wrap')
   if(table)table.scrollLeft=last.x
   jump(row?window.scrollY+row.getBoundingClientRect().top-last.top:last.y)
   const target=row??rows.find(el=>el.getBoundingClientRect().top>=last.top-5)
   target?.focus({preventScroll:true})
  }else jump(position.current)
  const remember=()=>{position.current=window.scrollY}
  remember()
  window.addEventListener('scroll',remember,{passive:true})
  return ()=>window.removeEventListener('scroll',remember)
 },[scope,inList,detail,archive])
 function remember(button:HTMLButtonElement){
  anchor.current={id:button.dataset.calf23!,top:button.getBoundingClientRect().top,y:window.scrollY,x:button.closest('.table-wrap')?.scrollLeft??0}
 }
 function key(e:React.KeyboardEvent<HTMLButtonElement>){
  if(e.ctrlKey||e.altKey||e.metaKey||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
  const rows=visibleRows()
  const i=rows.indexOf(e.currentTarget)
  const next=e.key==='Home'?0:e.key==='End'?rows.length-1:i+(e.key==='ArrowDown'?1:-1)
  e.preventDefault()
  rows[next]?.focus({preventScroll:true})
  rows[next]?.scrollIntoView({block:'center',inline:'nearest'})
 }
 return {remember,key,reset:()=>{position.current=0;anchor.current=null}}
}

export function Filters23({search,health,sort,reset}:{search:string;health:string;sort:string;reset:()=>void}){
 const healthText:Record<string,string>={green:'Gesund',yellow:'Auffällig',red:'Krank'}
 const sortText:Record<string,string>={oldest:'Älteste zuerst',ear:'Ohrmarke',name:'Name'}
 if(!search.trim()&&!healthText[health]&&!sortText[sort])return null
 return <div className="filters23" role="group" aria-label="Aktive Filter und Sortierung">
  {search.trim()&&<span>Suche „{search.trim()}“</span>}
  {healthText[health]&&<span>{healthText[health]}</span>}
  {sortText[sort]&&<span>Sortiert nach {sortText[sort]}</span>}
  <button type="button" onClick={reset}><X size={16}/>Filter zurücksetzen</button>
 </div>
}
export function Back23(){
 return <button type="button" className="outline back23" onClick={()=>{
  const field=document.querySelector<HTMLInputElement>('#calf-search23')
  field?.scrollIntoView({block:'center'})
  field?.focus({preventScroll:true})
 }}><ArrowUp size={16}/>Zur Suche</button>
}

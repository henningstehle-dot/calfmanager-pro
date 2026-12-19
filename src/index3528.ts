type Event28={calf_id:string;kind:string;event_date:string}
export function eventIndex<T extends Event28>(events:readonly T[]){
 const byCalf=new Map<string,T[]>()
 const recent=new Map<string,Map<string,T>>()
 for(const entry of events){
  let group=byCalf.get(entry.calf_id)
  if(!group){group=[];byCalf.set(entry.calf_id,group)}
  group.push(entry)
  let kinds=recent.get(entry.calf_id)
  if(!kinds){kinds=new Map();recent.set(entry.calf_id,kinds)}
  const last=kinds.get(entry.kind)
  if(!last||last.event_date<entry.event_date)kinds.set(entry.kind,entry)
 }
 return {calfEvents:(id:string)=>byCalf.get(id)??[],latest:(id:string,kind:string)=>recent.get(id)?.get(kind)}
}

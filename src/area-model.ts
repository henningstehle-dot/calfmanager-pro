export type Region={state:string;district:string;government:string};
export const norm=(s:string)=>s.trim().toLocaleLowerCase('de-DE').replace(/\s+/g,' ');
export function resolveRegion(rows:unknown,zip:string,city:string):Region|undefined{
 if(!Array.isArray(rows))return;
 const matches=rows.filter(r=>String(r.postalCode??r.postalcode)===zip&&typeof r.name==='string'&&norm(r.name)===norm(city));
 const regions=matches.map(r=>({state:r.federalState?.name??'',district:r.district?.name??'',government:r.governmentRegion?.name??''}));
 if(!regions.length||regions.some(r=>!r.state||!r.district))return;
 const first=regions[0];if(regions.every(r=>JSON.stringify(r)===JSON.stringify(first)))return first;
}
export function areaName(r:Region){return r.state==='Bayern'&&r.government?r.government:r.state;}
export function shade(n:number){return n===0?'#e7edf1':n<=2?'#b9dbe9':n<=5?'#78b6d0':n<=10?'#3986aa':'#164e73';}

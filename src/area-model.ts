export type Region={state:string;district:string;government:string};
export const norm=(s:string)=>s.trim().toLocaleLowerCase('de-DE').replace(/\s+/g,' ');
const bavarianRegions:Record<string,string>={'091':'Oberbayern','092':'Niederbayern','093':'Oberpfalz','094':'Oberfranken','095':'Mittelfranken','096':'Unterfranken','097':'Schwaben'};
function government(r:any):string{
 const explicit=r.governmentRegion?.name??'';
 if(r.federalState?.name!=='Bayern')return explicit;
 const district=String(r.district?.key??'');
 const municipality=String(r.municipality?.key??'');
 return (/^09[1-7]\d{2}$/.test(district)?bavarianRegions[district.slice(0,3)]:undefined)??(/^09[1-7]\d{5}$/.test(municipality)?bavarianRegions[municipality.slice(0,3)]:undefined)??explicit;
}
export function resolveRegion(rows:unknown,zip:string,city:string):Region|undefined{
 if(!Array.isArray(rows))return;
 const matches=rows.filter(r=>String(r.postalCode??r.postalcode)===zip&&typeof r.name==='string'&&norm(r.name)===norm(city));
 const regions=matches.map(r=>({state:r.federalState?.name??'',district:r.district?.name??'',government:government(r)}));
 if(!regions.length||regions.some(r=>!r.state||!r.district||(r.state==='Bayern'&&!r.government)))return;
 const first=regions[0];if(regions.every(r=>JSON.stringify(r)===JSON.stringify(first)))return first;
}
export function areaName(r:Region){return r.state==='Bayern'&&r.government?r.government:r.state;}
export function shade(n:number){return n===0?'#e7edf1':n<=2?'#b9dbe9':n<=5?'#78b6d0':n<=10?'#3986aa':'#164e73';}

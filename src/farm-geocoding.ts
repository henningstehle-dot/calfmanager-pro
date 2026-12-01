export type GeoHit={lat:string;lon:string;address?:Record<string,string>};
const norm=(s:string)=>s.toLowerCase().normalize('NFKC').replace(/ß/g,'ss').replace(/[^\p{L}\p{N}]/gu,'');
export function confirmedHit(hits:GeoHit[],street:string,zip:string){
 const parts=street.trim().match(/^(.*?)\s+(\d+\s*[a-z]?)$/i);if(!parts)return undefined;
 const valid=hits.filter(h=>{const a=h.address;if(!a||a.country_code!=='de'||a.postcode!==zip||norm(a.house_number??'')!==norm(parts[2]))return false;const roads=[a.road,a.pedestrian,a.residential].filter(Boolean);const names=roads.length?roads:[a.hamlet,a.village,a.suburb,a.locality,a.neighbourhood].filter(Boolean);return names.some(road=>norm(road)===norm(parts[1]))&&Number.isFinite(Number(h.lat))&&Number.isFinite(Number(h.lon))&&Number(h.lat)>=47&&Number(h.lat)<=56&&Number(h.lon)>=5&&Number(h.lon)<=16;});
 const first=valid[0];if(!first||valid.some(h=>Math.hypot(Number(h.lat)-Number(first.lat),Number(h.lon)-Number(first.lon))>0.0005))return undefined;return first;
}

export type StoredGeo={farm_id:string;street_address:string;postal_code:string;city:string;lat:number;lon:number;provider:'nominatim'|'photon';verified_at:string};
export function matchesStored(row:StoredGeo, farm:{id:string;street_address:string|null;postal_code:string|null;city:string|null}){
 return row.farm_id===farm.id&&row.street_address===farm.street_address&&row.postal_code===farm.postal_code&&row.city===farm.city&&Number.isFinite(row.lat)&&Number.isFinite(row.lon)&&row.lat>=47&&row.lat<=56&&row.lon>=5&&row.lon<=16;
}
export function photonHits(data:unknown):GeoHit[]{
 const features=(data as {features?:unknown[]})?.features;if(!Array.isArray(features))return [];
 return features.flatMap(item=>{const f=item as {geometry?:{coordinates?:number[]};properties?:Record<string,string>};const p=f.properties,c=f.geometry?.coordinates;if(!p||!c||c.length<2||p.type!=='house')return [];return [{lat:String(c[1]),lon:String(c[0]),address:{country_code:(p.countrycode??'').toLowerCase(),postcode:p.postcode??'',house_number:p.housenumber??'',road:p.street??'',hamlet:p.district??p.locality??p.name??''}}];});
}

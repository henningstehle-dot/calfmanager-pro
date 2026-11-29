export type GeoHit={lat:string;lon:string;address?:Record<string,string>};
const norm=(s:string)=>s.toLowerCase().normalize('NFKC').replace(/ß/g,'ss').replace(/[^\p{L}\p{N}]/gu,'');
export function confirmedHit(hits:GeoHit[],street:string,zip:string){
 const parts=street.trim().match(/^(.*?)\s+(\d+\s*[a-z]?)$/i);if(!parts)return undefined;
 const valid=hits.filter(h=>{const a=h.address;if(!a||a.country_code!=='de'||a.postcode!==zip||norm(a.house_number??'')!==norm(parts[2]))return false;const road=a.road??a.pedestrian??a.residential??a.hamlet??a.village??a.suburb??'';return norm(road)===norm(parts[1])&&Number.isFinite(Number(h.lat))&&Number.isFinite(Number(h.lon))&&Math.abs(Number(h.lat))<=90&&Math.abs(Number(h.lon))<=180;});
 const first=valid[0];if(!first||valid.some(h=>Math.hypot(Number(h.lat)-Number(first.lat),Number(h.lon)-Number(first.lon))>0.0005))return undefined;return first;
}

export type Weaning={start_date:string;days:number;liters:number;milk_type?:'whole'|'mat';grams_per_liter?:number;feedings_per_day?:number};
export function weaningDay(w:Weaning,date:string){return Math.max(0,Math.floor((Date.parse(date+'T00:00:00Z')-Date.parse(w.start_date+'T00:00:00Z'))/86400000)+1)}
export function weaningLiters(w:Weaning,date:string){return Math.max(0,w.liters*(1-Math.min(w.days,weaningDay(w,date))/w.days))}
export function weaningLabel(w:Weaning,date:string){const day=weaningDay(w,date);return day>=w.days?'Abgetränkt':`Abtränken – Tag ${day}/${w.days}`}

export function roundFeedingPortion(liters:number):number{return Math.max(0,Math.round((liters+Number.EPSILON)*2)/2)}

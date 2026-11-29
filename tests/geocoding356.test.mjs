import test from 'node:test';
import assert from 'node:assert/strict';
import {confirmedHit,photonHits,matchesStored} from '../src/farm-geocoding.ts';
test('Photon house result preserves coordinate order and rejects locality results',()=>{
 const feature={geometry:{coordinates:[12.3,49.9]},properties:{type:'house',countrycode:'DE',postcode:'95643',housenumber:'2',district:'Gründlbach'}};
 const hits=photonHits({features:[feature,{...feature,properties:{...feature.properties,type:'city'}}]});
 assert.equal(hits.length,1);assert.equal(confirmedHit(hits,'Gründlbach 2','95643')?.lat,'49.9');
 assert.equal(confirmedHit(hits,'Gründlbach 10','95643'),undefined);
});
test('stored position is invalidated on address change',()=>{
 const row={farm_id:'a',street_address:'Gründlbach 2',postal_code:'95643',city:'Tirschenreuth',lat:49.9,lon:12.3};
 const farm={...row,id:'a'};assert.equal(matchesStored(row,farm),true);assert.equal(matchesStored(row,{...farm,street_address:'Gründlbach 10'}),false);assert.equal(matchesStored({...row,lat:0},farm),false);
});

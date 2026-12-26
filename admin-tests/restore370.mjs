import {PGlite} from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
const src=fs.readFileSync('supabase/migration_3_5_16.sql','utf8')
const piece=(from,to)=>src.slice(src.indexOf(from),src.indexOf(to))
const val=async sql=>Object.values((await db.query(sql)).rows[0])[0]
try{
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create table farms(id int);create table farm_members(farm_id int,user_id int);
 create table calves(id int,farm_id int);create table calf_events(id int,farm_id int,calf_id int);
 insert into farms values(1),(2);insert into farm_members values(1,1),(2,2);
 insert into calves values(10,1),(20,2);insert into calf_events values(1,1,10),(2,2,20);`
 +piece('create schema if not exists cm_safe16','create or replace function cm_safe16.watch')
 +piece('create or replace function cm_safe16.restore_copy','create or replace function public.cm_trial_3516'))
 await db.exec('select cm_safe16.capture();insert into calves values(30,2)')
 const restore=()=>db.exec('select cm_safe16.restore_copy(day,false) from cm_safe16.copies')
 await restore()
 assert.equal(await val('select count(*)::int from calves'),3)
 assert.equal(await val("select sizes->>'calves' from cm_safe16.copies"),'2')
 assert.equal(await val("select tested is not null from cm_safe16.copies"),true)
 await db.exec("update cm_safe16.copies set payload=jsonb_set(payload,'{calf_events,0,farm_id}','99')")
 await assert.rejects(restore(),/Verknüpfungen/)
 assert.equal(await val("select count(*)::int from pg_namespace where nspname like 'cm_restore_%'"),0)
 console.log('Interne Probe mit zwei Testbetrieben OK, fehlerhafte Zuordnung erkannt')
}finally{await db.close()}

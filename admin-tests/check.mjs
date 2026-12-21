import {PGlite} from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite(),admin=crypto.randomUUID(),support=crypto.randomUUID(),tech=crypto.randomUUID(),farm=crypto.randomUUID()
const exec=s=>db.exec(s)
const one=async(s,args=[])=>Object.values((await db.query(s,args)).rows[0])[0]
const call=(op='read',p={})=>one('select public.cm_admin_362($1)',[JSON.stringify({op,...p})])
const switchTo=(id,aal='aal2')=>exec("set test.uid='"+id+"';set test.aal='"+aal+"'")
await exec(`create role anon;create role authenticated;create schema auth;create schema cm_safe16;
create table auth.users(id uuid primary key,email text);insert into auth.users values('${support}','one@example.test'),('${admin}','admin@example.test'),('${tech}','two@example.test');
create table auth.mfa_factors(user_id uuid,status text,factor_type text);
create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('aal',current_setting('test.aal'))$$;
create table platform_admins(user_id uuid);insert into platform_admins values('${admin}');
create function is_platform_admin() returns boolean language sql as $$select exists(select from public.platform_admins where user_id=auth.uid())$$;
create function cm_check_3515() returns void language plpgsql as $$begin return;end$$;
create table farms(id uuid primary key,name text,created_at timestamptz default now());insert into farms values('${farm}','Musterhof');
create table cm_safe16.monitor(id int,checked timestamptz,alerts text[]);insert into cm_safe16.monitor values(1,now(),array['Sicherung fehlt']);`)
const sql=fs.readFileSync('supabase/migration_3_6_2.sql','utf8')
await exec(sql);await exec(sql)
await exec('set role anon')
await assert.rejects(call())
await exec('set role authenticated')
await switchTo(support)
assert.deepEqual(await call(),{})
await assert.rejects(call('note',{farm,text:'Geheim'}))
await assert.rejects(one('select * from cm362.log'))
await switchTo(admin,'aal1')
assert.equal((await call()).verify,'setup')
const grant=(uid,rights,version)=>call('roles',{uid,rights,reason:'Test',version})
await assert.rejects(grant(support,['tech']))
await switchTo(admin)
await assert.rejects(grant(admin,[]))
await grant(support,['service']);await grant(tech,['tech'])
await assert.rejects(grant(support,[]))
const root=await call()
assert.equal(root.tickets.length,1)
await switchTo(support,'aal1')
await assert.rejects(call('history',{farm}))
await switchTo(support)
await call('note',{farm,text:'Rückruf'})
assert.equal((await call('history',{farm}))[0].reason,'Rückruf')
await call('create',{farm,text:'Support',priority:2})
await assert.rejects(call('create',{farm,text:'Support',priority:2}))
const a=await call()
assert.equal(a.tickets.length,1)
assert.equal(a.team,null)
const t=a.tickets[0]
await call('claim',t)
await assert.rejects(call('close',{...t,reason:'Gelöst'}))
await call('close',{...(await call()).tickets[0],reason:'Gelöst'})
await switchTo(tech)
await assert.rejects(call('history',{farm}))
await assert.rejects(grant(support,['tech']))
const d=await call()
assert.equal(d.farms,null)
assert.equal(d.tickets.length,1)
await assert.rejects(call('close',{...d.tickets[0],reason:'gelöst'}))
await exec("reset role;update cm_safe16.monitor set alerts='{}';set role authenticated")
assert.ok((await call()).tickets[0].closed)
await switchTo(admin)
await grant(support,[],root.team.find(a=>a.uid===support).version)
await switchTo(support)
await assert.rejects(call('history',{farm}))
await exec('reset role')
assert.equal(await one("select count(*)::int from pg_trigger where tgrelid='public.farms'::regclass and not tgisinternal"),0)
console.log('OK · Rollen, MFA, Notizen, Bearbeitung, automatische Entwarnung, Entzug')
await db.close()

// Run from the repo root with @electric-sql/pglite installed:
// node tests/studio-postgres.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
try{
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('app.test_uid',true),'')::uuid
    $$;
    grant usage on schema auth to authenticated,anon;`);
  await db.exec(await readFile(new URL('../supabase/migrations/20261211232000_chispas_studio.sql',import.meta.url),'utf8'));
  const u=i=>'1ecaa1ce-ad77-4ca9-ab84-10371caa391'+i,k=i=>'466a8faf-eda6-43e3-8b20-220e2f3c568'+i;
  await db.query('insert into auth.users values($1),($2)',[u(1),u(2)]);
  async function ident(user,role){
    await db.exec('reset role');
    await db.query("select set_config('app.test_uid',$1,false)",[user]);
    if(!['anon','authenticated','service_role'].includes(role))throw new Error('Unknown fixture role');
    await db.exec('set role '+role);
  }
  const get=async(q,params)=>(await db.query(q,params)).rows[0]?.a;
  const save=(i,title='Ejemplo',meta={})=>get('select public.chispas_studio_save($1,$2::jsonb) a',
    [k(i),JSON.stringify({title,template:'quiz',...meta})]);

  await ident('','anon');
  await assert.rejects(get('select public.chispas_workshop_quota() a'),/permission denied/);
  await assert.rejects(save(1),/permission denied/);
  await ident(u(1),'authenticated');
  assert.equal((await get('select public.chispas_workshop_quota() a')).remaining,3);
  assert.equal((await save(1)).remaining,2);
  assert.equal((await save(1,'Ejemplo editado')).remaining,2);
  assert.equal((await save(1,'Ejemplo editado')).remaining,2);
  assert.equal((await save(2)).remaining,1);
  assert.equal((await save(3)).remaining,0);
  await assert.rejects(save(4,'Cuarto',{plan:'pro',user_id:u(2)}),/workshop_quota_reached/);
  await assert.rejects(save(3,' '),/workshop_invalid_draft/);
  await assert.rejects(save(3,'Ejemplo',{image:'A'.repeat(770000)}),/workshop_invalid_draft/);
  assert.equal((await db.query('select * from public.chispas_studio_list(1,1)')).rows.length,1);
  await assert.rejects(db.query('select * from chispas_studio_private.entitlements'),/permission denied/);

  await ident(u(2),'authenticated');
  assert.equal((await db.query('select * from public.chispas_studio_list()')).rows.length,0);
  assert.equal(await get('select public.chispas_studio_get($1) a',[k(1)]),null);
  assert.equal((await save(1,'Segundo dueño')).remaining,2);

  await ident('','service_role');
  await db.query("insert into chispas_studio_private.entitlements values($1, now()+interval '3 days')",[u(1)]);
  await ident(u(1),'authenticated');
  assert.deepEqual(await save(4),{plan:'pro',free_limit:3,free_used:3,remaining:null});
  assert.equal((await db.query('select * from public.chispas_studio_list()')).rows.length,4);
  assert.equal((await get('select public.chispas_studio_get($1) a',[k(1)])).title,'Ejemplo editado');

  await ident('','service_role');
  await db.query("update chispas_studio_private.entitlements set valid_until=now()-interval '1 minute' where user_id=$1",[u(1)]);
  await ident(u(1),'authenticated');
  await assert.rejects(save(5),/workshop_quota_reached/);
  assert.equal((await save(4,'Edición después de vencer')).remaining,0);
  console.log('PASS: auth, private owner scope, quota, idempotent save, validation, Pro and expiration');
}finally{await db.close();}

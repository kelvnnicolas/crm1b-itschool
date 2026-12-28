-- Simulate an existing installation with a stage whose UUID was generated at creation.
begin;
insert into organizations(id,name) values('d17d0577-28d5-45a7-96a1-f3b177265be0','Escola original');
insert into lead_stages(organization_id,name,sort_order) values ('d17d0577-28d5-45a7-96a1-f3b177265be0','Novo Lead',10);
commit;
\ir ../supabase/seed.sql
\ir ../supabase/seed.sql
do $$
begin
  assert (select count(*) from lead_stages) = 7;
  assert (select count(*) from contacts) = 8;
  assert (select count(*) from leads) = 8;
  assert (select count(*) from notes) = 8;
  assert (select count(*) from tasks) = 8;
  assert (select sum(deals) from pipeline_summary) = 8;
  assert (select sum(amount) from pipeline_summary where outcome='open') = 222000;
end $$;
insert into auth.users values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
insert into organizations (id,name) values ('00000000-0000-4000-8000-000000000003','Outra escola');
insert into profiles(id,organization_id,full_name) values
('00000000-0000-4000-8000-000000000001','d17d0577-28d5-45a7-96a1-f3b177265be0','Ana Demo'),
('00000000-0000-4000-8000-000000000002','00000000-0000-4000-8000-000000000003','Outra equipe');

begin;
set local role anon;
do $$
begin
  assert not has_table_privilege('contacts','SELECT');
  assert not has_table_privilege('pipeline_summary','SELECT');
end $$;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000001"}';
do $$
declare org uuid:=get_current_user_org(); c uuid; l uuid; n uuid; t uuid;
begin
  assert (select count(*) from organizations)=1;
  assert (select count(*) from profiles)=1;
  assert not has_column_privilege('profiles','role','UPDATE');
  assert not has_column_privilege('profiles','organization_id','UPDATE');
  insert into contacts(organization_id,name) values(org,'Teste') returning id into c;
  insert into leads(organization_id,title,contact_id,stage_id) values(org,'Teste',c,(select id from lead_stages limit 1)) returning id into l;
  insert into notes(organization_id,entity_type,entity_id,content,created_by) values(org,'lead',l,'Teste',auth.uid()) returning id into n;
  insert into tasks(organization_id,title,entity_type,entity_id,assigned_to) values(org,'Teste','contact',c,auth.uid()) returning id into t;
  update tasks set status='completed' where id=t;
  assert found;
  update notes set content='Editada' where id=n;
  assert found;
  update leads set value=21 where id=l;
  assert found;
  update contacts set name='Editado' where id=c;
  assert found;
  delete from notes where id=n;
  assert found;
  delete from tasks where id=t;
  assert found;
  delete from leads where id=l;
  assert found;
  delete from contacts where id=c;
  assert found;
end $$;
set local request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000002"}';
do $$
declare org uuid:=get_current_user_org();
begin
  assert (select count(*) from contacts)=0;
  assert (select count(*) from tasks)=0;
  assert (select count(*) from leads)=0;
  assert (select count(*) from notes)=0;
  assert (select count(*) from pipeline_summary)=0;
  update contacts set name='Outra organização';
  assert not found;
  begin
    insert into tasks(organization_id,title,entity_type,entity_id) values(org,'Teste','contact','c1111111-1111-1111-1111-111111111001');
    raise exception 'Unexpected cross-organization link';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into contacts(organization_id,name) values('d17d0577-28d5-45a7-96a1-f3b177265be0','Teste');
    raise exception 'Unexpected cross-organization write';
  exception when insufficient_privilege then null;
  end;
end $$;
rollback;

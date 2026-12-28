-- Keep existing organizations, profiles and deals when upgrading the first release.
alter function public.get_current_user_org() stable;
alter function public.get_current_user_org() set search_path = '';
revoke execute on function public.get_current_user_org() from public, anon;
grant execute on function public.get_current_user_org() to authenticated;

revoke all on public.organizations, public.profiles, public.lead_stages,
  public.contacts, public.leads, public.tasks, public.notes from public, anon, authenticated;
grant select on public.organizations, public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
grant select, insert, update, delete on public.contacts, public.leads, public.notes,
  public.tasks, public.lead_stages to authenticated;

-- Policies constrain organization and ownership independently of the web application.
drop policy "Users can update their own profile" on public.profiles;
create policy profile_own_name on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and organization_id = (select public.get_current_user_org()));

drop policy "Users can insert notes in their organization" on public.notes;
create policy notes_own_author on public.notes for insert to authenticated
  with check (organization_id = (select public.get_current_user_org()) and created_by = (select auth.uid()));

-- Existing policies handle the organization of each row. Check references as well.
create policy leads_own_links on public.leads as restrictive for all to authenticated
  using (true) with check (
    exists (select 1 from public.lead_stages s where s.id = leads.stage_id and s.organization_id = leads.organization_id)
    and (contact_id is null or exists (select 1 from public.contacts c where c.id = leads.contact_id and c.organization_id = leads.organization_id))
  );
create policy tasks_own_links on public.tasks as restrictive for all to authenticated
  using (true) with check (
    (assigned_to is null or exists (select 1 from public.profiles p where p.id = tasks.assigned_to and p.organization_id = tasks.organization_id))
    and ((entity_type is null and entity_id is null)
      or (entity_type = 'contact' and exists (select 1 from public.contacts c where c.id = tasks.entity_id and c.organization_id = tasks.organization_id))
      or (entity_type = 'lead' and exists (select 1 from public.leads l where l.id = tasks.entity_id and l.organization_id = tasks.organization_id)))
  );
create policy notes_own_links on public.notes as restrictive for all to authenticated
  using (true) with check (
    (entity_type = 'contact' and exists (select 1 from public.contacts c where c.id = notes.entity_id and c.organization_id = notes.organization_id))
    or (entity_type = 'lead' and exists (select 1 from public.leads l where l.id = notes.entity_id and l.organization_id = notes.organization_id))
  );

create index profiles_org on public.profiles(organization_id);
create index contacts_org_created on public.contacts(organization_id, created_at desc);
create index leads_org_stage on public.leads(organization_id, stage_id);
create index notes_org_entity on public.notes(organization_id, entity_type, entity_id);
create index tasks_org_status_due on public.tasks(organization_id, status, due_date);

alter table public.lead_stages add column outcome text not null default 'open'
  check (outcome in ('open','won','lost'));
update public.lead_stages set outcome = 'won' where name = 'Matriculado (Ganho)';
update public.lead_stages set outcome = 'lost' where name = 'Perdido';

-- Aggregate before the REST row limit, always as the signed-in user.
create view public.pipeline_summary with (security_invoker = true) as
  select s.id, s.name, s.sort_order, s.outcome, count(l.id)::integer as deals,
         coalesce(sum(l.value), 0) as amount
  from public.lead_stages s left join public.leads l
    on l.stage_id = s.id and l.organization_id = s.organization_id
  group by s.id;
revoke all on public.pipeline_summary from public, anon, authenticated;
grant select on public.pipeline_summary to authenticated;

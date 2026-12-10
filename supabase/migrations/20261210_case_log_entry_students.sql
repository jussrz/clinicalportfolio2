begin;

create table if not exists case_log_entry_students (
  case_log_entry_id uuid not null references case_log_entries(id) on delete cascade,
  student_name text not null,
  student_role text,
  student_role_detail text,
  created_at timestamptz not null default now(),
  primary key (case_log_entry_id, student_name)
);

create index if not exists case_log_entry_students_student_name_idx
  on case_log_entry_students (student_name);

insert into case_log_entry_students (
  case_log_entry_id, student_name, student_role, student_role_detail
)
select id, student_assigned, student_role, student_role_detail
from case_log_entries
where nullif(btrim(student_assigned), '') is not null
on conflict (case_log_entry_id, student_name) do nothing;

create or replace function save_case_log_entry(p_entry jsonb, p_assignments jsonb)
returns uuid
language plpgsql
as $$
declare
  entry_id uuid;
  first_assignment jsonb;
  assignment jsonb;
begin
  if jsonb_typeof(p_assignments) is distinct from 'array' then
    raise exception 'Student assignments must be an array';
  end if;
  if jsonb_array_length(p_assignments) = 0 then
    raise exception 'At least one student must be assigned';
  end if;

  first_assignment := p_assignments->0;
  if nullif(btrim(first_assignment->>'student_name'), '') is null then
    raise exception 'Assigned students must have a name';
  end if;

  if nullif(p_entry->>'id', '') is not null then
    entry_id := (p_entry->>'id')::uuid;
    update case_log_entries set
      date_seen = nullif(p_entry->>'date_seen', '')::date,
      department = p_entry->>'department',
      clinical_area = p_entry->>'clinical_area',
      patient_code = p_entry->>'patient_code',
      age_sex = p_entry->>'age_sex',
      chief_complaint = p_entry->>'chief_complaint',
      working_diagnosis = p_entry->>'working_diagnosis',
      student_assigned = first_assignment->>'student_name',
      student_role = first_assignment->>'student_role',
      student_role_detail = first_assignment->>'student_role_detail'
    where id = entry_id;
    if not found then
      raise exception 'Case log entry % was not found', entry_id;
    end if;
  else
    insert into case_log_entries (
      date_seen, department, clinical_area, patient_code, age_sex,
      chief_complaint, working_diagnosis, student_assigned, student_role,
      student_role_detail
    ) values (
      nullif(p_entry->>'date_seen', '')::date,
      p_entry->>'department',
      p_entry->>'clinical_area',
      p_entry->>'patient_code',
      p_entry->>'age_sex',
      p_entry->>'chief_complaint',
      p_entry->>'working_diagnosis',
      first_assignment->>'student_name',
      first_assignment->>'student_role',
      first_assignment->>'student_role_detail'
    ) returning id into entry_id;
  end if;

  delete from case_log_entry_students where case_log_entry_id = entry_id;
  for assignment in select value from jsonb_array_elements(p_assignments)
  loop
    if nullif(btrim(assignment->>'student_name'), '') is null then
      raise exception 'Assigned students must have a name';
    end if;
    insert into case_log_entry_students (
      case_log_entry_id, student_name, student_role, student_role_detail
    ) values (
      entry_id,
      assignment->>'student_name',
      nullif(assignment->>'student_role', ''),
      nullif(assignment->>'student_role_detail', '')
    );
  end loop;

  return entry_id;
end;
$$;

alter table case_log_entry_students enable row level security;
drop policy if exists "anon select" on case_log_entry_students;
create policy "anon select" on case_log_entry_students for select using (true);
drop policy if exists "anon insert" on case_log_entry_students;
create policy "anon insert" on case_log_entry_students for insert with check (true);
drop policy if exists "anon update" on case_log_entry_students;
create policy "anon update" on case_log_entry_students for update using (true) with check (true);
drop policy if exists "anon delete" on case_log_entry_students;
create policy "anon delete" on case_log_entry_students for delete using (true);
grant select, insert, update, delete on case_log_entry_students to anon;
grant execute on function save_case_log_entry(jsonb, jsonb) to anon;

alter table case_log_entry_students replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'case_log_entry_students'
  ) then
    alter publication supabase_realtime add table case_log_entry_students;
  end if;
end $$;

commit;

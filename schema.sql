-- CareerConnect schema for Supabase. Run once in: Dashboard > SQL Editor > New query > Run.
create table public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  email text, name text not null,
  role text not null default 'student' check (role in ('student','company','admin')),
  edu text default '', skills text[] default '{}', resume text default '',
  created_at timestamptz default now());
create table public.jobs(
  id bigint generated always as identity primary key,
  company_id uuid references public.profiles(id) on delete cascade,
  company text not null, title text not null,
  type text not null check (type in ('internship','job')),
  loc text not null, skills text[] not null default '{}',
  elig text default '', description text default '', deadline date not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  sample boolean not null default false, created_at timestamptz default now());
create table public.applications(
  id bigint generated always as identity primary key,
  student_id uuid not null references public.profiles(id) on delete cascade,
  job_id bigint not null references public.jobs(id) on delete cascade,
  status text not null default 'Applied' check (status in ('Applied','Under review','Shortlisted','Rejected','Selected')),
  created_at timestamptz default now(), unique(student_id,job_id));
create table public.reports(
  id bigint generated always as identity primary key,
  job_id bigint not null references public.jobs(id) on delete cascade,
  reported_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now());

create function public.is_admin() returns boolean language sql security definer stable set search_path=public
as $$ select exists(select 1 from public.profiles where id=auth.uid() and role='admin') $$;

-- Auto-create a profile on signup. Role can only ever be student or company from the app.
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,email,name,role) values(new.id,new.email,
 coalesce(nullif(new.raw_user_meta_data->>'name',''),split_part(new.email,'@',1)),
 case when new.raw_user_meta_data->>'role'='company' then 'company' else 'student' end); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.reports enable row level security;

create policy p_sel on public.profiles for select using (
  id=auth.uid() or public.is_admin() or exists(select 1 from public.applications a join public.jobs j on j.id=a.job_id where a.student_id=profiles.id and j.company_id=auth.uid()));
create policy p_upd on public.profiles for update using (id=auth.uid()) with check (id=auth.uid());
create policy p_del on public.profiles for delete using (public.is_admin() and role<>'admin');
revoke update on public.profiles from authenticated, anon;
grant update(name,edu,skills,resume) on public.profiles to authenticated;

create policy j_sel on public.jobs for select using (status='approved' or company_id=auth.uid() or public.is_admin());
create policy j_ins on public.jobs for insert with check (company_id=auth.uid() and status='pending' and sample=false
  and exists(select 1 from public.profiles where id=auth.uid() and role='company'));
create policy j_upd on public.jobs for update using (public.is_admin()) with check (public.is_admin());
create policy j_del on public.jobs for delete using (company_id=auth.uid() or public.is_admin());

create policy a_sel on public.applications for select using (student_id=auth.uid() or public.is_admin()
  or exists(select 1 from public.jobs j where j.id=job_id and j.company_id=auth.uid()));
create policy a_ins on public.applications for insert with check (student_id=auth.uid() and status='Applied'
  and exists(select 1 from public.profiles where id=auth.uid() and role='student')
  and exists(select 1 from public.jobs j where j.id=job_id and j.status='approved' and j.deadline>=current_date));
create policy a_upd on public.applications for update using (exists(select 1 from public.jobs j where j.id=job_id and j.company_id=auth.uid()))
  with check (exists(select 1 from public.jobs j where j.id=job_id and j.company_id=auth.uid()));
revoke update on public.applications from authenticated, anon;
grant update(status) on public.applications to authenticated;

create policy r_ins on public.reports for insert with check (reported_by=auth.uid());
create policy r_sel on public.reports for select using (public.is_admin());
create policy r_del on public.reports for delete using (public.is_admin());

-- Sample postings (clearly flagged sample=true)
insert into public.jobs(company,title,type,loc,skills,elig,description,deadline,status,sample) values
('DemoTech','Python Developer Intern','internship','Bengaluru','{Python,MySQL,HTML}','Final-year BCA/MCA/BE','SAMPLE posting for demonstration. Not a real vacancy.',current_date+30,'approved',true),
('DemoTech','Web Development Intern','internship','Remote','{HTML,CSS,JavaScript}','Any CS student','SAMPLE posting for demonstration. Not a real vacancy.',current_date+20,'approved',true),
('DemoTech','Java Developer (Fresher)','job','Hyderabad','{Java,MySQL,Spring}','BE/MCA 2025-26','SAMPLE posting for demonstration. Not a real vacancy.',current_date+45,'approved',true),
('DemoTech','Data Analyst Trainee','job','Pune','{Python,SQL,Excel}','Any graduate','SAMPLE posting for demonstration. Not a real vacancy.',current_date+15,'approved',true),
('DemoTech','QA Testing Intern','internship','Chennai','{Testing,Selenium,Java}','Any CS student','SAMPLE posting for demonstration. Not a real vacancy.',current_date+25,'approved',true),
('DemoTech','Digital Marketing Intern','internship','Remote','{SEO,Content,Analytics}','Any student','SAMPLE expired posting (for the admin purge demo).',current_date-5,'approved',true),
('DemoTech','Django Fresher (awaiting approval)','job','Remote','{Python,Django,MySQL}','MCA/BE','SAMPLE pending posting (for the admin approval demo).',current_date+40,'pending',true);

-- MAKE YOURSELF ADMIN: register in the website first, then run (use your email):
-- update public.profiles set role='admin' where email='you@example.com';

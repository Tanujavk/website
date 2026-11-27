CareerConnect – Student Internship and Job Portal (HTML/CSS/JS + Supabase)
SETUP (3 steps)
1. Supabase Dashboard > SQL Editor > paste all of schema.sql > Run. (Creates tables, security rules, sample postings.)
2. Dashboard > Authentication > Providers > Email: turn OFF "Confirm email" for easy demos (otherwise users must click a mail link before login).
3. Unzip, open index.html. If login or loading fails on file://, serve it: python -m http.server  then open http://localhost:8000
MAKE AN ADMIN: register on the site, then in SQL Editor run:
  update public.profiles set role='admin' where email='your@email';
Supabase URL and publishable key are set at the top of app.js. The publishable key is designed to be public; security comes from the row-level-security rules in schema.sql. Never put a secret/service_role key in this code.
KNOWN LIMITS
- Resume upload stores only the file name (Supabase Storage not wired).
- Admin "Remove" deletes the profile and its data, not the login in Supabase Auth.
- No email notifications. Not tested against your live project by the author: run schema.sql and test each role.

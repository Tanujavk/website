const K='cc_db_v1',$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const d=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
const csv=s=>[...new Set(String(s).split(',').map(x=>x.trim()).filter(Boolean))];
function seed(){const J=(id,t,ty,co,loc,sk,el,dl,st='approved')=>({id,cid:2,company:co,title:t,type:ty,loc,skills:sk,elig:el,deadline:dl,status:st,desc:'SAMPLE posting for demonstration. Not a real vacancy.',sample:1});
return{n:100,users:[
{id:1,role:'admin',name:'Admin',email:'admin@cc.com',pw:'admin123'},
{id:2,role:'company',name:'DemoTech Pvt Ltd (sample)',email:'co@cc.com',pw:'co123'},
{id:3,role:'student',name:'Demo Student',email:'stu@cc.com',pw:'stu123',edu:'MCA, 2026',skills:['Java','Python','MySQL','HTML','CSS'],resume:''}],
jobs:[J(10,'Python Developer Intern','internship','DemoTech','Bengaluru',['Python','MySQL','HTML'],'Final-year BCA/MCA/BE',d(30)),
J(11,'Web Development Intern','internship','DemoTech','Remote',['HTML','CSS','JavaScript'],'Any CS student',d(20)),
J(12,'Java Developer (Fresher)','job','DemoTech','Hyderabad',['Java','MySQL','Spring'],'BE/MCA 2025-26',d(45)),
J(13,'Data Analyst Trainee','job','DemoTech','Pune',['Python','SQL','Excel'],'Any graduate',d(15)),
J(14,'QA Testing Intern','internship','DemoTech','Chennai',['Testing','Selenium','Java'],'Any CS student',d(25)),
J(15,'Digital Marketing Intern','internship','DemoTech','Remote',['SEO','Content','Analytics'],'Any student',d(-5)),
J(16,'Django Fresher (awaiting approval)','job','DemoTech','Remote',['Python','Django','MySQL'],'MCA/BE',d(40),'pending')],
apps:[],reports:[]}}
let db;try{db=JSON.parse(localStorage.getItem(K))}catch(e){}db=db||seed();
const save=()=>{try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}};
let me=(()=>{try{return +sessionStorage.getItem('cc_me')||0}catch(e){return 0}})();
const user=()=>db.users.find(u=>u.id===me);
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display='none',2500)};
const live=j=>j.status==='approved'&&j.deadline>=today();
const match=(sk,j)=>{const have=sk.map(x=>x.toLowerCase());const m=j.skills.filter(s=>have.includes(s.toLowerCase()));return{m,pct:j.skills.length?Math.round(m.length/j.skills.length*100):0}};
const rank=sk=>db.jobs.filter(live).map(j=>({j,...match(sk,j)})).filter(r=>r.pct>0).sort((a,b)=>b.pct-a.pct);
const tags=a=>a.map(s=>`<span class="tag">${esc(s)}</span>`).join('');
const card=(j,sk)=>{const r=sk&&match(sk,j);return`<div class="card"><span class="pill ${j.type==='job'?'s':''}">${j.type==='job'?'Fresher job':'Internship'}</span>${j.sample?'<span class="pill s">Sample</span>':''}
<h3><a href="#/job/${j.id}">${esc(j.title)}</a></h3><div class="mut">${esc(j.company)} · ${esc(j.loc)} · apply by ${j.deadline}</div><div>${tags(j.skills)}</div>
${r?`<div class="mut" style="margin-top:.5rem">${r.pct}% match (${r.m.length}/${j.skills.length} skills)</div><div class="bar"><i style="width:${r.pct}%"></i></div>`:''}</div>`};
const nav=()=>{const u=user();return`<div class="banner">Prototype: all data is sample data stored in your browser only.</div><nav><a class="logo" href="#/">Career<b>Connect</b></a>
<a href="#/">Home</a><a href="#/about">About</a><a href="#/browse/internship">Internships</a><a href="#/browse/job">Jobs</a><a href="#/contact">Contact</a>
${u?`<a href="#/dash">${u.role==='student'?'Dashboard':u.role==='company'?'Company dashboard':'Admin'}</a>${u.role==='student'?'<a href="#/apps">My applications</a>':''}<a href="#" data-act="logout">Log out (${esc(u.name.split(' ')[0])})</a>`:'<a href="#/login">Login</a><a class="btn" href="#/register">Register</a>'}</nav>`};
const foot=()=>`<footer>CareerConnect – MCA case study project · contact@careerconnect.example · Sample postings are labelled “Sample” and are not real vacancies.</footer>`;
const gate=(role,f)=>a=>{const u=user();return!u?'<h2>Please log in</h2><a class="btn" href="#/login">Login</a>':u.role!==role?'<h2>Access denied</h2><p>This page is for '+role+' accounts only.</p>':f(a,u)};
const R={
home:()=>`<section class="hero"><div><h1>Find the internship that fits the skills you already have.</h1><p>Type your skills on the right. CareerConnect scores every open internship and fresher job by how many required skills you cover.</p>
<p><a class="btn" href="#/browse/internship">Browse internships</a> <a class="btn alt" href="#/browse/job">Browse jobs</a></p></div>
<div class="matcher"><label for="sk" style="margin-top:0">Your skills (comma separated)</label><input id="sk" value="Java, Python, MySQL, HTML, CSS" data-act="live"><div id="res"></div></div></section>
<h2>Latest openings</h2><div class="grid">${db.jobs.filter(live).slice(0,6).map(j=>card(j)).join('')}</div>
<h2>Popular categories</h2><div>${['Web Development','Java Development','Python Development','Data Analytics','Software Testing','Digital Marketing'].map(c=>`<a class="tag" href="#/browse/all?q=${encodeURIComponent(c.split(' ')[0])}">${c}</a>`).join('')}</div>
<h2>How it works</h2><div class="cols"><div class="card"><h3>1. Build a profile</h3><p class="mut">Register as a student, add education, skills and a resume.</p></div><div class="card"><h3>2. Apply and track</h3><p class="mut">Apply in one click and watch the status change as companies review you.</p></div></div>`,
about:()=>`<h1>About CareerConnect</h1><p>Students struggle to find internships and fresher roles that match their background. CareerConnect gives students, companies and admins one place to post, discover, apply and moderate. Recommendations use a plain rule: matching skills ÷ required skills × 100. No AI model is involved.</p>`,
contact:()=>`<h1>Contact us</h1><form data-form="contact" class="narrow"><label>Name</label><input required><label>Email</label><input type="email" required><label>Message</label><textarea rows="4" required></textarea><p><button>Send message</button></p></form>`,
register:()=>`<h1>Create an account</h1><form data-form="register" class="narrow"><label>I am a</label><select name="role"><option value="student">Student</option><option value="company">Company</option></select>
<label>Name / company name</label><input name="name" required><label>Email</label><input name="email" type="email" required><label>Password (min 6 characters)</label><input name="pw" type="password" minlength="6" required><p><button>Register</button></p></form>`,
login:()=>`<h1>Log in</h1><form data-form="login" class="narrow"><label>Email</label><input name="email" type="email" required><label>Password</label><input name="pw" type="password" required><p><button>Log in</button></p></form>
<p class="mut">Demo accounts: stu@cc.com / stu123 · co@cc.com / co123 · admin@cc.com / admin123</p>`,
browse:(t)=>{const q=new URLSearchParams(location.hash.split('?')[1]||'');return`<h1>${t==='job'?'Fresher jobs':t==='internship'?'Internships':'All opportunities'}</h1>
<form class="filters" data-form="filter"><div><label>Title or skill</label><input name="q" value="${esc(q.get('q')||'')}"></div><div><label>Location</label><input name="loc" value="${esc(q.get('loc')||'')}"></div>
<div><label>Type</label><select name="type">${['all','internship','job'].map(x=>`<option ${x===t?'selected':''}>${x}</option>`).join('')}</select></div><button>Search</button></form>
<div class="grid" style="margin-top:1rem">${list(t,q.get('q')||'',q.get('loc')||'')}</div>`},
job:id=>{const j=db.jobs.find(x=>x.id==id);if(!j)return'<h1>Not found</h1>';const u=user();const ap=u&&db.apps.find(a=>a.sid===u.id&&a.jid===j.id);const r=u&&u.role==='student'&&match(u.skills||[],j);
return`<h1>${esc(j.title)}</h1><p class="mut">${esc(j.company)} · ${esc(j.loc)} · ${j.type} · deadline ${j.deadline}${live(j)?'':' · <b>not open</b>'}</p><div>${tags(j.skills)}</div>
<p><b>Eligibility:</b> ${esc(j.elig)}</p><p>${esc(j.desc)}</p>${r?`<p>Your skill match: <b>${r.pct}%</b> (${r.m.map(esc).join(', ')||'none'})</p>`:''}
<p>${!u?'<a class="btn" href="#/login">Log in to apply</a>':u.role!=='student'?'':ap?`<span class="pill">Applied – ${ap.status}</span>`:live(j)?`<button data-act="apply" data-id="${j.id}">Apply now</button>`:''}
${u&&u.role==='student'?`<button class="alt" data-act="report" data-id="${j.id}">Report this posting</button>`:''}</p>`},
dash:(a,u)=>u.role==='student'?studentDash(u):u.role==='company'?companyDash(u):adminDash(),
apps:gate('student',(a,u)=>{const mine=db.apps.filter(x=>x.sid===u.id);return`<h1>My applications</h1>${mine.length?`<table><tr><th>Role</th><th>Company</th><th>Status</th></tr>${mine.map(x=>{const j=db.jobs.find(y=>y.id===x.jid)||{};return`<tr><td><a href="#/job/${j.id}">${esc(j.title||'(removed)')}</a></td><td>${esc(j.company)}</td><td><span class="pill ${x.status==='Rejected'?'bad':''}">${x.status}</span></td></tr>`}).join('')}</table>`:'<p>No applications yet. <a href="#/browse/all">Browse opportunities</a>.</p>'}`})};
function list(t,q,loc){q=q.toLowerCase();loc=loc.toLowerCase();const r=db.jobs.filter(j=>live(j)&&(t==='all'||j.type===t)&&(!q||(j.title+j.skills.join(' ')).toLowerCase().includes(q))&&(!loc||j.loc.toLowerCase().includes(loc)));
const u=user(),sk=u&&u.role==='student'?u.skills:null;return r.length?r.map(j=>card(j,sk)).join(''):'<p>No matches. Clear a filter and search again.</p>'}
function studentDash(u){const rec=rank(u.skills||[]).slice(0,6);return`<h1>Welcome, ${esc(u.name)}</h1><div class="cols"><form data-form="profile"><h2>Profile</h2><label>Name</label><input name="name" value="${esc(u.name)}" required>
<label>Education</label><input name="edu" value="${esc(u.edu||'')}"><label>Skills (comma separated)</label><input name="skills" value="${esc((u.skills||[]).join(', '))}">
<label>Resume (PDF/DOC) – only the file name is saved in this prototype</label><input type="file" name="resume" accept=".pdf,.doc,.docx"><p class="mut">Current: ${esc(u.resume||'none')}</p><button>Save profile</button></form>
<div><h2>Recommended for you</h2>${rec.length?rec.map(r=>`<div class="card" style="margin-bottom:.6rem"><b><a href="#/job/${r.j.id}">${esc(r.j.title)}</a></b> – ${r.pct}%<div class="bar"><i style="width:${r.pct}%"></i></div><div class="mut">Matched: ${r.m.map(esc).join(', ')}</div></div>`).join(''):'<p>Add skills to see matches.</p>'}</div></div>`}
function companyDash(u){const mine=db.jobs.filter(j=>j.cid===u.id),ids=mine.map(j=>j.id),ap=db.apps.filter(a=>ids.includes(a.jid));
return`<h1>${esc(u.name)}</h1><div class="cols"><form data-form="post"><h2>Post an opportunity</h2><label>Title</label><input name="title" required><label>Type</label><select name="type"><option value="internship">Internship</option><option value="job">Fresher job</option></select>
<label>Location</label><input name="loc" required><label>Required skills (comma separated)</label><input name="skills" required><label>Eligibility</label><input name="elig" required><label>Deadline</label><input type="date" name="deadline" min="${today()}" required>
<label>Description</label><textarea name="desc" rows="3" required></textarea><p><button>Submit for approval</button></p></form>
<div><h2>My postings</h2>${mine.map(j=>`<div class="card" style="margin-bottom:.5rem">${esc(j.title)} <span class="pill ${j.status==='approved'?'':j.status==='rejected'?'bad':'s'}">${j.status}</span><div class="mut">${db.apps.filter(a=>a.jid===j.id).length} applicant(s)</div></div>`).join('')||'<p>Nothing posted yet.</p>'}</div></div>
<h2>Applications</h2>${ap.length?`<div class="scroll"><table><tr><th>Student</th><th>Skills</th><th>Role</th><th>Resume</th><th>Status</th></tr>${ap.map(a=>{const s=db.users.find(x=>x.id===a.sid)||{},j=mine.find(x=>x.id===a.jid);return`<tr><td>${esc(s.name)}<br><span class="mut">${esc(s.email)}</span></td><td>${tags(s.skills||[])}</td><td>${esc(j.title)}</td><td>${esc(s.resume||'–')}</td><td><select data-act="status" data-id="${a.id}">${['Applied','Under review','Shortlisted','Rejected','Selected'].map(x=>`<option ${x===a.status?'selected':''}>${x}</option>`).join('')}</select></td></tr>`}).join('')}</table></div>`:'<p>No applications yet.</p>'}`}
function adminDash(){const c=r=>db.users.filter(u=>u.role===r).length,exp=db.jobs.filter(j=>j.deadline<today()).length;
return`<h1>Admin dashboard</h1><div class="stats">${[['Students',c('student')],['Companies',c('company')],['Postings',db.jobs.length],['Pending',db.jobs.filter(j=>j.status==='pending').length],['Applications',db.apps.length],['Reports',db.reports.length]].map(([l,n])=>`<div class="card"><b>${n}</b>${l}</div>`).join('')}</div>
<h2>Postings <button class="alt sm" data-act="purge">Remove ${exp} expired</button></h2><div class="scroll"><table><tr><th>Title</th><th>Company</th><th>Deadline</th><th>Status</th><th></th></tr>${db.jobs.map(j=>`<tr><td>${esc(j.title)}</td><td>${esc(j.company)}</td><td>${j.deadline}</td><td>${j.status}</td><td>${j.status==='pending'?`<button class="sm" data-act="appr" data-id="${j.id}">Approve</button> <button class="sm danger" data-act="rej" data-id="${j.id}">Reject</button>`:`<button class="sm danger" data-act="deljob" data-id="${j.id}">Delete</button>`}</td></tr>`).join('')}</table></div>
<h2>Reported postings</h2>${db.reports.length?db.reports.map((r,i)=>{const j=db.jobs.find(x=>x.id===r.jid);return`<div class="card" style="margin-bottom:.5rem">${esc(j?j.title:'(deleted)')} – reported by ${esc(r.by)} <button class="sm alt" data-act="dismiss" data-id="${i}">Dismiss</button>${j?` <button class="sm danger" data-act="deljob" data-id="${j.id}">Delete posting</button>`:''}</div>`}).join(''):'<p>None.</p>'}
<h2>Users</h2><div class="scroll"><table><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr>${db.users.filter(u=>u.role!=='admin').map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${u.role}</td><td><button class="sm danger" data-act="deluser" data-id="${u.id}">Remove</button></td></tr>`).join('')}</table></div>`}
function render(){const h=location.hash.slice(2).split('?')[0].split('/');const f=R[h[0]||'home']||(()=>'<h1>Page not found</h1>');
const guard=h[0]==='dash'&&!user()?'<h2>Please log in</h2><a class="btn" href="#/login">Login</a>':f(h[1]);
$('#app').innerHTML=nav()+'<main>'+(h[0]==='browse'?R.browse(h[1]||'all'):guard)+'</main>'+foot();if(h[0]==='')live2();window.scrollTo(0,0)}
function live2(){const i=$('#sk');if(!i)return;const go=()=>{const r=rank(csv(i.value)).slice(0,3);$('#res').innerHTML=r.length?r.map(x=>`<p style="margin:.7rem 0 0"><b>${esc(x.j.title)}</b> – ${x.pct}%<span class="bar"><i style="width:${x.pct}%"></i></span><span class="mut">Matched: ${x.m.map(esc).join(', ')}</span></p>`).join(''):'<p class="mut">No matching openings yet. Try “Python, HTML”.</p>'};i.oninput=go;go()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,id=+b.dataset.id,u=user();
const A={logout(){me=0;try{sessionStorage.removeItem('cc_me')}catch(x){}e.preventDefault();location.hash='#/';render()},
apply(){if(!u||u.role!=='student')return;if(!db.apps.some(x=>x.sid===u.id&&x.jid===id))db.apps.push({id:db.n++,sid:u.id,jid:id,status:'Applied'});toast('Application sent')},
report(){db.reports.push({jid:id,by:u.email});toast('Reported to admin')}};
const M={appr(){db.jobs.find(j=>j.id===id).status='approved'},rej(){db.jobs.find(j=>j.id===id).status='rejected'},deljob(){db.jobs=db.jobs.filter(j=>j.id!==id);db.apps=db.apps.filter(x=>x.jid!==id);db.reports=db.reports.filter(r=>r.jid!==id)},
purge(){const dead=db.jobs.filter(j=>j.deadline<today()).map(j=>j.id);db.jobs=db.jobs.filter(j=>!dead.includes(j.id));db.apps=db.apps.filter(x=>!dead.includes(x.jid))},
dismiss(){db.reports.splice(id,1)},deluser(){db.users=db.users.filter(x=>x.id!==id);db.apps=db.apps.filter(x=>x.sid!==id);db.jobs=db.jobs.filter(j=>j.cid!==id)}};
if(A[a])A[a]();else if(M[a]){if(!u||u.role!=='admin')return;if(a==='deluser'&&!confirm('Remove this user?'))return;M[a]()}else return;save();render()});
document.addEventListener('change',e=>{const s=e.target;if(s.dataset.act!=='status')return;const u=user(),a=db.apps.find(x=>x.id===+s.dataset.id),j=a&&db.jobs.find(x=>x.id===a.jid);
if(!u||u.role!=='company'||!j||j.cid!==u.id)return;a.status=s.value;save();toast('Status updated')});
document.addEventListener('submit',e=>{const f=e.target,k=f.dataset.form;if(!k)return;e.preventDefault();const v=Object.fromEntries(new FormData(f)),u=user();
if(k==='contact'){f.reset();return toast('Message noted (prototype: nothing is sent)')}
if(k==='filter')return location.hash=`#/browse/${v.type}?q=${encodeURIComponent(v.q)}&loc=${encodeURIComponent(v.loc)}`;
if(k==='register'){const em=v.email.toLowerCase();if(db.users.some(x=>x.email===em))return toast('That email is already registered');
const n={id:db.n++,role:v.role==='company'?'company':'student',name:v.name.trim(),email:em,pw:v.pw};if(n.role==='student'){n.skills=[];n.edu='';n.resume=''}db.users.push(n);save();toast('Registered. Please log in.');return location.hash='#/login'}
if(k==='login'){const x=db.users.find(y=>y.email===v.email.toLowerCase()&&y.pw===v.pw);if(!x)return toast('Wrong email or password');me=x.id;try{sessionStorage.setItem('cc_me',me)}catch(z){}location.hash='#/dash';return render()}
if(!u)return;
if(k==='profile'&&u.role==='student'){u.name=v.name.trim()||u.name;u.edu=v.edu;u.skills=csv(v.skills);if(v.resume&&v.resume.name)u.resume=v.resume.name}
if(k==='post'&&u.role==='company')db.jobs.push({id:db.n++,cid:u.id,company:u.name,title:v.title,type:v.type,loc:v.loc,skills:csv(v.skills),elig:v.elig,deadline:v.deadline,desc:v.desc,status:'pending'});
save();toast(k==='post'?'Submitted. Waiting for admin approval':'Saved');render()});
addEventListener('hashchange',render);render();

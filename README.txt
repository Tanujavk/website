CareerConnect – Student Internship and Job Portal (front-end prototype)
RUN: unzip, double-click index.html. No install, no server.
DEMO LOGINS: stu@cc.com/stu123 | co@cc.com/co123 | admin@cc.com/admin123
LIMITS (read before presenting):
- No real backend/database. Data lives in this browser's localStorage. Clearing site data resets it.
- Passwords are stored in plain text. Prototype only. A real build (Django + MySQL) must hash them.
- Resume upload saves only the file name, not the file.
- Role checks run in the browser and are not real security. Enforce them server-side in Django.
- Email notifications are not implemented. All postings are labelled sample data.

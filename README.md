Adipo Academy MySQL v2 - Full scaffold

What's included:
- Backend: Node + Express, mysql2 (promise), Cloudinary uploads, Stripe placeholders.
- Frontend: Vite + React minimal app (build to frontend/dist).
- Auto DB init: backend/src/db/init.js creates tables if missing on startup.

Quick local run:
1. Copy backend/.env.example -> backend/.env and set DATABASE_URL or MYSQL_* vars and Cloudinary keys.
2. cd frontend && npm install && npm run build
3. cd backend && npm install
4. Start backend: cd backend && npm run dev
5. Visit http://localhost:4000

APIs:
- POST /api/auth/register  {name,email,password}
- POST /api/auth/login     {email,password}
- GET  /api/content        (requires Bearer token)
- POST /api/content/upload (admin only)  form-data: file,title,description,type,premium
- POST /api/comments/:contentId (auth) {message}
- POST /api/donations/donate (auth) {amount}
- POST /api/subscriptions/subscribe (auth) {plan: monthly|yearly}
- Webhooks: POST /api/webhooks/stripe

Notes:
- Replace Stripe and Cloudinary env vars with your keys.
- Admin: create a user and manually set role='admin' in DB for admin access.

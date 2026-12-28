# Tizemn
- `backend/`: Node API (port 8000), Neon PostgreSQL
- `frontend/`: static site (port 3000)

## Run
1. Create a project at neon.tech and copy the connection string.
2. In `backend/`, copy `.env.example` to `.env` and fill in DATABASE_URL, JWT_SECRET and the rest.
3. Terminal 1: `cd backend`, `npm install`, `npm start`
4. Terminal 2: `cd frontend`, `npm start`, open http://localhost:3000
5. Postman: import `backend/postman/Tizemn.postman_collection.json` and run the collection.

## Deploy
Set `API_URL` in `frontend/public/config.js` to the backend address, and `APP_URL` in the backend to the frontend address. Then change `CACHE_NAME` in `frontend/public/sw.js`.

## Accounts, files, inbox
Set all values in `.env`. Posting needs login. 3 reports hide a post; the ADMIN_EMAIL account reviews them under Account. Register that account first. Applications and requests appear in the owner's inbox (no email or SMS is sent). In Cloudinary settings, allow delivery of PDF files.

## Email and SMS
Email: create a Brevo account, verify a sender, set BREVO_API_KEY and MAIL_FROM. SMS: set the AfroMessage values. Without a Brevo key (not in production) codes are printed in the terminal.

## Still missing
Rate limits reset on restart.

## Payment
6 free posts or applications per 30 minutes, then PAY_PRICE ETB buys PAY_POSTS more (they do not expire). Use a Chapa test key first.

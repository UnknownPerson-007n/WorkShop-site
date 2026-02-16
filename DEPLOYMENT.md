# Deployment Guide for New Motor Land

This guide covers deployment for the **frontend**, **backend**, and **admin page**.

---

## Overview

Your workshop site has three parts:

- **Frontend (React + Vite)** - Public-facing website
- **Backend (Express + Node.js)** - API server
- **Admin Panel (Protected)** - Admin dashboard (requires login via `/admin/login`)

---

## Part 1: Admin Authentication

### Default Admin Password

- **Password:** `admin123` (defined in `client/src/pages/admin/AdminLogin.tsx`)
- **Change it:** Replace `admin123` in `AdminLogin.tsx` with a secure password

### How Admin Works

1. Visit `/admin/login`
2. Enter the admin password
3. Access `/admin/bookings` and `/admin/contacts`
4. Logout from the admin panel

**Note:** Admin links are hidden from public pages (footer).

---

## Part 2: Build for Production

### Step 1: Build the Frontend

```bash
npm run build
```

This creates a `dist/` folder with optimized frontend files.

### Step 2: Build the Backend & Frontend Bundle

```bash
npm run build
```

This command:

- Builds the client (React app)
- Bundles everything into `dist/index.cjs`

---

## Part 3: Deploy to Production

### Option A: Deploy to a VPS (Recommended for Control)

#### Prerequisites:

- Linux server (Ubuntu 22.04+) or Windows Server
- Node.js 18+ installed
- PostgreSQL database running
- Domain name + SSL certificate (via Let's Encrypt)

#### Steps:

1. **Connect to your server via SSH:**

```bash
ssh user@your-server-ip
```

2. **Clone your project:**

```bash
git clone <your-repo-url>
cd WorkShopSite
```

3. **Install dependencies:**

```bash
npm install
```

4. **Set environment variables:**

```bash
# Create .env file
nano .env
```

Add these:

```
NODE_ENV=production
DATABASE_URL=postgresql://user:password@localhost:5432/myappdb
PORT=3000
```

5. **Build the project:**

```bash
npm run build
```

6. **Start the server:**

```bash
npm start
```

Your site will be available at `http://your-server-ip:3000`

---

### Option B: Deploy to Render or Railway

#### Using Render.com (Recommended):

1. **Create a Render account** at https://render.com
2. **Create a new Web Service:**
   - Connect your GitHub repo
   - Set build command: `npm run build`
   - Set start command: `npm start`
   - Add environment variables:
     ```
     NODE_ENV=production
     DATABASE_URL=<your-postgres-url>
     ```
3. **Deploy database:**
   - Use Render's PostgreSQL service or Supabase
   - Add your database URL to environment variables
4. **Deploy!** Render will auto-build and deploy every time you push

---

### Option C: Deploy to Vercel (Frontend Only) + Separate Backend

If you want frontend and backend on different services:

#### Frontend (Vercel):

```bash
npm install -g vercel
vercel deploy
```

- Vercel auto-detects Vite + builds frontend
- Then configure API endpoint to point to your backend

#### Backend (Railway, Heroku, or VPS):

- Deploy the Express server separately
- Update frontend API calls to point to backend URL

---

## Part 4: Database Setup for Production

### Using Supabase (Easiest):

1. Go to https://supabase.com
2. Create a new project
3. Copy your PostgreSQL connection string
4. Add to environment:
   ```
   DATABASE_URL=postgresql://user:password@db.example.supabase.co:5432/postgres
   ```
5. Run migrations:
   ```
   npm run db:push
   ```

### Using Self-Hosted PostgreSQL:

1. **On your server:**

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo -u postgres createdb myappdb
sudo -u postgres psql -c "CREATE USER admin WITH PASSWORD 'secure_password';"
sudo -u postgres psql -c "ALTER DATABASE myappdb OWNER TO admin;"
```

2. **Add to environment:**

```
DATABASE_URL=postgresql://admin:secure_password@localhost:5432/myappdb
```

---

## Part 5: SSL/HTTPS Setup

### Using Let's Encrypt (Free):

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot certonly --standalone -d yourdomain.com
```

Then configure Nginx to use the certificate.

---

## Part 6: Email Setup for Production

### Update Gmail App Password:

1. If using Gmail for booking confirmation emails, ensure you've set up `TWILIO_AUTH_TOKEN` in `server/mail.ts`
2. **Current setup:** Uses Gmail SMTP with App Password
3. The app password is hardcoded in `server/mail.ts` - **Change this in production!**

Better approach:

```bash
# In .env
GMAIL_USER=newmotorland01@gmail.com
GMAIL_APP_PASSWORD=your-16-char-app-password
```

Then update `server/mail.ts` to read from env vars.

---

## Part 7: Monitor & Maintain

### Check Logs:

```bash
# On server
npm run dev  # development
npm start    # production
```

### Monitor Database:

```bash
# Connect to database
psql postgresql://user:pass@host/dbname

# Check bookings
SELECT * FROM bookings;
SELECT * FROM contacts;
```

### Restart Service (if using PM2):

```bash
pm2 start "npm start" --name "workshop-site"
pm2 logs workshop-site
```

---

## Troubleshooting

### "Database connection failed"

- Check `DATABASE_URL` env variable
- Ensure PostgreSQL is running
- Run `npm run db:push` to sync schema

### "Admin login not working"

- Check password in `AdminLogin.tsx`
- Clear browser localStorage
- Check browser console for errors

### "Emails not sending"

- Verify Gmail App Password in `server/mail.ts`
- Check Gmail 2-Step Verification is enabled
- Review server logs for SMTP errors

---

## Summary

| Service         | Command              | Where           |
| --------------- | -------------------- | --------------- |
| **Dev**         | `npm run dev`        | Local           |
| **Build**       | `npm run build`      | Local → `dist/` |
| **Production**  | `npm start`          | Server/Cloud    |
| **Admin Login** | Visit `/admin/login` | Browser         |
| **Database**    | `npm run db:push`    | Database        |

---

## Next Steps

1. ✅ Add authentication to admin (Done)
2. ⏳ Update admin password to something secure
3. ⏳ Choose hosting (VPS, Render, Railway, etc.)
4. ⏳ Set up PostgreSQL database
5. ⏳ Configure domain & SSL
6. ⏳ Deploy!

Good luck! 🚀

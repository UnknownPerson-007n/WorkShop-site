# Deployment Guide for New Motor Land

This guide covers deployment for the **frontend**, **backend**, and **admin page**.

---

## Overview

Your workshop site has three parts:

- **Frontend (React + Vite)** - Public-facing website
- **Backend (Express + Node.js)** - API server
- **Admin Panel (Protected)** - Admin dashboard (requires login via `/admin/login`)

The app uses **SQLite** (`better-sqlite3`) as its database — a single local file
(`sqlite.db`). There is **no external database service required**.

---

## Part 1: Admin Authentication

### How Admin Works

- The admin password is set **server-side** via the `ADMIN_PASSWORD` environment
  variable (read in `server/admin-auth.ts`). It is never stored in client code.
- Login requests are verified on the server using a timing-safe comparison.
- Successful logins receive an HMAC-based session token (`x-admin-token` header)
  that grants access to protected admin API routes.
- The client stores the token and attaches it to admin API requests
  (see `client/src/hooks/use-admin-auth.ts`).

### Setting the Password

Generate a strong random password:

```bash
openssl rand -hex 16
```

Add it to your `.env` file:

```
ADMIN_PASSWORD=your-generated-hex-string
```

> The server refuses to start if `ADMIN_PASSWORD` is not set.

### Access Flow

1. Visit `/admin/login`
2. Enter the admin password
3. Access `/admin` dashboard, bookings, and contacts
4. Logout from the admin panel

**Note:** Admin links are hidden from public pages (footer).

---

## Part 2: Build for Production

```bash
npm run build
```

This command:

- Builds the client (React + Vite) into `dist/public/`
- Bundles the Express server into `dist/index.cjs`

Run it once before deploying. The production start command only needs Node.js —
no build step on the server if you commit/deploy the `dist/` output.

---

## Part 3: Deploy to Production

### Option A: Deploy to a VPS (Recommended)

A VPS is the best fit for this app because SQLite needs a **persistent disk**.

#### Prerequisites:

- Linux server (Ubuntu 22.04+)
- Node.js 18+ installed
- Domain name + SSL certificate (via Let's Encrypt)

#### Steps:

1. **Connect to your server via SSH:**

```bash
ssh user@your-server-ip
```

2. **Clone your project:**

```bash
git clone <your-repo-url>
cd WorkShop-site
```

3. **Install dependencies:**

```bash
npm install
```

4. **Set environment variables:**

```bash
nano .env
```

Add these:

```
NODE_ENV=production
PORT=3000
ADMIN_PASSWORD=your-strong-random-password
SMTP_USER=yourgmailaddress@gmail.com
SMTP_PASS=your-16-char-gmail-app-password
ADMIN_EMAIL=newmotorland01@gmail.com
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

7. **Keep it running with PM2:**

```bash
npm install -g pm2
pm2 start "npm start" --name "workshop-site"
pm2 save && pm2 startup
```

> **Note:** `sqlite.db` is created automatically in the project root on first
> run. Back it up regularly (see Part 4).

---

### Option B: Render / Railway / Fly.io

These platforms work, but their default filesystems are **ephemeral** — any
bookings stored in `sqlite.db` would be **wiped on every deploy/restart**.

To use SQLite safely you must attach persistent storage:

- **Fly.io:** attach a volume and mount it at your app directory (recommended)
- **Railway:** add a Volume service and point the working directory at it
- **Render:** paid plans support persistent disks; mount one at `/data` and run
  the app from there

Setup (Render example):

1. Create a new Web Service from your GitHub repo
2. Build command: `npm run build`
3. Start command: `npm start`
4. Add environment variables:
   ```
   NODE_ENV=production
   ADMIN_PASSWORD=<strong-password>
   SMTP_USER=<gmail-address>
   SMTP_PASS=<gmail-app-password>
   ADMIN_EMAIL=<inbox-for-notifications>
   ```
5. Attach a persistent disk and set the app's working directory to it so
   `sqlite.db` survives restarts

If persistent storage is not an option, switch to a hosted Postgres
(Supabase/Neon) by replacing the Drizzle driver in `server/db.ts`.

---

## Part 4: Database (SQLite)

The database is a single file, `sqlite.db`, created automatically next to the
server entry point on first run (see `server/db.ts`). Schema changes can be
synced during development with:

```bash
npm run db:push
```

### Backups

Because everything lives in one file, backups are simple:

```bash
# Manual backup
cp sqlite.db backup/sqlite-$(date +%F).db

# Nightly cron backup (VPS)
crontab -e
# Add:
0 2 * * * cd /path/to/WorkShop-site && cp sqlite.db backup/sqlite-$(date +\%F).db
```

### Inspecting Data

```bash
sqlite3 sqlite.db
.tables
SELECT * FROM bookings;
SELECT * FROM contacts;
.quit
```

> Do **not** commit `sqlite.db` to git — it contains customer data and is
> already listed in `.gitignore`.

---

## Part 5: SSL/HTTPS Setup (VPS)

### Using Let's Encrypt (Free):

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

Certbot updates your Nginx config automatically when used with the `--nginx`
plugin.

---

## Part 6: Email Setup for Production

Booking/contact confirmation emails are sent through Gmail SMTP via Nodemailer
(see `server/mail.ts`). All credentials come from environment variables —
nothing is hardcoded:

| Variable     | Purpose                                    |
| ------------ | ------------------------------------------ |
| `SMTP_USER`  | Gmail address that sends the emails        |
| `SMTP_PASS`  | Gmail App Password (16 characters)         |
| `ADMIN_EMAIL`| Inbox that receives admin notifications    |

### Getting a Gmail App Password:

1. Enable 2-Step Verification on the Google account
2. Go to https://myaccount.google.com/apppasswords
3. Generate an App Password for "Mail"
4. Put it in `.env` as `SMTP_PASS`

If `SMTP_USER`/`SMTP_PASS` are missing, the server logs a warning and disables
outgoing email instead of crashing — bookings still work.

---

## Part 7: Monitor & Maintain

### Check Logs:

```bash
pm2 logs workshop-site   # production (PM2)
npm run dev              # development
```

### Update & Redeploy:

```bash
cd /path/to/WorkShop-site
git pull
npm install
npm run build
pm2 restart workshop-site
```

---

## Troubleshooting

### "Server won't start: ADMIN_PASSWORD is not set"

- Add `ADMIN_PASSWORD` to your `.env` file
- Restart the server after changing `.env`

### "Admin login not working"

- Confirm `ADMIN_PASSWORD` matches what you're typing
- Clear browser localStorage and retry
- Check server logs for auth errors

### "Emails not sending"

- Verify `SMTP_USER` and `SMTP_PASS` are set in `.env`
- Check Gmail 2-Step Verification is enabled
- Regenerate the App Password if it was revoked
- Review server logs for SMTP errors

### "Bookings disappeared after deploy" (cloud hosts)

- Your host has an ephemeral filesystem and `sqlite.db` was wiped
- Attach persistent storage (see Option B) or move to a VPS

---

## Summary

| Service         | Command              | Where           |
| --------------- | -------------------- | --------------- |
| **Dev**         | `npm run dev`        | Local           |
| **Build**       | `npm run build`      | Local → `dist/` |
| **Production**  | `npm start`          | Server/Cloud    |
| **Admin Login** | Visit `/admin/login` | Browser         |
| **Schema sync** | `npm run db:push`    | Dev database    |

---

## Required Environment Variables

| Variable         | Required | Description                          |
| ---------------- | -------- | ------------------------------------ |
| `NODE_ENV`       | Yes      | `production` in live environments    |
| `PORT`           | No       | Defaults per config (e.g. `3000`)    |
| `ADMIN_PASSWORD` | Yes      | Admin panel password (server refuses to start without it) |
| `SMTP_USER`      | No       | Gmail sender address                 |
| `SMTP_PASS`      | No       | Gmail App Password                   |
| `ADMIN_EMAIL`    | No       | Notification inbox (falls back to `SMTP_USER`) |

Good luck! 🚀

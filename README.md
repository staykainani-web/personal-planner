# 📅 Personal Planner

A personal productivity app for managing your calendar, reminders, tasks, timers and bucket-list goals. Everything is saved to your account in the cloud, so what you add on one device shows up on every other.

> **Status:** MVP in progress. The web app is working. The mobile app is planned.

<!-- Add a screenshot here: ![Personal Planner](docs/screenshot.png) -->

## Features

| | Feature | Status |
|---|---|---|
| 👤 | Accounts: register, log in, log out | ✅ Done |
| ✅ | Tasks: priority, due date, complete, edit, delete | ✅ Done |
| 📅 | Calendar: month and week views, create/edit/delete events, mark important dates | ✅ Done |
| 🔔 | Reminders: date and time, browser notifications, mark as completed | ✅ Done (web) |
| ⏱️ | Timer: countdown with start, pause and reset | ✅ Done |
| 🌍 | Bucket list: goals with optional target dates | ✅ Done |
| 📱 | Mobile app (React Native / Expo) | 🔜 Planned |
| 🔌 | External calendar integrations (Google Calendar, iCal import/export) | 🔜 Planned |

## Tech stack

- **Frontend:** React 18 + Vite
- **Backend and database:** [Supabase](https://supabase.com) (PostgreSQL, authentication, Row Level Security)
- **Mobile (planned):** React Native with Expo, sharing the same backend

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) (LTS version)
- A free [Supabase](https://supabase.com) account

### 1. Clone and install

```bash
git clone https://github.com/staykainani-web/personal-planner.git
cd personal-planner
npm install
```

### 2. Set up the database

1. Create a new project in Supabase.
2. Open **SQL Editor → New query**, paste the contents of [`schema.sql`](schema.sql), and click **Run**. This creates the tables, the access permissions, and the security rules that keep each user's data private.

### 3. Add your Supabase keys

In Supabase, go to **Project Settings → API** and copy the **Project URL** and the **anon public key**. Then:

```bash
cp .env.example .env
```

Open `.env` and fill in:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

> The `.env` file is listed in `.gitignore` and should never be committed.

For quick local testing, you can turn off **Authentication → Providers → Email → Confirm email** so you can log in right after registering.

### 4. Run the app

```bash
npm run dev
```

Open the address it prints (usually http://localhost:5173).

## Project structure

```
├── schema.sql          # Database tables, permissions and security rules
├── index.html
├── src/
│   ├── main.jsx        # App entry point
│   ├── App.jsx         # Login gate and tab navigation
│   ├── Auth.jsx        # Register and log in
│   ├── Tasks.jsx       # To-do list
│   ├── Calendar.jsx    # Month/week calendar and events
│   ├── Reminders.jsx   # Reminders and notifications
│   ├── Timer.jsx       # Countdown timer
│   ├── BucketList.jsx  # Bucket-list goals
│   ├── supabase.js     # Supabase client
│   └── index.css       # Styles
└── .env.example
```

## How your data is protected

Every record has a `user_id`. Supabase **Row Level Security** policies make sure each person can only read and change their own rows, even though everyone shares the same database. The anon key in `.env` is safe to use in the browser because the security rules, not the key, protect the data.

## Troubleshooting

**Blank white screen, with a `file:///` error in the console**
The app must be served by Vite. Run `npm run dev` and open the `http://localhost` address instead of double-clicking `index.html`.

**Blank white screen with `supabaseUrl is required`**
Your `.env` file is missing, misnamed, or in the wrong place. It must be named exactly `.env`, sit next to `package.json`, and use the `VITE_` variable names. Restart `npm run dev` after editing it.

**`permission denied for table ...`**
The database access permissions are missing. Run the `grant` statements at the bottom of [`schema.sql`](schema.sql) in the Supabase SQL Editor.

**`npm error ENOENT ... package.json`**
Your terminal is in the wrong folder. Run the commands from the folder that contains `package.json`.

**Reminder notifications don't appear**
Click **Enable notifications** on the Reminders tab and allow them in your browser. Notifications currently work only while Planner is open in a browser tab (any tab of the app is fine). Alerts with the app closed will come with the mobile version.

## Roadmap

- [x] Countdown timer
- [x] Bucket list
- [ ] Profile page
- [ ] Mobile app with push notifications
- [ ] Google Calendar and iCal import/export

## License

Choose a license for your project (for example [MIT](https://choosealicense.com/licenses/mit/)) and add a `LICENSE` file.

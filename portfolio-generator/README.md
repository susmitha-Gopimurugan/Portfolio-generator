# ⚡ PortfolioGen AI — v5 Final

> MERN Stack · MongoDB Atlas · JWT Auth · 15 Animated Templates · AI Bio · Resume Parser · Mobile Responsive

---

## 🚀 Quick Start

```bash
# 1. Install all dependencies
cd portfolio-generator
npm run install-all

# 2. Start development servers
npm run dev
# → Frontend: http://localhost:3000
# → Backend:  http://localhost:5000
```

The app opens directly to **Sign In / Register** page.

---

## 🔐 User Flow

```
Open App → Sign In / Register page
         ├── Create Account  → saved to MongoDB Atlas
         ├── Sign In         → JWT token, session persists
         └── Continue as Guest → browser localStorage only
                     ↓
              Builder (8 steps)
                     ↓
              Preview → Download ZIP / QR / Share
```

---

## ⚙️ Environment Variables (server/.env)

Already configured with your MongoDB Atlas:

```env
PORT=5000
MONGO_URI=mongodb+srv://susmi170205_db_user:portfolio@portfolio.frhcms8.mongodb.net/portfolioDB?retryWrites=true&w=majority
CLIENT_URL=http://localhost:3000
JWT_SECRET=portfoliogen_super_secret_jwt_key_2024_change_in_prod
OPENAI_API_KEY=your_openai_key_here  # optional — has rich fallback
NODE_ENV=development
```

---

## ✅ What's Fixed & New (v5)

| Feature | Status |
|---|---|
| **Auth page is entry point** | ✅ / redirects to /auth |
| **Guest mode** | ✅ Skip login with one click |
| **MongoDB Atlas** | ✅ Your Atlas URL pre-configured |
| **Photo upload (local)** | ✅ Browse from computer, auto-compressed |
| **Resume parser** | ✅ Extracts ALL: name, skills, exp, edu, projects |
| **AI Bio (rich)** | ✅ 3 paragraphs, 4 tones, compare all versions |
| **Date calendar picker** | ✅ MonthYear picker for experience dates |
| **Year dropdown** | ✅ For education start/end year |
| **Help page (AI chatbot)** | ✅ 14 topics, answers instantly |
| **Keyboard shortcuts** | ✅ Alt+→/← navigate, Alt+P preview, etc. |
| **Progress tracker** | ✅ Sidebar checklist of profile completeness |
| **Auto-save** | ✅ Saves to localStorage every 1.5s |
| **User menu** | ✅ Name, sign out, new portfolio |
| **Mobile responsive** | ✅ Bottom nav bar, step drawer |

---

## 📁 New Files in v5

```
client/src/
├── pages/
│   ├── AuthPage.js          ← Entry point (Sign In + Register + Guest)
│   └── HelpPage.js          ← AI chatbot with 14 topics
├── components/
│   ├── common/
│   │   ├── MonthYearPicker.js   ← Calendar picker for dates
│   │   └── KeyboardShortcuts.js ← Keyboard shortcuts modal
│   └── builder/
│       └── ProgressTracker.js   ← Sidebar completeness checklist
└── context/
    └── AuthContext.js       ← JWT + guest mode state

server/
├── models/User.js           ← MongoDB user schema (bcrypt)
├── controllers/authController.js ← register/login/profile
├── middleware/auth.js       ← JWT verify
└── routes/auth.js           ← /api/auth/*
```

---

## 🔑 Auth API

```
POST /api/auth/register    { username, email, password, name }
POST /api/auth/login       { emailOrUsername, password }
GET  /api/auth/me          (requires Bearer token)
PUT  /api/auth/profile     { name, avatar }
PUT  /api/auth/change-password { currentPassword, newPassword }
```

---

## ⌨️ Keyboard Shortcuts (Builder)

| Keys | Action |
|---|---|
| Alt + → | Next step |
| Alt + ← | Previous step |
| Alt + P | Open Preview |
| Alt + S | Check Score |
| Alt + H | Open Help |
| Alt + K | Show Shortcuts |

---

## 📱 QR Code Fix

QR encodes `localhost:3000` by default — not scannable externally.

**Fix in 60 seconds:**
1. Download ZIP → Extract
2. [app.netlify.com/drop](https://app.netlify.com/drop) → drag `index.html`
3. Get free URL → paste in QR Generator → Generate ✅

---

## 🎨 15 Animated Templates

| # | Name | Theme |
|---|---|---|
| 1 | Modern Pro | Corporate, ATS-friendly |
| 2 | Neon Cyberpunk | Glowing grid + typewriter |
| 3 | Glassmorphism | Frosted glass + aurora |
| 4 | Ultra Minimal | Swiss typography |
| 5 | Gradient Burst | Animated gradient header |
| 6 | Dark Pro | Sidebar layout |
| 7 | Aurora | Hue-rotating light beams |
| 8 | Retro Terminal | CRT scan line + monospace |
| 9 | Bento Cards | Pinterest grid |
| 10 | Magazine | Playfair editorial |
| 11 | Cosmic ✦ | Canvas star particles |
| 12 | Timeline Story ✦ | Animated milestones |
| 13 | Spotlight ✦ | Cursor-following light |
| 14 | Waves ✦ | SVG wave dividers |
| 15 | Hextech ✦ | Hexagon grid + neon |

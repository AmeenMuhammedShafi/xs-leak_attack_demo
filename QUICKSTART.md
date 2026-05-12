# 🔥 XS-Leak Timing Attack - Quick Start Guide

## ⚡ 30-Second Setup

### Terminal 1: Backend
```bash
cd c:\Users\acer\Desktop\compsec\victim-app
npm install
npm run seed     # ⭐ IMPORTANT: Populates products database
npm run dev
```

### Terminal 2: Victim Frontend
```bash
cd c:\Users\acer\Desktop\compsec\victim-app\client
npm install
npm start
```

**Opens**: http://localhost:3001

### Terminal 3: Attacker Frontend
```bash
cd c:\Users\acer\Desktop\compsec\attacker-app\client
npm install
npm start
```

**Opens**: http://localhost:3002

---

## 📋 Demo Steps (5 minutes)

### 1. Set Up User (Victim Site)
- Go to http://localhost:3001
- Register with any username/password
- Click **"🎬 Stages"** tab
- Choose **"Stage 2: Active Shopper"** → Click "Set Up Stage"
- ✅ Now user has cart items + order history

### 2. Run Attack (Attacker Page)
- Open new tab/window → http://localhost:3002
- Click **"▶️ Start Profiling"**
- Wait 10-15 seconds...
- 📊 See inferred profile

### 3. See Results
You should see:
- ✔️ Logged In: YES
- ✔️ Has Items in Cart: YES
- ✔️ Has Order History: YES
- 📈 Activity Level: **High** (Score: 8/10)

### 4. Change Behavior & Re-probe
- Return to http://localhost:3001
- Click **"🎬 Stages"** → Choose **"Stage 1: New User"**
- Return to http://localhost:3002
- Click "▶️ Start Profiling" again
- 📊 Profile changes! (All NO, Low activity)

---

## 🎬 Available Stages

| Stage | Setup Time | What It Does | Expected Result |
|-------|-----------|------------|-----------------|
| 1 | Instant | Fresh user, no activity | Low activity score |
| 2 | 2 sec | Add cart + place order | High activity, has items |
| 3 | 2 sec | Browse categories + wishlist | Interest indicators active |
| 4 | 2 sec | Everything: cart, orders, wishlist, browsing | Very high activity |

---

## 🔍 What's Happening?

### Behind the Scenes:
1. **Victim Site** - Real e-commerce app running on :3000
   - Has products database (seeded automatically)
   - Stores user carts, orders, wishlist
   - Endpoints with different response times

2. **Attacker Site** - Runs on different port (:3002)
   - Probes victim endpoints from another origin
   - Can't read responses (blocked by SOP)
   - Measures response times (NOT blocked!)
   - Infers behavior from timing differences

3. **Profiling Engine**
   - Sends 50 requests per endpoint
   - Calculates average response time
   - Compares against thresholds
   - Outputs: User behavior profile

---

## 🛠️ Troubleshooting

### MongoDB Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Fix**: Start MongoDB (or update `MONGODB_URI` in `.env`)

### Port Already in Use
```
Error: listen EADDRINUSE :::3000
```
**Fix**: Kill process or change port in `.env`

### Products Not Showing
```bash
# Re-run seed script
cd victim-app
npm run seed
```

### Attacker App Won't Start
```bash
# Make sure client has package.json
cd attacker-app/client
npm install
npm start
```

---

## 📚 File Overview

```
compsec/
├── victim-app/
│   ├── server/
│   │   ├── server.js           # Express API + endpoints
│   │   ├── models/             # MongoDB schemas
│   │   └── seed.js             # Database seeding
│   └── client/                 # React shopping UI
│
└── attacker-app/
    └── client/                 # React attack interface
        └── components/
            └── ProfilingEngine.js  # ⭐ Core attack logic
```

---

## 💡 Key Takeaways

✅ **What Works**: Response time variations leak user behavior
✅ **Why It Works**: More data = more processing = slower response
✅ **Why It's Hidden**: Same-Origin Policy blocks data access, not timing
✅ **Real-World Impact**: Attacker knows: cart status, order history, interests, browsing patterns

---

## 🚀 Next Steps

1. Explore different stages and watch profile change
2. Check browser DevTools Network tab to see actual request timings
3. Try modifying thresholds in `ProfilingEngine.js` to see how accuracy changes
4. Read the full README.md for technical deep-dive

Enjoy! 🎯

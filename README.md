# XS-Leak Timing Side-Channel Attack - Complete MERN Demo

Demonstrates how **response time variations** in cross-origin requests reveal user behavior **without accessing any data**.

## Project Structure

```
compsec/
├── victim-app/              # Shopping store (port 3000 backend, 3000 frontend)
│   ├── server/
│   │   ├── server.js        # Express API with timing-based endpoints
│   │   └── models/          # MongoDB schemas (User, Cart, Order, etc.)
│   ├── client/              # React shopping UI
│   └── package.json
│
└── attacker-app/            # Attack site (port 3001)
    ├── client/              # React profiling interface
    │   └── components/
    │       └── ProfilingEngine.js  # Timing probe + inference logic
    └── package.json
```

---

##  Quick Start

### Prerequisites
- Node.js 16+
- MongoDB running locally (or update connection string in `.env`)

### Installation

> **Note**: `node_modules` directories and lock files have been removed to reduce folder size. You must reinstall dependencies before running the project.

```bash
# Install victim-app dependencies
cd victim-app
npm install
cd client
npm install
cd ../..

# Install attacker-app dependencies
cd attacker-app
npm install
cd client
npm install
cd ../..
```

### Step 0: Seed Products Database

```bash
cd victim-app
npm run seed
```

This populates MongoDB with 15 products (5 Electronics, 5 Fashion, 5 Books).

### Step 1: Start Victim App

```bash
cd victim-app

# Start backend (terminal 1)
npm run dev

# Start frontend (terminal 2)
cd client
npm start
```

**Backend**: http://localhost:3000
**Frontend**: http://localhost:3001

### Step 2: Start Attacker App

```bash
cd attacker-app/client
npm start
```

**Attacker Page**: http://localhost:3002

---

### Access URLs:
- **Victim Website**: http://localhost:3001
- **Attacker Page**: http://localhost:3002

### 1. **Setup User Profile**
   - Go to http://localhost:3001
   - Register/login
   - Click **"🎬 Stages"** tab
   - Choose a demo stage (1-4) to set up different user behaviors

### 2. **Open Attacker Page**
   - Open http://localhost:3002 in **same or different browser/tab**
   - This is on a **different origin** (different port)

### 3. **Run Profiling**
   - Click **"▶️ Start Profiling"** button
   - Attacker silently probes all endpoints
   - Results appear in real-time

### 4. **Observe Inferred Profile**
   - ✔️ Logged in?
   - ✔️ Has items in cart?
   - ✔️ Has order history?
   - ✔️ Interested in Electronics?
   - ✔️ Recently viewed Fashion?
   - etc.

### 5. **Change Behavior & Re-probe**
   - Go back to shopping site
   - Switch to a different demo stage (or manually shop)
   - Return to attacker page
   - Click profiling again
   - **Result updates!** 🎯

---

## 🎬 Demo Stages

The victim app includes **4 predefined stages** to quickly test different user scenarios:

| Stage | Scenario | Visible Signals |
|-------|----------|-----------------|
| 1 | Fresh User | Only basic auth timing |
| 2 | Active Shopper | Cart + Orders → Slow responses |
| 3 | Category Viewer | Browsing history + Wishlist → Mixed timings |
| 4 | Heavy User | All activities → All endpoints slow |

**How to use:**
1. Click "🎬 Stages" tab in victim app
2. Click "Set Up Stage" button for desired scenario
3. Go to attacker page
4. Click "▶️ Start Profiling"
5. See what gets revealed
6. Return and switch stages to observe profile updates

---

### Victim App - Natural Timing Variations

**Key Principle**: No artificial delays. Real data = real processing time.

#### Endpoints with Timing Differences:

| Endpoint | Empty State | Full State | Difference |
|----------|------------|-----------|-----------|
| `/api/cart` | ~40ms | ~90ms | +50ms |
| `/api/orders?page=5` | ~40ms | ~150ms | +110ms |
| `/api/search?q=iphone` | ~40ms | ~100ms | +60ms |
| `/api/recent/<category>` | ~40ms | ~95ms | +55ms |
| `/api/wishlist` | ~40ms | ~90ms | +50ms |

More items → more DB queries → more processing → **measurable delay**.

---

### Attacker App - Timing-Based Inference

#### Probing Mechanism (JavaScript)

```javascript
async function probe(url, attempts = 50) {
  let total = 0;
  for (let i = 0; i < attempts; i++) {
    let start = performance.now();
    await fetch(url, { 
      credentials: 'include',    // Send cookies automatically
      mode: 'no-cors'            // Allowed cross-origin
    });
    total += (performance.now() - start);
  }
  return total / attempts;
}
```

**Key Points**:
- `credentials: 'include'` → browser sends cookies
- Multiple attempts → reduce noise
- `performance.now()` → microsecond precision
- `mode: 'no-cors'` → requests go through even though we can't read response

---

#### Rule-Based Profiling Engine

```javascript
function analyzeTimings(timings) {
  return {
    loggedIn: timings.cart > 50 || timings.orders > 100,
    hasCart: timings.cart > 100,
    hasOrders: timings.orders > 150,
    interestedInElectronics: timings.searchElectronics > 150,
    // ... more inferences
  };
}
```

**Logic**:
- Slow `/cart` → user has items
- Slow `/orders` → user has order history
- Slow `/search?q=iphone` → search results exist (user interested)
- Slow `/recent/Electronics` → user visited that category

---

## 🔐 Key Security Concepts

### 1. **Same-Origin Policy (SOP)**
   - Attacker **cannot read** response body
   - But can **measure request timing**
   - `fetch()` succeeds even with `mode: 'no-cors'`

### 2. **Cross-Origin Requests Allowed**
   - `<img>`, `<script>`, `<link>`, `fetch()` are allowed
   - Server's CORS headers are checked AFTER request/response
   - Timing is measured BEFORE data is discarded

### 3. **Timing Side-Channel**
   - Response time leaks information
   - No need to read actual data
   - Behavior leaves traces

---

## 📊 Technical Details

### Backend Response Times

**Cart Endpoint Example**:
```javascript
app.get('/api/cart', authMiddleware, async (req, res) => {
  const cart = await Cart.findOne({ userId }).populate('items');
  
  // Natural slowness from pagination + DB load
  if (cart && cart.items.length > 0) {
    await new Promise(r => setTimeout(r, Math.random() * 50));
  }
  
  res.json(cart);
});
```

The timeout represents **natural processing overhead**:
- Serializing larger payloads
- More DB queries for populated fields
- Network transfer time differences

---

### Measurement & Aggregation

Raw timings (noisy):
```
Attempt 1: 245ms
Attempt 2: 238ms
Attempt 3: 251ms
Attempt 4: 242ms
...
Average: 240ms
```

Threshold-based classification:
```
> 100ms → Data exists
≤ 100ms → Empty/not accessed
```

---

## 🎓 Learning Outcomes

By exploring this project, you'll understand:

1. **Timing side-channels** as an attack vector
2. **Same-Origin Policy limitations** - data access blocked, timing not
3. **Cross-origin request behavior** - cookies sent, responses blocked
4. **Behavior inference** - converting low-signal measurements into profiles
5. **Defense strategies** - constant-time responses, request batching

---

## 🛡️ Mitigation Strategies

### For Developers:
1. **Constant-time responses** - always add random delays
2. **Response padding** - make all responses similar size
3. **Request batching** - group requests to normalize timing
4. **Rate limiting** - limit probe attempts

### For Users:
1. Use **VPN/proxy** - masks timing from attacker
2. Browser **fingerprinting protection**
3. **Cookie policies** - restrict cross-origin cookie access

---

## 📚 Files Overview

### Victim App

**Backend**:
- `server/server.js` - Express API, all endpoints
- `server/models/User.js` - User authentication
- `server/models/Cart.js` - Shopping cart
- `server/models/Order.js` - Order history
- `server/models/Wishlist.js` - Wishlist
- `server/models/SearchHistory.js` - Search tracking
- `server/models/ViewHistory.js` - Category views

**Frontend**:
- `client/src/App.js` - Main app + auth logic
- `client/src/components/Auth.js` - Login/Register
- `client/src/components/Dashboard.js` - Shopping interface
- `client/src/App.css` - Styling

### Attacker App

**Frontend**:
- `client/src/components/ProfilingEngine.js` - **Core attack logic**
  - `probe()` - timing measurement
  - `analyzeTimings()` - inference engine
- `client/src/App.js` - Main attacker UI
- `client/src/App.css` - Simple styling

---

## ⚠️ Disclaimer

This is **educational research** demonstrating a real security vulnerability.

**Purpose**: Security awareness and defense mechanisms.

**Not intended for**: Actual unauthorized profiling or malicious use.

---

## 🤝 Next Steps

1. Run both apps
2. Walk through the demo
3. Experiment with:
   - Different numbers of probes
   - Different threshold values
   - Adding fake delays to backend
   - Using VPN/proxy

---

**Made for Computer Security Course** 🎓

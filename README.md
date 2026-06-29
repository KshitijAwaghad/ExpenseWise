# 📈 ExpenseWise

<div align="center">

  🚀 **Live Application:** [expensewise-rho.vercel.app](https://expensewise-rho.vercel.app)

  [![Next.js Version](https://img.shields.io/badge/Next.js-16.2.9-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
  [![React Version](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react)](https://react.dev)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
  [![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-green?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/atlas)
  [![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com)
  [![Vercel Deployment](https://img.shields.io/badge/Vercel-Deployed-black?style=for-the-badge&logo=vercel)](https://vercel.com)

  **ExpenseWise** is a production-grade, fully responsive personal finance tracking SaaS application. It is designed from the ground up for high performance, database efficiency, and strict security isolation—making it a perfect showcase for modern full-stack web engineering.

</div>

---

## 🗺️ System Architecture Diagram

```mermaid
graph TD
    Client[Browser UI / Next.js Client] -->|HTTP Requests| EdgeProxy[Next.js 16 Edge Proxy / proxy.ts]
    EdgeProxy -->|Valid JWT Cookie| APIRoutes[App Router API Routes]
    EdgeProxy -->|Invalid / Missing Token| LoginRedirect[Redirect to /login]
    APIRoutes -->|1. Parse & Validate| Zod[Zod Schema Validation]
    Zod -->|2. Check connection| CachedDB[Cached Database Pool / db.ts]
    CachedDB -->|3. Query / Persist| MongoDB[(MongoDB Atlas Cloud)]
    MongoDB -->|4. Documents| MongooseModels[Mongoose Schemas / User, Expense, Income, Budget]
```

---

## 🚀 Key Features

* **📊 Interactive Analytics Dashboard**: Real-time financial health cards (total savings rate, income vs. expense volumes) and dynamic interactive charts powered by **Recharts**.
* **💼 Transactions Management**: Fully paginated, filterable, and searchable tables to manage income records and expenses.
* **⚠️ Smart Budget Utilizations**: Custom monthly limits per category (Food, Bills, Transport, etc.). Automatically computes pacing and alerts users (at 80%, 90%, and 100% utilization thresholds).
* **🎯 Savings Goal Tracker**: Configurable savings targets with custom timelines and goal progress indicators.
* **📸 Native Receipt Storage**: Users can upload receipt images/PDFs which are securely encoded as **Base64 Data URIs** and saved natively in the MongoDB collection (eliminating expensive external object storage buckets).
* **📄 Financial Export Suite**: Print-ready styled PDF statement templates (tailored via print CSS media rules) and spreadsheet exports utilizing **xlsx**.
* **🔐 Secure Session Management**: Custom JWT authentication stored in HTTP-only, secure, SameSite cookies to protect against XSS/CSRF attacks.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 19, Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Lucide Icons, Zustand (State Management) |
| **Backend** | Next.js Serverless Route Handlers, JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcryptjs`) |
| **Database** | MongoDB Atlas, Mongoose ODM |
| **Validation** | Zod (Typesafe request body parsing) |
| **Deployment** | Vercel (CI/CD Pipeline integration) |

---

## 📂 Engineering & Architecture Highlights

### 1. Cached Serverless Database Pool (`src/lib/db.ts`)
To prevent connection exhaustion in serverless runtimes (where routes scale down and up dynamically), connection pooling is cached globally across hot-reloads:
```typescript
// Maintains a cached connection across hot-reloads in serverless environments
let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}
```

### 2. Edge Routing Proxy (`src/proxy.ts`)
Using Next.js 16's updated network boundary layer convention, `proxy.ts` intercepts requests, validates session tokens, and handles secure redirection boundaries before page data fetching begins.

### 3. Strict Input Verification & Zod schemas (`src/app/api/expenses/route.ts`)
Every API endpoint validates and sanitizes input data server-side using Zod models. This guarantees data integrity in MongoDB and blocks malformed requests before queries execute.

### 4. Fully Isolated User States
There are no global administration overrides, bypasses, or mock/hardcoded dashboards. Data isolation is maintained strictly at the query layer (`userId: loggedInUser.id`), meaning every user's data remains private and secure.

---

## ⚙️ Local Development Setup

### 1. Clone the Repository & Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables
Create a `.env.local` file in the root directory:
```env
# MongoDB Atlas or Local connection URI
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/expensewise

# Secret key used for signing JWTs
JWT_SECRET=your_secure_random_jwt_secret_key

# Formspree Form ID (optional fallback to MongoDB contact records if empty)
NEXT_PUBLIC_FORMSPREE_ID=your_formspree_id
```

### 3. Start the Local Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the app locally.

### 4. Build for Production
```bash
npm run build
```

---

## 🧪 Integration Database Testing
The project includes a built-in schema verification script accessible at `/api/test-db`. 
When triggered, this serverless test endpoint:
1. Verifies the connection pool state.
2. Creates a temporary test user and corresponding records.
3. Tests budget alerts and savings milestones calculations.
4. Executes a cascading delete, pruning the test records cleanly from your database.
5. Returns a detailed validation JSON report.

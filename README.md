# 📈 ExpenseWise

**ExpenseWise** is a full-stack, responsive personal finance tracking application built using modern web technologies. Designed for performance, reliability, and security, it allows users to track their incomes, manage budget limits, set savings goals with automated projections, and generate detailed PDF and Excel statements.

This repository serves as a portfolio project demonstrating modern Next.js architecture, type-safe APIs, cached database connection models, and clean UI/UX designs.

---

## 🚀 Key Features

* **Interactive Overview Dashboard**: Key metrics (total savings rate, income vs. expense volumes) and interactive charts powered by **Recharts**.
* **Transactions Log**: Paginated, filterable, and searchable trackers for both incomes and expenses.
* **Budget Envelopes & Utilization Alerts**: Standard categories (Food, Transport, Bills, etc.) with custom monthly spending limits. Automatic triggers calculate pacing and alert users (at 80%, 90%, and 100% utilization).
* **Savings Goal Projections**: Goal tracking with target amounts and dates. The system aggregates current goal balances and uses rule-based AI checks to celebrate milestones or issue pacing alerts.
* **Receipt Backup Integration**: Direct receipt image upload and storage saved natively in MongoDB Atlas.
* **Financial Reporting & Exports**: Print-ready PDF statement formatting (CSS print rules) and spreadsheet exports using **xlsx**.
* **Secure Session Management**: Custom JWT implementation using secure, HTTP-only, and SameSite cookies.
* **Responsive Styling**: Vibrant, modern layout featuring fully responsive components and dark mode support using **Tailwind CSS v4**.

---

## 🛠️ Tech Stack & Architecture

### Frontend
* **Framework**: React 19 (Next.js 16 App Router)
* **Language**: TypeScript
* **Styling**: Tailwind CSS v4 (PostCSS)
* **Icons**: Lucide React
* **State Management**: Zustand (Auth state) & React Context (Toasts)

### Backend
* **Server**: Next.js Serverless Route Handlers
* **Database**: MongoDB (Mongoose Object Modeling)
* **Validation**: Zod (API payload schema parsing)
* **Authentication**: JSON Web Tokens (`jsonwebtoken`) & password hashing (`bcryptjs`)

---

## 📂 Architecture Highlights

### 1. Cached Serverless Database Pool
To operate efficiently in a serverless environment (like Vercel), the application implements connection caching in [db.ts](file:///s:/Projects/ExpenseWise/src/lib/db.ts) to prevent connection exhaustion during hot-reloads and route invocations:
```typescript
// Maintains a cached connection across hot-reloads in serverless environments
let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}
```

### 2. Light Network Edge Interception
Using Next.js 16's updated network boundary layer convention, [proxy.ts](file:///s:/Projects/ExpenseWise/src/proxy.ts) intercepts route requests to validate tokens, redirect unauthenticated users to `/login`, and prevent authenticated sessions from accessing auth pages.

### 3. Strict Input Verification
All API inputs are strictly sanitized and parsed at the server level using **Zod schemas** (e.g., [route.ts](file:///s:/Projects/ExpenseWise/src/app/api/expenses/route.ts#L10)) to reject invalid data structures before reaching the database.

---

## ⚙️ Getting Started & Local Setup

### 1. Clone & Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the root directory:
```env
# MongoDB connection URI (local instance or MongoDB Atlas)
MONGODB_URI=mongodb://localhost:27017/expensewise

# Secret key used for signing JWTs
JWT_SECRET=your_secure_random_jwt_secret_key
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

### 4. Build for Production
```bash
npm run build
```

---

## 🧪 Integration & Schema Testing
The project includes a built-in schema and trigger verification script accessible at `/api/test-db`. 
When triggered (via a GET request), this endpoint:
1. Connects to the database.
2. Creates a temporary test user and records.
3. Simulates budget utilization to verify alert triggers.
4. Executes a cascading delete (pruning user, transactions, and notification records).
5. Reports verification details in a clean log format.

# VouchSafe

A hyper-local, community-verified freelance platform that converts offline social trust into verifiable digital reputation.

## 🎯 Overview

VouchSafe is a full-stack web application designed for a national-level hackathon. It connects workers (tailors, electricians, caregivers, artisans) with users who need their services, building trust through verified job completion and community vouching.

### Core Features

- **Firebase Authentication** - Secure email/password authentication
- **Worker Search** - Find workers by skill and radius (Haversine distance calculation)
- **Trust Score System** - Dynamic trust scoring based on:
  - Completed jobs (5 points each)
  - Weighted vouches from trusted community members
  - Dispute penalties (-10 points)
  - Inactivity decay after 30 days
- **Job Management** - Create, complete, and dispute jobs
- **Vouching System** - Community members vouch for workers after job completion
- **Workload Sharing** - Workers can refer excess jobs to trusted peers

## 🏗️ Architecture

### Backend
- **Node.js** with Express.js
- **Firebase Admin SDK** for authentication and Firestore
- RESTful API architecture
- Modular structure with routes, controllers, services, and middleware

### Frontend
- **React** with Vite
- **Tailwind CSS** for styling
- **Firebase Web SDK** for authentication
- **Axios** for API calls
- React Router for navigation

## 📁 Project Structure

```
VouchSafe/
├── backend/
│   ├── src/
│   │   ├── routes/          # API route definitions
│   │   ├── controllers/     # Request handlers
│   │   ├── services/        # Business logic (trust, distance, referral)
│   │   ├── middleware/      # Auth and role middleware
│   │   ├── config/          # Firebase configuration
│   │   ├── app.js           # Express app setup
│   │   └── server.js        # Server entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/           # React pages
│   │   ├── components/      # Reusable components
│   │   ├── services/        # API and Firebase services
│   │   ├── App.jsx          # Main app component
│   │   └── main.jsx         # Entry point
│   ├── package.json
│   └── .env.example
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js (LTS version)
- Firebase project with:
  - Authentication enabled (Email/Password)
  - Firestore database
  - Service account key

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Firebase:**
   - Go to Firebase Console → Project Settings → Service Accounts
   - Generate a new private key
   - Save it as `backend/src/config/serviceAccountKey.json`
   - **⚠️ Never commit this file to version control**

4. **Create `.env` file:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Firebase project ID:
   ```
   PORT=5000
   FIREBASE_PROJECT_ID=your-project-id
   FRONTEND_URL=http://localhost:5173
   ```

5. **Start the server:**
   ```bash
   npm start
   # or for development with auto-reload:
   npm run dev
   ```

   The backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your Firebase Web SDK config:
   ```
   VITE_FIREBASE_API_KEY=your-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   VITE_API_BASE_URL=http://localhost:5000
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:5173`

## 🔐 Authentication Flow

1. User signs up/logs in via Firebase Auth (frontend)
2. Frontend receives Firebase ID token
3. Frontend sends token in `Authorization: Bearer <token>` header
4. Backend verifies token using Firebase Admin SDK
5. Backend attaches user info to `req.user`

## 📡 API Endpoints

### Auth
- `GET /api/auth/me` - Get current user profile

### Workers
- `POST /api/workers/profile` - Create/update worker profile
- `GET /api/workers/search?skill=&radius=&latitude=&longitude=` - Search workers
- `GET /api/workers/:id` - Get worker by ID

### Jobs
- `POST /api/jobs/create` - Create a new job
- `POST /api/jobs/:id/complete` - Mark job as completed
- `POST /api/jobs/:id/dispute` - Dispute a job

### Vouches
- `POST /api/vouches/create` - Create a vouch for a worker

### Referrals
- `POST /api/referrals/create` - Create a referral
- `POST /api/referrals/:id/accept` - Accept a referral

## 🗄️ Firestore Collections

- **users** - User profiles (email, role)
- **workers** - Worker profiles (name, skills, location, trustScore)
- **jobs** - Job postings (status: CREATED, COMPLETED, DISPUTED, VOUCHED)
- **vouches** - Community vouches for workers
- **referrals** - Workload sharing referrals

## 🧮 Trust Score Algorithm

Trust scores range from 0-100:

1. **Base Score**: 20 (starting score for new workers)
2. **Completed Jobs**: +5 points per job
3. **Weighted Vouches**: 
   - If voucher is a worker: `min(voucherTrustScore / 20, 5)` points
   - If voucher is a regular user: +1 point
4. **Disputes**: -10 points per dispute
5. **Inactivity Decay**: -1 point per day after 30 days of inactivity

Trust scores are recalculated automatically after:
- Job completion
- Vouch creation
- Job dispute

## 📏 Distance Calculation

Uses the Haversine formula to calculate great-circle distance between two coordinates on Earth. Workers are filtered and sorted by distance when latitude/longitude are provided in search queries.

## 🎨 Frontend Pages

- **Login** (`/login`) - Firebase authentication
- **Search** (`/search`) - Search workers by skill and radius
- **Worker Profile** (`/worker/:id`) - View worker details and create jobs
- **Dashboard** (`/dashboard`) - User's personal dashboard

## 🔒 Security

- All API endpoints (except public search) require Firebase authentication
- Backend verifies all Firebase ID tokens
- No direct Firestore access from frontend
- Service account key stored securely (not in version control)

## 🚧 Development Notes

- Backend uses ES6 modules (`type: "module"`)
- Frontend uses Vite for fast development
- CORS is configured for local development
- Environment variables are required for both backend and frontend

## 📝 Environment Variables

### Backend (.env)
```
PORT=5000
FIREBASE_PROJECT_ID=your-project-id
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_API_BASE_URL=http://localhost:5000
```

## 🎯 Demo-Ready Features

✅ Clean, modern UI with Tailwind CSS  
✅ Responsive design  
✅ Loading and error states  
✅ Trust score visualization  
✅ Distance-based worker search  
✅ Job lifecycle management  
✅ Community vouching system  
✅ Workload sharing (referrals)  

## 📄 License

ISC

## 👥 Hackathon Ready

This application is structured for a national-level hackathon with:
- Production-ready code structure
- Clear separation of concerns
- Comprehensive error handling
- Scalable architecture
- Well-documented code
- Demo-ready UI/UX

---

**Built with ❤️ for VouchSafe**


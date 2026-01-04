# VouchSafe Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Enable **Authentication** → **Email/Password**
4. Create **Firestore Database** (start in test mode for development)
5. Go to **Project Settings** → **Service Accounts**
6. Click **Generate New Private Key**
7. Save the JSON file as `backend/src/config/serviceAccountKey.json`

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your FIREBASE_PROJECT_ID
npm start
```

Backend runs on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env and add your Firebase Web SDK config (from Firebase Console → Project Settings → General)
npm run dev
```

Frontend runs on `http://localhost:5173`

### 4. Test the Application

1. Open `http://localhost:5173`
2. Sign up with email/password
3. Create a worker profile (Dashboard → Become a Worker)
4. Search for workers
5. Create a job
6. Complete and vouch for jobs

## 🔑 Firebase Configuration

### Backend (.env)
```
PORT=5000
FIREBASE_PROJECT_ID=your-project-id-here
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
Get these from Firebase Console → Project Settings → General → Your apps → Web app config:

```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_API_BASE_URL=http://localhost:5000
```

## ⚠️ Important Notes

- **Never commit** `serviceAccountKey.json` to version control
- Make sure both backend and frontend are running
- Firestore security rules should allow backend access (service account has admin access)
- For production, update CORS settings and environment variables

## 🐛 Troubleshooting

**Backend won't start:**
- Check if `serviceAccountKey.json` exists in `backend/src/config/`
- Verify Firebase project ID in `.env`

**Frontend can't connect:**
- Ensure backend is running on port 5000
- Check CORS settings in backend
- Verify Firebase Web SDK config in frontend `.env`

**Authentication fails:**
- Ensure Email/Password is enabled in Firebase Console
- Check Firebase project ID matches in both configs

## 📚 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Explore the API endpoints
- Customize the trust score algorithm if needed
- Add more features for your hackathon demo!

---

Happy coding! 🎉


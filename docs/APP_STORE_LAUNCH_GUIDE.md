# Vahana Whiteway — Production & App Store Launch Guide

This repository contains **both**:
1. **Production Full-Stack Web + PWA + Backend API (`backend/` + `backend/db/schema.sql` + `docker-compose.yml`)**
2. **Native iOS & Android Mobile Projects (`ios/` & `android/` via Capacitor)** configured with App ID `com.vahanawhiteway.app`, native Status Bar theming, Haptics, native Camera photo upload, Push Notifications, and Apple Guideline 5.1.1(v) in-app Account Deletion.

---

## Step 1: Launch Production Backend & Database

### Option A — Deploy with Docker Compose (Any VPS / Cloud VM)
```bash
cp backend/.env.example backend/.env
# Fill in JWT_SECRET, MSG91_AUTH_KEY, RAZORPAY_KEY_ID/SECRET, RESEND_API_KEY
docker compose up -d --build
```

### Option B — Managed Cloud (Recommended for Zero Ops)
1. **PostgreSQL Database:** Create a database on **Supabase**, **Neon**, or **AWS RDS**, then execute `backend/db/schema.sql`.
2. **Backend API (`backend/`):** Deploy the `backend/` folder to **Render**, **Railway**, or **Google Cloud Run** with the variables listed in `backend/.env.example`:
   - `DATABASE_URL` — PostgreSQL connection string
   - `JWT_SECRET` — 64-char random secret (`openssl rand -hex 32`)
   - `MSG91_AUTH_KEY` & `MSG91_TEMPLATE_ID` — India DLT-approved SMS OTP template
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` — UPI / Card / Autopay
   - `RESEND_API_KEY` & `RECEIPT_FROM_EMAIL` — Digital morning delivery & invoice receipts
3. **Nightly 10:00 PM IST Cutoff Cron:** Schedule `npm run dispatch:nightly` inside `backend/` daily at `22:00 IST` (`16:30 UTC`) to materialize tomorrow morning's rider dispatch sheets by hub (`Tellapur`, `Kokapet`, `Kompally`, `Narsingi`).
4. **Connect Frontend:** Set `VITE_API_URL=https://api.vahanawhiteway.com` in your frontend build environment (`.env.production` or GitHub Actions repository secret).

---

## Step 2: Build & Submit to Google Play Store (Android)

1. Build the latest web bundle and sync native plugins:
   ```bash
   npm run build
   npx cap sync android
   ```
2. Open the native Android project in **Android Studio**:
   ```bash
   npx cap open android
   ```
3. In Android Studio: **Build → Generate Signed Bundle / APK → Android App Bundle (`.aab`)**.
4. Upload the signed `.aab` in **Google Play Console** (`$25` one-time developer registration):
   - Use `resources/icon.png` (1024×1024) & `public/icons/icon-512.png` for store listing icon.
   - Link your live Privacy Policy URL (`https://vahanawhiteway.com/privacy-policy`).
   - Declare Phone Number & Delivery Address in Data Safety (encrypted in transit; user-deletable in-app).

---

## Step 3: Build & Submit to Apple App Store (iOS)

*(Requires a Mac with Xcode 15+ and an Apple Developer Program membership, `$99/year`)*

1. Build and sync iOS project:
   ```bash
   npm run build
   npx cap sync ios
   ```
2. Open the native iOS project in **Xcode**:
   ```bash
   npx cap open ios
   ```
3. Under **Signing & Capabilities**:
   - Select your Apple Developer Team and confirm Bundle Identifier `com.vahanawhiteway.app`.
   - Enable **Push Notifications** capability.
   - Confirm `NSCameraUsageDescription` & `NSPhotoLibraryUsageDescription` strings are set in `Info.plist` for profile photo uploads.
4. Choose **Product → Archive → Distribute App → App Store Connect** to publish to **TestFlight**, verify on a physical iPhone, then submit for App Store Review.
   - **Apple Guideline 5.1.1(v) Account Deletion:** Already built in (`Profile → Delete Account Permanently` calls `DELETE /api/account`).
   - **Apple Guideline 3.1.3(e) Physical Goods:** Fresh milk, paneer, and ghee are physical deliveries outside the app, so Razorpay / UPI payments are permitted without Apple's 30% IAP fee.

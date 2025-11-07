# CropChain - Firebase Authentication Setup

## Firebase Configuration

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Enable Authentication and Firestore

2. **Enable Authentication Methods**
   - Go to Authentication > Sign-in method
   - Enable Email/Password
   - Enable Google Sign-in
   - Enable Phone authentication

3. **Add Authorized Domains**
   - Go to Authentication > Settings > Authorized domains
   - Add `localhost:5173` to the authorized domains list
   - This is required for local development with Vite

4. **Configure Firestore**
   - Go to Firestore Database
   - Create database in production mode
   - Deploy the security rules from `firestore.rules`

5. **Update Firebase Config**
   - Replace the config in `src/config/firebase.js` with your actual Firebase config

## Authentication Flow

### For Both Farmers and Consumers:
- Email/Password signup and login
- Google Sign-in
- Phone number authentication with OTP

### Redirects after login:
- **Farmers** → Dashboard (to upload crops)
- **Consumers** → Marketplace (to browse and buy crops)

## Security Rules

The Firestore security rules ensure:
- Only farmers can create/update/delete crops
- Users can only access their own data
- Proper role-based access control

## Components

- `AuthContext`: Manages authentication state
- `SignupPage`: Handles user registration
- `LoginPage`: Handles user login
- `CropUpload`: Farmers can upload crops
- `CropMarketplace`: Consumers can browse and buy crops

## Usage

1. Install dependencies: `npm install`
2. Update Firebase config
3. Deploy Firestore rules
4. Run the app: `npm run dev`
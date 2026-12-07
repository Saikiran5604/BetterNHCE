#!/bin/bash
set -e

echo "================================"
echo "  BetterNHCE Setup Script"
echo "================================"
echo ""

# Step 1: Firebase Login
echo "Step 1: Firebase Authentication"
echo "-------------------------------"
if firebase projects:list > /dev/null 2>&1; then
    echo "✓ Already logged in to Firebase"
else
    echo "Opening Firebase login..."
    firebase login --no-localhost
fi
echo ""

# Step 2: Create Firebase Project
echo "Step 2: Firebase Project Setup"
echo "------------------------------"
PROJECT_ID="better-nhce"

echo "Checking if project 'better-nhce' exists..."
if firebase projects:list 2>/dev/null | grep -q "$PROJECT_ID"; then
    echo "✓ Project '$PROJECT_ID' already exists"
else
    echo "Creating Firebase project '$PROJECT_ID'..."
    firebase projects:create "$PROJECT_ID" --display-name "BetterNHCE" 2>/dev/null || {
        echo ""
        echo "⚠ Could not auto-create project. This is normal if the ID is taken."
        echo "Please enter your Firebase project ID (create one at https://console.firebase.google.com):"
        read -r PROJECT_ID
    }
fi
echo ""

# Step 3: Select the project
echo "Step 3: Selecting project..."
firebase use "$PROJECT_ID" 2>/dev/null || firebase use --add
echo ""

# Step 4: Enable services
echo "Step 4: Enable Firestore, Storage, and Auth"
echo "--------------------------------------------"
echo "Please ensure the following are enabled in Firebase Console:"
echo "  1. Authentication > Sign-in method > Google (enable it)"
echo "  2. Cloud Firestore (create database in production mode)"
echo "  3. Storage (set up in production mode)"
echo ""
echo "Firebase Console: https://console.firebase.google.com/project/$PROJECT_ID"
echo ""
read -p "Press Enter once you've enabled these services..."
echo ""

# Step 5: Deploy Firestore & Storage rules
echo "Step 5: Deploying security rules..."
firebase deploy --only firestore:rules,storage:rules --project "$PROJECT_ID" 2>/dev/null && {
    echo "✓ Security rules deployed"
} || {
    echo "⚠ Could not deploy rules automatically. Deploy them manually:"
    echo "  firebase deploy --only firestore:rules,storage:rules"
}
echo ""

# Step 6: Get Firebase config
echo "Step 6: Firebase Web App Configuration"
echo "---------------------------------------"
echo "Go to Firebase Console > Project Settings > General > Your apps"
echo "If no web app exists, click 'Add app' > Web > Register"
echo ""
echo "Copy the firebaseConfig values and enter them below:"
echo ""

read -p "API Key: " API_KEY
read -p "Auth Domain (e.g. your-project.firebaseapp.com): " AUTH_DOMAIN
read -p "Project ID: " PROJ_ID
read -p "Storage Bucket (e.g. your-project.firebasestorage.app): " STORAGE_BUCKET
read -p "Messaging Sender ID: " SENDER_ID
read -p "App ID: " APP_ID

cat > .env.local << EOF
NEXT_PUBLIC_FIREBASE_API_KEY=$API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=$AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID=$PROJ_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=$STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=$SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID=$APP_ID
EOF

echo ""
echo "✓ .env.local created"
echo ""

# Step 7: Test build
echo "Step 7: Building the app..."
npm run build
echo ""

# Step 8: Deploy to Vercel
echo "Step 8: Deploying to Vercel"
echo "---------------------------"
echo "Logging into Vercel..."
vercel login 2>/dev/null || true
echo ""
echo "Deploying..."
vercel --prod --yes
echo ""

echo "================================"
echo "  Setup Complete!"
echo "================================"
echo ""
echo "Your BetterNHCE app is now live!"
echo "Share the URL with your MTech CSE classmates."
echo ""
echo "Don't forget to add the Vercel deployment URL to Firebase Auth's"
echo "authorized domains: Firebase Console > Authentication > Settings > Authorized domains"

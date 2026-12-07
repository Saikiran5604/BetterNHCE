#!/bin/bash
# One-time admin setup script for BetterNHCE
# Run: bash setup-admin.sh

set -e
PROJECT="betternhce"

echo "=== Step 1: Deploy Firestore rules ==="
npx firebase deploy --only firestore:rules --project "$PROJECT"
echo ""

echo "=== Step 2: Open the admin page to complete setup ==="
echo ""
echo "Now visit: https://better-nhce.vercel.app/admin"
echo "Sign in with reddysaikiran257@gmail.com"
echo "Click 'Activate Admin Access' to register yourself as admin"
echo ""
echo "After that, go to /admin to review and approve content."
echo "To remove duplicate seeded content, go to /seed and re-seed (duplicates are skipped automatically)."
echo ""
echo "Done!"

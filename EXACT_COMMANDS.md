# 🚀 EXACT COMMAND EXECUTION GUIDE

Follow these **exact commands** in order. Copy and paste each one.

---

## STEP 1: KILL ANY EXISTING NODE PROCESSES

**Open PowerShell** and run:

```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2
Write-Host "✅ Stopped any existing Node processes"
```

**Expected**: No error output. If you see "Process not found", that's fine.

---

## STEP 2: NAVIGATE TO YOUR PROJECT FOLDER

```powershell
cd "d:\Promotezz International RYK\Portfolio website new\client\New folder"
```

**Verify**: Your prompt should show:
```
PS D:\Promotezz International RYK\Portfolio website new\client\New folder>
```

---

## STEP 3: VERIFY YOUR .env FILE

```powershell
type .env
```

**Output should look like**:
```
NODE_ENV=development
PORT=3000
ALLOWED_ORIGINS=http://localhost:5500,http://localhost:3000
STRIPE_PUBLISHABLE_KEY=pk_test_...YOUR_KEY...
STRIPE_SECRET_KEY=sk_test_...YOUR_KEY...
STRIPE_WEBHOOK_SECRET=whsec_YOUR_SECRET_HERE
STRIPE_ACCOUNT_ID=acct_YOUR_ACCOUNT_ID_HERE
SESSION_SECRET=dev_session_secret_change_in_production
ENCRYPTION_KEY=dev_encryption_key_change_in_production
LOG_LEVEL=info
```

**⚠️ CRITICAL**: If `STRIPE_PUBLISHABLE_KEY` contains `YOUR_KEY_HERE`, you need real keys:

### Get Real Stripe Test Keys (2 minutes)

1. Go to https://dashboard.stripe.com/apikeys
2. Copy the **Publishable Key** (starts with `pk_test_`)
3. Copy the **Secret Key** (starts with `sk_test_`)
4. Edit `.env` file:

```powershell
# Open .env in Notepad
notepad .env
```

5. Update these lines:
```
STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_ACTUAL_KEY_FROM_STRIPE
STRIPE_SECRET_KEY=sk_test_YOUR_ACTUAL_KEY_FROM_STRIPE
```

6. Save and close

7. **Verify it worked**:
```powershell
type .env | Select-String "STRIPE_PUBLISHABLE_KEY"
```

---

## STEP 4: INSTALL DEPENDENCIES (if needed)

```powershell
npm list
```

If you see errors, run:
```powershell
npm install
```

**Expected**: Shows 74 packages installed

---

## STEP 5: START THE BACKEND SERVER

**This is crucial** - Keep this PowerShell window open:

```powershell
npm start
```

**Expected output**:
```
> fintechpay-payment-system@1.0.0 start
> node server.js

🚀 Payment server running on port 3000
✅ Environment: development
✅ CORS enabled for: http://localhost:5500,http://localhost:3000
```

✅ **If you see this, the server is running correctly!**

**⚠️ If you see an error**, scroll to the **ERROR REFERENCE** section at bottom.

**DO NOT CLOSE THIS WINDOW** - Leave it running while you do the rest.

---

## STEP 6: OPEN A NEW PowerShell WINDOW

Leave the server window open and **open a NEW PowerShell window**:
- Press `Win + X` then select "Windows PowerShell (Admin)"
- Or: Right-click PowerShell icon > Run as Administrator

---

## STEP 7: TEST THE BACKEND (In NEW window)

```powershell
# Navigate to project (repeat STEP 2 in new window)
cd "d:\Promotezz International RYK\Portfolio website new\client\New folder"

# Test 1: Health check
Invoke-RestMethod -Uri "http://localhost:3000/api/health" | ConvertTo-Json

# Test 2: Get Stripe config
Invoke-RestMethod -Uri "http://localhost:3000/api/config" | ConvertTo-Json
```

**Expected output for Test 1**:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:45.123Z"
}
```

**Expected output for Test 2**:
```json
{
  "publishableKey": "pk_test_YOUR_ACTUAL_KEY"
}
```

✅ **If you see these responses, your backend is working!**

---

## STEP 8: REFRESH YOUR CODE

Since you modified main.js, you need to reload the browser.

Open your browser and go to:
```
http://localhost:3000/index.html
```

Then press **Ctrl + Shift + R** to do a hard refresh (bypass cache).

---

## STEP 9: CHECK BROWSER CONSOLE (F12)

1. Press **F12** to open Developer Tools
2. Click the **Console** tab
3. You should see:
   ```
   ✅ Payment processor initialized
   ✅ Card element mounted successfully
   ```

**If you see these messages, card fields should be visible on the page!**

---

## STEP 10: VERIFY CARD ELEMENT IS VISIBLE

Look at the payment form on the page:

You should see:
- ✅ "Payment Amount" input field
- ✅ Currency dropdown
- ✅ **"Card Details" section with a card input field** (This is what was missing!)
- ✅ "Pay Now" button

If you see the card input field, **you've fixed the problem!**

---

## STEP 11: TEST A PAYMENT

### Enter Payment Details:
1. **Amount**: Type `10.00`
2. **Currency**: Select `USD`
3. **Card Number**: Type `4242 4242 4242 4242`
4. **CVC**: Type `424`
5. **Date**: Type `1225` (stands for 12/25)
6. Click **Pay Now**

### Expected Success:
After 2-3 seconds, you should see:
- ✅ "Payment Successful!" message
- ✅ Transaction ID displayed
- ✅ Amount shown

### If Payment Fails:

Check browser console for error. Common ones:

| Error | Solution |
|-------|----------|
| `Invalid API Key provided` | Your Stripe key in .env is wrong - check it's from dashboard |
| `No such payment_intent` | Server error - check server window for error message |
| `Cannot read property 'confirmCardPayment'` | main.js not properly initialized |

---

## 📋 COMMAND REFERENCE SHEET

Copy this if you need to stop and restart:

```powershell
# STOP SERVER (in the window running npm start)
Ctrl + C

# KILL ALL NODE PROCESSES
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

# NAVIGATE TO PROJECT
cd "d:\Promotezz International RYK\Portfolio website new\client\New folder"

# START SERVER AGAIN
npm start

# TEST ENDPOINTS (in different window)
Invoke-RestMethod -Uri "http://localhost:3000/api/health"
Invoke-RestMethod -Uri "http://localhost:3000/api/config"

# OPEN BROWSER
Start-Process "http://localhost:3000/index.html"
```

---

## 🚨 ERROR REFERENCE

### Error 1: "Address already in use :::3000"

**Cause**: Another process using port 3000

**Fix**:
```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2
npm start
```

---

### Error 2: "Cannot find module 'express'"

**Cause**: Dependencies not installed

**Fix**:
```powershell
npm install
npm start
```

---

### Error 3: "Stripe is not defined" in console

**Cause**: Stripe.js not loading from CDN

**Fix**: Check index.html has this in the `<head>`:
```html
<script src="https://js.stripe.com/v3/"></script>
```

If missing, add it. Save file. Refresh browser.

---

### Error 4: "Failed to fetch /api/config"

**Cause**: Server not running

**Fix**:
1. Check the window running `npm start`
2. If it crashed, you'll see error there
3. Fix the error
4. Run `npm start` again

---

### Error 5: "Card element container not found"

**Cause**: Missing `<div id="card-element">` in HTML

**Fix**: Open index.html, search for `card-element`. Should exist around line 109.

If missing:
```html
<div id="card-element" class="stripe-card-element">
    <!-- Stripe will inject card element here -->
</div>
```

---

## ✅ FINAL CHECKLIST

- [ ] Server running without errors (`npm start`)
- [ ] `/api/health` endpoint returns 200
- [ ] `/api/config` returns publishable key
- [ ] Browser shows payment form
- [ ] Card input field is visible
- [ ] Console shows "✅ Card element mounted successfully"
- [ ] Can type in amount field
- [ ] Pay button becomes enabled when amount > $0.50
- [ ] Test payment with 4242 4242 4242 4242 succeeds
- [ ] Success message displays with transaction ID

---

## 🎯 You're Done When:

1. Card element is visible in browser ✅
2. Console shows no errors ✅
3. Test payment succeeds ✅
4. You see transaction ID ✅

**Time to complete**: ~15 minutes

---

## 📞 Quick Help

**Card field still missing?**
1. Press F12
2. Look for red errors in Console
3. Find error in table above
4. Follow solution

**Payment not working?**
1. Make sure card fields are visible first
2. Check browser console for error message
3. Find error in table above

**Server keeps crashing?**
1. Check error message in server window
2. Look it up above
3. Fix the issue
4. Restart with `npm start`

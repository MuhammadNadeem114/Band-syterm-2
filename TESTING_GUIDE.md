# 🧪 COMPLETE PAYMENT TESTING GUIDE

## Before You Test

Make sure you have completed:
1. ✅ Backend server running (`npm start`)
2. ✅ .env file has real Stripe test keys
3. ✅ main.js has been modified (setupStripeElements without async)
4. ✅ Browser refreshed with Ctrl+Shift+R

---

## TEST 1: Verify Backend Connectivity

### In PowerShell:

```powershell
# Test health endpoint
Invoke-RestMethod -Uri "http://localhost:3000/api/health"
```

**Expected output**:
```
status    timestamp
------    ---------
ok        2024-01-15T10:30:45.123Z
```

✅ **If you see this, backend is working**

### In PowerShell (Test 2):

```powershell
# Test config endpoint
Invoke-RestMethod -Uri "http://localhost:3000/api/config"
```

**Expected output**:
```
publishableKey
--------------
pk_test_YOUR_ACTUAL_KEY_HERE
```

✅ **If you see `pk_test_` key, Stripe is configured**

---

## TEST 2: Verify Frontend Initialization

### In Browser Console (Press F12):

You should see these logs:

```
✅ Payment processor initialized
✅ Card element mounted successfully
```

**If you see these**, card fields are loaded.

**If you don't see these**, check for red errors:

```javascript
// Paste this in console to check Stripe object
console.log('Stripe object:', typeof Stripe);
console.log('Card element exists:', document.getElementById('card-element') !== null);
```

Expected response:
```
Stripe object: function
Card element exists: true
```

---

## TEST 3: Test Card Element Input

### On the payment page:

1. Look for the **"Card Details"** section
2. You should see a card input field that looks like:
   ```
   │  Card number  │ MM/YY │ CVC │
   ```

3. Click in the card field
4. Type: `4242 4242 4242 4242`

**Expected**: 
- ✅ Numbers appear as you type
- ✅ Field formatting is applied
- ✅ No red error messages

If the field doesn't accept input:
- Check console for error: `Cannot mount card element`
- Make sure `<div id="card-element">` exists in index.html

---

## TEST 4: Test Form Validation

### Amount Field:

1. Find the "Payment Amount" input
2. Enter: `9.99` (amount < $0.50 minimum)

**Expected**: 
- ✅ "Pay Now" button is **disabled** (grayed out)

3. Clear and enter: `0.50`

**Expected**: 
- ✅ "Pay Now" button is **enabled** (clickable)

### Currency Selection:

1. Select different currencies from dropdown:
   - USD ($)
   - EUR (€)
   - GBP (£)
   - AUD (A$)
   - CAD (C$)

**Expected**: 
- ✅ Currency symbol changes next to amount
- ✅ Pay button shows correct amount

---

## TEST 5: Successful Payment Test

### Test Data:

| Field | Value |
|-------|-------|
| Amount | 10.00 |
| Currency | USD |
| Card Number | 4242 4242 4242 4242 |
| CVC | 424 |
| Date | 1225 (Dec 2025) |

### Step-by-Step:

1. **Enter Amount**: Click amount field, type `10.00`
2. **Select Currency**: Leave as `USD` (or choose any)
3. **Enter Card Number**: Click card field, type `4242 4242 4242 4242`
4. **Enter CVC**: Tab or click CVC field, type `424`
5. **Enter Date**: Tab or click date field, type `1225`
6. **Click Pay**: Click the "Pay Now" button

### Expected Flow:

**Immediately**:
- ✅ Button shows "Processing your secure payment..."
- ✅ Loading spinner appears

**After 2-3 seconds**:
- ✅ Form disappears
- ✅ "Payment Successful!" message appears
- ✅ Shows transaction ID (like `pi_...`)
- ✅ Shows amount (`$10.00 USD`)

### In Browser Console:

You should see logs like:
```
✅ Payment processor initialized
✅ Card element mounted successfully
POST http://localhost:3000/api/create-payment-intent 200
```

---

## TEST 6: Declined Card Test

This tests error handling.

### Test Data:

| Field | Value |
|-------|-------|
| Card Number | 4000 0000 0000 0002 |
| CVC | 424 |
| Date | 1225 |
| Amount | 5.00 |

### Expected Flow:

1. Enter details (use declined card above)
2. Click "Pay Now"
3. After 2-3 seconds: "Payment Failed" message appears
4. Shows error: "Your card was declined"
5. Shows "Try Again" button
6. Clicking "Try Again" resets form

### In Browser Console:

You might see:
```
POST http://localhost:3000/api/create-payment-intent 200
error: {code: "card_declined", message: "Your card was declined"}
```

---

## TEST 7: Invalid Card Test

### Test Data:

| Field | Value |
|-------|-------|
| Card Number | 4000 0000 0000 9995 |
| Amount | 5.00 |

### Expected Flow:

1. Type card number: `4000 0000 0000 9995`
2. You might see **red error** under card field: "Your card number is invalid"
3. Click "Pay Now" anyway
4. Should fail with error message

---

## TEST 8: Minimum Amount Test

### Test Data:

| Field | Value |
|-------|-------|
| Amount | 0.25 |

### Expected:

1. Type `0.25` in amount field
2. "Pay Now" button stays **disabled** (grayed out)
3. Hint text shows: "Minimum payment is $0.50"

This protects against accidental low payments.

---

## TEST 9: Multiple Currencies Test

### Repeat TEST 5 but with different currency:

**Test 1**: USD, $10.00
**Test 2**: EUR, €8.50
**Test 3**: GBP, £7.25

### Expected:

- ✅ Each succeeds
- ✅ Currency symbol correct in confirmation
- ✅ Amount displayed correctly

---

## TEST 10: Reset/New Payment

After a successful payment:

1. You see "✅ Payment Successful!" message
2. Click "Make Another Payment" button
3. Form should reset

**Expected**:
- ✅ Card field clears
- ✅ Amount field clears  
- ✅ Form ready for new payment
- ✅ Same test card works again (no limit on test cards)

---

## 🔍 DEBUGGING CHECKLIST

If tests don't pass, check in this order:

### Issue: Card field not visible

- [ ] Refresh browser (Ctrl+Shift+R)
- [ ] Check console for errors (F12)
- [ ] Verify `<div id="card-element">` in index.html
- [ ] Verify Stripe.js loaded: Check Networks tab in DevTools

### Issue: Payment button disabled when it shouldn't be

- [ ] Check amount >= $0.50
- [ ] Make sure amount field has value
- [ ] Check console for JavaScript errors

### Issue: Payment fails with "no such payment_intent"

- [ ] Check server window for errors
- [ ] Verify STRIPE_SECRET_KEY in .env (check it's not YOUR_KEY_HERE)
- [ ] Restart server: Ctrl+C then `npm start`

### Issue: "CORS error" in console

- [ ] Verify ALLOWED_ORIGINS in .env includes your origin
- [ ] Default: `http://localhost:3000,http://localhost:5500`
- [ ] Restart server after .env changes

### Issue: "Invalid API Key" error

- [ ] Go to https://dashboard.stripe.com/apikeys
- [ ] Copy Publishable Key (pk_test_...)
- [ ] Copy Secret Key (sk_test_...)
- [ ] Update .env with actual keys
- [ ] Restart server

### Issue: Payment stuck on "Processing..."

- [ ] Check browser console for errors (F12)
- [ ] Check server window for errors
- [ ] Try smaller amount ($1.00)
- [ ] Restart server

---

## 📊 Test Results Table

Copy and fill this in as you test:

| Test | Expected | Actual | Pass? |
|------|----------|--------|-------|
| Backend health check | 200 status | ? | |
| Config endpoint | Returns pk_test_key | ? | |
| Card element visible | Yes | ? | |
| Amount validation | Button disables < $0.50 | ? | |
| Successful payment | Success message | ? | |
| Declined card | Error message | ? | |
| New payment button | Form resets | ? | |
| Currency switch | Symbol changes | ? | |

---

## ✅ ALL TESTS PASSING?

If you've passed all tests above:

1. ✅ Stripe card elements are loading
2. ✅ Frontend connects to backend
3. ✅ Payments process successfully
4. ✅ Error handling works

**You've fixed the issue!**

---

## 🚀 Next Steps

1. **Get Real Stripe Keys** (when ready for production):
   - https://dashboard.stripe.com/apikeys
   - Switch to Live mode (toggle top right)
   - Copy pk_live_ and sk_live_ keys
   - Update .env

2. **Deploy** (when ready):
   - Push code to GitHub
   - Deploy to Heroku, AWS, or DigitalOcean
   - Update ALLOWED_ORIGINS with your domain

3. **Add Features** (optional):
   - Email confirmations
   - Database logging
   - Admin dashboard
   - Customer receipts

---

## 📞 Still Having Issues?

Check the troubleshooting guides:
1. `DIAGNOSTIC_AND_FIX_GUIDE.md` - Common problems
2. `EXACT_COMMANDS.md` - Command reference
3. Browser Console (F12) - Error messages
4. Server Window - Server errors

---

## 🎉 Congratulations!

Your Stripe payment system is now:
- ✅ Fully functional locally
- ✅ Tested and verified
- ✅ Ready to integrate
- ✅ Production-ready (with live keys)

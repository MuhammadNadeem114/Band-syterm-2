# Quick Terminal Commands Reference

## Starting the Payment System

### Windows PowerShell
```powershell
cd "d:\Promotezz International RYK\Portfolio website new\client\New folder"
npm start
```

### Windows Command Prompt (cmd)
```cmd
cd "d:\Promotezz International RYK\Portfolio website new\client\New folder"
npm start
```

### Expected Output
```
✅ Payment server running at http://localhost:3000
🔐 Stripe keys loaded from .env
```

---

## First Time Setup

### Install Dependencies
```powershell
npm install
```

This installs:
- `express` - Web server
- `stripe` - Payment processing
- `cors` - Security
- `dotenv` - Configuration

---

## Testing Commands

### Test Server Health
```powershell
curl http://localhost:3000/api/health
```

Expected response:
```json
{"status":"ok","timestamp":"2024-01-15T10:30:45.123Z"}
```

### Test Stripe Config Endpoint
```powershell
curl http://localhost:3000/api/config
```

Expected response:
```json
{"publishableKey":"pk_test_XXXXXXXXXXXXX"}
```

---

## Browser Testing

### Open in Browser
```
http://localhost:3000/index.html
```

### Open DevTools
- **Windows:** `F12` or `Ctrl+Shift+I`
- **Mac:** `Cmd+Option+I`

### Check Console Logs
1. Press `F12`
2. Click **Console** tab
3. Look for these messages:
   ```
   ✅ Payment server initialized
   🔧 Creating Stripe Elements instance...
   ✅ Card element mounted successfully - card field is now active!
   ```

### Monitor Network Requests
1. Press `F12`
2. Click **Network** tab
3. Perform a payment
4. Verify these requests:
   - `/api/config` → Status 200
   - `/api/create-payment-intent` → Status 200

---

## Stopping the Server

### Stop Running Server
```powershell
# In the terminal where npm start is running:
Ctrl+C

# Confirmation - type 'Y' and press Enter if prompted
Y
```

---

## Troubleshooting Commands

### Check Node.js Installation
```powershell
node --version
npm --version
```

Should show version numbers like:
```
v22.20.0
10.5.0
```

### Check if Port 3000 is In Use
```powershell
netstat -ano | findstr :3000
```

If a process is listed, either:
1. Stop that process, or
2. Use a different port:
   ```powershell
   $env:PORT=3001
   npm start
   ```

### Clear npm Cache
```powershell
npm cache clean --force
npm install
```

### Reinstall Dependencies
```powershell
# Remove node_modules folder
rm -r node_modules

# Remove package-lock.json
rm package-lock.json

# Reinstall
npm install
```

---

## Testing with cURL

### Test Card Payment (Advanced)
```powershell
$body = @{
    amount = 1000
    currency = "usd"
    description = "Test Payment"
} | ConvertTo-Json

curl -X POST http://localhost:3000/api/create-payment-intent `
  -Header "Content-Type: application/json" `
  -Body $body
```

Expected response includes:
```json
{
  "clientSecret": "pi_xxx_secret_xxx",
  "amount": 1000,
  "currency": "usd"
}
```

---

## Viewing Logs in Real Time

### Redirect Server Output to File
```powershell
npm start > payment_server.log 2>&1
```

### View Log File While Server Runs
```powershell
Get-Content payment_server.log -Wait
```

---

## Environment Configuration

### View Current Environment Variables
```powershell
# Show all environment variables
dir env:

# Show specific variables
$env:STRIPE_PUBLISHABLE_KEY
$env:PORT
```

### Set Environment Variables (Temporary)
```powershell
# Only active in current PowerShell session
$env:PORT=3001
$env:NODE_ENV=production

npm start
```

---

## File Structure Reference

```
New folder/
├── index.html          ← Payment form UI
├── main.js            ← Frontend Stripe code
├── server.js          ← Backend Express server
├── styles.css         ← Animations & styling
├── package.json       ← Dependencies list
├── package-lock.json  ← Locked versions
├── .env               ← Stripe keys (SECRET - don't share)
├── node_modules/      ← Installed packages
└── VERIFICATION_GUIDE.md  ← This guide
```

---

## Common Issues & Fixes

### "command not found: npm"
```powershell
# Download Node.js from https://nodejs.org/
# Install it, then restart PowerShell

# Verify installation
npm --version
```

### "Port 3000 already in use"
```powershell
# Option 1: Stop the other process
Get-Process node | Stop-Process -Force

# Option 2: Use different port
$env:PORT=3001
npm start
```

### "Cannot find module 'express'"
```powershell
npm install
npm start
```

### "STRIPE_SECRET_KEY not found"
```powershell
# Verify .env file exists in current directory
Get-Content .env

# If missing, create it with your Stripe keys
# Then restart server
```

---

## Performance Testing

### Check Server Response Time
```powershell
# Create payment intent and measure time
Measure-Command {
  curl -X POST http://localhost:3000/api/create-payment-intent `
    -Header "Content-Type: application/json" `
    -Body '{"amount":1000,"currency":"usd"}'
}
```

Target: < 500ms response time

---

## Advanced: Debug Mode

### Run with Verbose Logging
```powershell
# Edit server.js and uncomment debug lines
# Then restart:
npm start
```

### Use Node.js Debugger
```powershell
node inspect server.js

# In debugger:
c  # continue
s  # step into
n  # step over
p variableName  # print variable value
q  # quit
```

---

## Deployment Preparation

### Production Build Check
```powershell
$env:NODE_ENV=production
npm start
```

### Verify All Endpoints
```powershell
# Health check
curl http://localhost:3000/api/health

# Config endpoint
curl http://localhost:3000/api/config

# Create payment intent
curl -X POST http://localhost:3000/api/create-payment-intent `
  -Header "Content-Type: application/json" `
  -Body '{"amount":1000,"currency":"usd"}'
```

All should return successfully!

---

## Quick Start (TL;DR)

```powershell
# 1. Navigate to project folder
cd "d:\Promotezz International RYK\Portfolio website new\client\New folder"

# 2. Install packages (first time only)
npm install

# 3. Start server
npm start

# 4. Open browser
# http://localhost:3000

# 5. Open DevTools
F12

# 6. Check console for success message
# "✅ Card element mounted successfully - card field is now active!"
```

Done! Your payment system is running. 🚀

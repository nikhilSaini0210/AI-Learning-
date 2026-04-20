# Render Deployment Guide for ScoreBoat API

## Critical Configuration Required

After deploying to Render, you MUST configure the following environment variables for full functionality:

### 1. SMS Service (Mobile Login/OTP)

```
FAST2SMS_API_KEY=your_fast2sms_api_key_here
```

**How to get Fast2SMS API Key:**
1. Visit https://www.fast2sms.com/
2. Sign up for an account
3. Go to Dashboard → Dev API
4. Copy your API key
5. Add it to Render environment variables

**Without this:** Mobile login and OTP features will fail with "Failed to send OTP" error.

### 2. Database Configuration

```
MONGO_URI=your_mongodb_atlas_connection_string
REDIS_URL=your_redis_connection_string
```

### 3. Security & Authentication

```
JWT_ACCESS_SECRET=your_strong_random_secret_minimum_32_chars
BCRYPT_SALT_ROUNDS=12
```

### 4. AI Service (Question Generation)

```
GROQ_API_KEY=your_groq_api_key_here
GROQ_AI_MODEL=llama-3.3-70b-versatile
GROQ_PROVIDER=groq
```

**How to get Groq API Key:**
1. Visit https://console.groq.com/
2. Sign up and verify your account
3. Go to API Keys section
4. Create a new API key
5. Add it to Render environment variables

### 5. Email Service (Brevo/Sendinblue)

```
BREVO_API_KEY=your_brevo_api_key_here
SENDER_EMAIL=admin@yourdomain.com
SENDER_NAME=ScoreBoat
```

### 6. Payment Integration (Razorpay)

```
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### 7. CORS Configuration

```
CORS_ORIGIN=*
ALLOWED_ORIGIN_LIVE=https://your-frontend-url.vercel.app
ALLOWED_ORIGIN_LIVE_DOMAIN=https://yourdomain.com
```

### 8. Frontend URLs

```
FRONTEND_BASE_URL=https://your-frontend-url.vercel.app
BACKEND_BASE_URL=https://your-backend-url.onrender.com
APP_LOGIN_DEEPLINK=https://your-frontend-url.vercel.app/login
```

### 9. Node Environment

```
NODE_ENV=production
PORT=4000
API_PREFIX=/api/v1
```

### 10. Optional (OAuth)

```
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
```

---

## Step-by-Step Render Deployment

### 1. Create New Web Service

1. Log in to Render Dashboard
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Select the `scoreboat-api` directory (if monorepo)

### 2. Configure Build Settings

```
Build Command: npm install
Start Command: npm start
```

### 3. Add Environment Variables

Go to "Environment" tab and add ALL the variables listed above.

**Important:** Copy from your `.env` file but update URLs to production values.

### 4. Verify Deployment

After deployment, check the Render logs:

```
✅ Fast2SMS API key configured
✅ Groq AI API key configured
✅ MongoDB connection opened to...
✅ Server running at http://localhost:4000
```

If you see warnings like:
```
⚠️  FAST2SMS_API_KEY not configured - Mobile OTP login will NOT work
```

Then you need to add that environment variable in Render dashboard.

### 5. Test Endpoints

Test the following endpoints to verify deployment:

```bash
# Health check
curl https://your-backend-url.onrender.com/

# CSRF token (should work)
curl https://your-backend-url.onrender.com/api/v1/csrf-token

# Mobile OTP (should work if Fast2SMS configured)
curl -X POST https://your-backend-url.onrender.com/api/v1/auth/mobile/request-otp \
  -H "Content-Type: application/json" \
  -d '{"mobile":"9876543210","mobileCountryCode":"+91"}'
```

---

## Troubleshooting

### Mobile OTP Not Working

**Error:** "Failed to send OTP. Please try again."

**Solution:**
1. Check Render logs for error messages
2. Verify FAST2SMS_API_KEY is set in environment variables
3. Verify Fast2SMS account has credits/balance
4. Check Fast2SMS dashboard for API usage limits

### Database Connection Failed

**Error:** "MongoDB connection failed"

**Solution:**
1. Verify MONGO_URI is correct (include username, password, database name)
2. Check MongoDB Atlas network access allows Render's IP (or allow all: 0.0.0.0/0)
3. Verify database user has read/write permissions

### Redis Connection Failed

**Error:** "Redis connection failed"

**Solution:**
1. Verify REDIS_URL format: `rediss://default:password@host:6379`
2. For Upstash Redis, ensure TLS is enabled (rediss:// not redis://)
3. Check Redis provider dashboard for connection issues

### AI Generation Not Working

**Error:** "AI request failed"

**Solution:**
1. Verify GROQ_API_KEY is set
2. Check Groq API key is valid and has quota
3. Visit https://console.groq.com/ to check usage/limits

---

## Environment Variables Checklist

Use this checklist before deploying:

- [ ] `MONGO_URI` - Database connection
- [ ] `REDIS_URL` - Cache and sessions
- [ ] `JWT_ACCESS_SECRET` - Authentication
- [ ] `FAST2SMS_API_KEY` - Mobile OTP (critical for mobile login)
- [ ] `GROQ_API_KEY` - AI question generation
- [ ] `BREVO_API_KEY` - Email service
- [ ] `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` - Payments
- [ ] `ALLOWED_ORIGIN_LIVE` - Frontend URL for CORS
- [ ] `FRONTEND_BASE_URL` - Frontend URL for redirects
- [ ] `BACKEND_BASE_URL` - Backend URL for emails/callbacks
- [ ] `NODE_ENV=production`

---

## Security Best Practices

1. **Never commit `.env` file to Git** - It contains sensitive credentials
2. **Use strong secrets** - JWT_ACCESS_SECRET should be 32+ random characters
3. **Enable HTTPS** - Render provides this automatically
4. **Restrict CORS** - Set specific frontend URLs, not `*`
5. **Monitor logs** - Check Render logs regularly for errors
6. **Rotate secrets** - Change API keys periodically
7. **Enable 2FA** - On all third-party services (Fast2SMS, Groq, etc.)

---

## Post-Deployment Testing

After deployment, test these features:

1. **Email Registration** - Register with email, verify email link works
2. **Mobile Registration** - Register with mobile, verify OTP is received
3. **Mobile Login** - Login with mobile number and OTP
4. **Password Reset** - Request password reset email
5. **AI Generation** - Generate questions/flashcards
6. **Payment Flow** - Test Razorpay payment (use test mode first)
7. **Google OAuth** - Test Google login if configured

---

## Getting Help

If you encounter issues:

1. Check Render logs first (Dashboard → Logs tab)
2. Check third-party service dashboards (Fast2SMS, Groq, MongoDB Atlas)
3. Verify all environment variables are set correctly
4. Test API endpoints using Postman/curl
5. Check MongoDB Atlas network access settings
6. Verify Redis connection string format

---

## Quick Reference: Third-Party Services

| Service | Purpose | Sign Up URL | Dashboard |
|---------|---------|-------------|-----------|
| Fast2SMS | Mobile OTP | https://www.fast2sms.com/ | https://www.fast2sms.com/dashboard |
| Groq | AI Generation | https://console.groq.com/ | https://console.groq.com/ |
| MongoDB Atlas | Database | https://www.mongodb.com/cloud/atlas | https://cloud.mongodb.com/ |
| Upstash Redis | Cache | https://upstash.com/ | https://console.upstash.com/ |
| Brevo | Email Service | https://www.brevo.com/ | https://app.brevo.com/ |
| Razorpay | Payments | https://razorpay.com/ | https://dashboard.razorpay.com/ |

---

**Last Updated:** 2026-02-14
**Version:** 1.0.0

# ScoreBoat (SmartPrepAI) - System Architecture

> Comprehensive architecture documentation for the ScoreBoat educational platform

**Version:** 1.0
**Last Updated:** February 2026
**Type:** Full-Stack Web Application (PWA)

---

## 📋 Table of Contents

1. [High-Level Architecture](#high-level-architecture)
2. [System Components](#system-components)
3. [External Integrations](#external-integrations)
4. [Data Flow](#data-flow)
5. [Technology Stack](#technology-stack)
6. [Security Architecture](#security-architecture)
7. [Deployment Architecture](#deployment-architecture)
8. [Database Schema](#database-schema)
9. [API Architecture](#api-architecture)
10. [Caching Strategy](#caching-strategy)

---

## 🏗️ High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Browser]
        PWA[Progressive Web App]
        MOBILE[Mobile Browser]
    end

    subgraph "CDN & Edge"
        CDN[CDN - Static Assets]
        EDGE[Edge Locations]
    end

    subgraph "Frontend - React Application"
        VITE[Vite Dev Server]
        REACT[React 19.2.0]
        ROUTER[React Router 7.10]
        STATE[Context API]
        UI[Tailwind CSS]
        PWA_SW[Service Worker]
    end

    subgraph "Backend - Node.js API"
        EXPRESS[Express 5.1.0]
        ROUTES[API Routes]
        CONTROLLERS[Controllers]
        SERVICES[Business Logic]
        MIDDLEWARE[Middlewares]
        CRON[Cron Jobs]
    end

    subgraph "Data Layer"
        MONGODB[(MongoDB Atlas)]
        REDIS[(Redis Cache)]
        SESSION[Session Store]
    end

    subgraph "External Services"
        GROQ[Groq AI - LLaMA]
        BREVO[Brevo - Email]
        FAST2SMS[Fast2SMS - SMS]
        RAZORPAY[Razorpay - Payment]
        GOOGLE[Google OAuth]
    end

    subgraph "Background Processing"
        BULL[Bull Queue]
        WORKERS[Background Workers]
    end

    WEB --> CDN
    MOBILE --> CDN
    CDN --> REACT
    REACT --> ROUTER
    REACT --> STATE
    REACT --> UI
    REACT --> PWA_SW

    REACT --> EXPRESS
    EXPRESS --> ROUTES
    ROUTES --> CONTROLLERS
    CONTROLLERS --> SERVICES
    SERVICES --> MIDDLEWARE

    SERVICES --> MONGODB
    SERVICES --> REDIS
    MIDDLEWARE --> SESSION

    SERVICES --> GROQ
    SERVICES --> BREVO
    SERVICES --> FAST2SMS
    SERVICES --> RAZORPAY
    SERVICES --> GOOGLE

    EXPRESS --> BULL
    BULL --> WORKERS
    WORKERS --> MONGODB
    WORKERS --> BREVO
    WORKERS --> FAST2SMS

    CRON --> MONGODB
    CRON --> REDIS
```

---

## 🧩 System Components

### 1. Frontend Application (scoreboat-webui)

#### Architecture Pattern
- **Pattern:** Component-Based Architecture with Context API
- **Framework:** React 19.2.0 with TypeScript 5.9.3
- **Build Tool:** Vite 7.2.4
- **State Management:** React Context API (no Redux)

#### Directory Structure
```
scoreboat-webui/src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (Button, Input, etc.)
│   ├── Auth/           # Authentication components
│   ├── Profile/        # Profile-related components
│   └── Loader/         # Loading components
├── pages/              # Page components
│   ├── auth/           # Login, Register, ForgotPassword
│   ├── dashboard/      # User dashboard
│   └── exam/           # Exam pages
├── admin/              # Complete admin panel (sub-application)
│   ├── pages/          # Admin pages
│   ├── components/     # Admin-specific components
│   ├── apiservice/     # Admin API services
│   └── context/        # Admin state management
├── context/            # Global state providers
│   ├── AuthContext     # User authentication
│   ├── ExamContext     # Exam state
│   ├── AIContext       # AI-generated content
│   ├── BookmarkContext # Bookmarks
│   └── ThemeContext    # Dark/Light mode
├── services/           # API service layer
│   ├── authService     # Authentication APIs
│   ├── examService     # Exam APIs
│   ├── paymentService  # Payment APIs
│   └── mobileAuthService # Mobile login APIs
├── hooks/              # Custom React hooks
├── types/              # TypeScript type definitions
├── utils/              # Helper functions
├── routes/             # Routing configuration
├── assets/             # Images, icons, fonts
└── pwa/                # PWA configuration

Total Components: ~150+
Total Pages: ~25+
Lines of Code: ~45,000+
```

#### Key Features
- **Progressive Web App (PWA)**
  - Offline support
  - Install prompts
  - Service Worker caching
  - Push notifications ready

- **Responsive Design**
  - Mobile-first approach
  - Tailwind breakpoints (sm, md, lg, xl)
  - Touch-friendly interfaces

- **Dark Mode**
  - System preference detection
  - Manual toggle
  - Persistent preference

- **Code Splitting**
  - Route-based lazy loading
  - Vendor chunk separation
  - Dynamic imports

#### State Management Flow
```mermaid
graph LR
    A[User Action] --> B[Context Provider]
    B --> C[Service Layer]
    C --> D[API Call]
    D --> E[Backend]
    E --> D
    D --> C
    C --> B
    B --> F[Component Re-render]
```

---

### 2. Backend Application (scoreboat-api)

#### Architecture Pattern
- **Pattern:** MVC (Model-View-Controller)
- **Framework:** Express 5.1.0
- **Language:** JavaScript (ES Modules)
- **Runtime:** Node.js 18+

#### Directory Structure
```
scoreboat-api/src/
├── models/                    # Mongoose schemas (Data Layer)
│   ├── User.js               # User authentication & profile
│   ├── Subscription.js       # Subscription management
│   ├── Payment.js            # Payment transactions
│   ├── ExamResult.js         # Exam results & scores
│   ├── Bookmarks.js          # Saved content
│   ├── Course.js             # Course catalog
│   ├── Exam.js               # Exam definitions
│   ├── Subject.js            # Subject catalog
│   ├── Mode.js               # Exam modes
│   ├── Plan.js               # Subscription plans
│   ├── Session.js            # User sessions
│   └── PromoCampaign.js      # Promotional campaigns
├── services/                  # Business logic layer
│   ├── auth.service.js       # Authentication logic
│   ├── mobileAuth.service.js # Mobile authentication
│   ├── otp.service.js        # OTP generation & verification
│   ├── token.service.js      # JWT & refresh tokens
│   ├── user.service.js       # User management
│   ├── exam.service.js       # Exam logic
│   ├── payment.service.js    # Payment processing
│   └── generate.service.js   # AI content generation
├── controllers/               # Request handlers
│   ├── auth.controller.js
│   ├── mobileAuth.controller.js
│   ├── user.controller.js
│   ├── exam.controller.js
│   └── payment.controller.js
├── routes/                    # API route definitions
│   ├── auth.routes.js
│   ├── mobileAuth.routes.js
│   ├── user.routes.js
│   ├── exam.routes.js
│   └── payment.routes.js
├── middlewares/               # Cross-cutting concerns
│   ├── auth.middleware.js    # JWT verification
│   ├── validate.middleware.js # Input validation
│   ├── error.middleware.js   # Error handling
│   ├── rateLimiter.middleware.js # Rate limiting
│   ├── sanitize.middleware.js # Input sanitization
│   └── requestId.middleware.js # Request tracking
├── admin-controllers/         # Admin-specific controllers
├── admin-services/           # Admin business logic
├── admin-routes/             # Admin API routes
├── admin-validations/        # Admin input validation
├── config/                    # Configuration
│   ├── index.js              # Main config
│   ├── db.js                 # Database connection
│   └── redis.js              # Redis connection
├── cron/                      # Scheduled jobs
│   ├── subscription.cron.js  # Subscription maintenance
│   └── userBlockCleanup/     # Cleanup jobs
├── utils/                     # Utilities
│   ├── email.js              # Email service
│   ├── sms.js                # SMS service
│   ├── logger.js             # Winston logger
│   ├── hash.js               # Hashing utilities
│   └── validate/             # Validation helpers
└── public/                    # Public routes

Total Endpoints: 50+
Total Models: 15+
Lines of Code: ~35,000+
```

#### MVC Flow
```mermaid
sequenceDiagram
    participant C as Client
    participant R as Route
    participant M as Middleware
    participant Ctrl as Controller
    participant Svc as Service
    participant DB as Database
    participant Ext as External API

    C->>R: HTTP Request
    R->>M: Validate & Authenticate
    M->>Ctrl: Validated Request
    Ctrl->>Svc: Business Logic
    Svc->>DB: Query/Update
    DB-->>Svc: Data
    Svc->>Ext: External API Call
    Ext-->>Svc: Response
    Svc-->>Ctrl: Processed Data
    Ctrl-->>C: JSON Response
```

#### Request Lifecycle
```
1. HTTP Request
   ↓
2. Request ID Middleware (tracking)
   ↓
3. Helmet (security headers)
   ↓
4. CORS (cross-origin)
   ↓
5. Body Parser (JSON parsing)
   ↓
6. Cookie Parser
   ↓
7. Sanitizer (mongo-sanitize)
   ↓
8. CSRF Protection (state-changing requests)
   ↓
9. Rate Limiter (Redis-backed)
   ↓
10. Route Handler
    ↓
11. Authentication Middleware (JWT verification)
    ↓
12. Validation Middleware (express-validator)
    ↓
13. Controller (request handling)
    ↓
14. Service Layer (business logic)
    ↓
15. Model (database operations)
    ↓
16. Response
    ↓
17. Error Handler (if error occurs)
```

---

### 3. Database Layer

#### MongoDB (Primary Database)

**Version:** MongoDB 6.0
**Hosting:** MongoDB Atlas (Cloud)
**Connection:** Mongoose 9.0.0 ODM

**Collections:**
```
users                  # User accounts
subscriptions          # Subscription records
payments              # Payment transactions
examresults           # Exam results & answers
bookmarks             # Saved content
courses               # Course catalog
exams                 # Exam definitions
subjects              # Subject list
modes                 # Exam modes
plans                 # Subscription plans
sessions              # User sessions
promocampaigns        # Promotional campaigns
emailverificationtokens # Email verification
promologintokens      # Magic link tokens
```

**Database Size:** ~2-5 GB (production)
**Documents:** ~100,000+ (varies by usage)

**Indexes:**
```javascript
// Critical indexes for performance
users: {
  email: 1 (unique, sparse),
  mobile: 1 (unique, sparse),
  googleId: 1 (unique, sparse),
  temporaryBlockedUntil: 1,
  permanentBlockedAt: 1
}

examresults: {
  userId: 1,
  createdAt: -1,
  examId: 1,
  isSubmitted: 1
}

subscriptions: {
  userId: 1 (unique),
  isActive: 1,
  expiryDate: 1
}

payments: {
  userId: 1,
  status: 1,
  razorpayPaymentId: 1
}
```

#### Redis (Cache & Session Store)

**Version:** Redis 7
**Hosting:** Redis Cloud / Upstash
**Client:** IORedis 5.8.2

**Use Cases:**
```
1. Session Storage
   - Refresh token hashing
   - Session tracking
   - Expiry: 7 days

2. OTP Storage
   - Email OTP
   - Mobile OTP
   - Login OTP
   - Expiry: 10 minutes

3. Rate Limiting
   - API rate limits
   - Login attempt tracking
   - OTP resend limits
   - Window: 15 minutes

4. Token Blacklist
   - Revoked JWT tokens
   - Logout tracking
   - Expiry: Token TTL

5. AI Content Deduplication
   - Question hash cache
   - Duplicate detection
   - Expiry: 24 hours

6. Account Lockout
   - Failed login attempts
   - Temporary blocks
   - Expiry: 5 minutes
```

**Key Patterns:**
```
Session:        session:{sessionId}
OTP:           pwdotp:{userId}
Login OTP:     pwdlgotp:{userId}
Mobile OTP:    mobile:login:otp:{mobile}
Rate Limit:    rl:{ip}:{endpoint}
Token Block:   blacklist:{token}
Login Lock:    login:locked:{email}
```

---

## 🔌 External Integrations

### 1. Groq AI (LLaMA Model)

**Purpose:** AI-powered question and flashcard generation
**Model:** LLaMA 3.3 70B Versatile
**SDK:** @groq/sdk 0.37.0

**Integration Architecture:**
```mermaid
graph LR
    A[User Request] --> B[Generate Service]
    B --> C[Build Prompt]
    C --> D[Check Redis Cache]
    D --> E{Cache Hit?}
    E -->|Yes| F[Return Cached]
    E -->|No| G[Call Groq API]
    G --> H[Parse JSON Response]
    H --> I[Validate Output]
    I --> J[Store in Redis]
    J --> K[Return to User]
    I --> L{Valid?}
    L -->|No| M[Retry with Modified Prompt]
    M --> G
```

**API Endpoints Used:**
- `POST /chat/completions` - Question generation

**Features:**
- Difficulty-based generation (Easy, Medium, Hard)
- Subject and topic-specific content
- Format control (MCQ, True/False, etc.)
- Explanation generation
- Keyword extraction

**Prompt Structure:**
```javascript
{
  role: "system",
  content: "You are an educational content generator..."
}
{
  role: "user",
  content: "Generate 25 MCQ questions on {subject} - {topic}
            Difficulty: {difficulty}
            Format: JSON array with question, options, answer, explanation"
}
```

**Error Handling:**
- Retry logic (max 3 attempts)
- Exponential backoff
- Fallback to cached questions
- Rate limit handling

**Cost Optimization:**
- Redis caching (24h)
- Duplicate detection
- Batch processing
- Model selection based on complexity

---

### 2. Brevo (Sendinblue) - Email Service

**Purpose:** Transactional emails and notifications
**SDK:** sib-api-v3-sdk 8.5.0
**API Version:** v3

**Integration Points:**
```mermaid
graph TD
    A[Email Trigger] --> B[Email Service]
    B --> C{Email Type}
    C -->|Verification| D[Email Verification Template]
    C -->|OTP| E[OTP Template]
    C -->|Welcome| F[Welcome Template]
    C -->|Reset Password| G[Reset Password Template]
    C -->|Promo| H[Promotional Template]
    D --> I[Brevo API]
    E --> I
    F --> I
    G --> I
    H --> I
    I --> J[User Inbox]
```

**Email Types:**
1. **Email Verification**
   - Sent on registration
   - Contains verification link
   - Expiry: 2 hours

2. **OTP Emails**
   - Login OTP
   - Password reset OTP
   - Expiry: 10 minutes

3. **Welcome Email**
   - Sent after email verification
   - Account setup instructions

4. **Password Reset**
   - Reset password link
   - OTP-based reset

5. **Promotional Emails**
   - Magic link access
   - Campaign notifications

6. **Account Notifications**
   - Temporary unblock
   - Permanent unblock
   - Subscription updates

**Configuration:**
```javascript
{
  apiKey: process.env.BREVO_API_KEY,
  sender: {
    email: "admin@scoreboat.com",
    name: "Scoreboat"
  },
  timeout: 30000,
  retry: 3
}
```

**Rate Limits:**
- Free tier: 300 emails/day
- Paid tier: Based on subscription

---

### 3. Fast2SMS - SMS Service

**Purpose:** SMS OTP for mobile authentication
**Type:** HTTP API
**Region:** India

**Integration Architecture:**
```mermaid
graph LR
    A[Mobile Login] --> B[Request OTP]
    B --> C[Generate 6-digit OTP]
    C --> D[Hash & Store in Redis]
    D --> E[Call Fast2SMS API]
    E --> F[SMS Gateway]
    F --> G[User Mobile]
    H[User Enters OTP] --> I[Verify Hash]
    I --> J{Valid?}
    J -->|Yes| K[Login Success]
    J -->|No| L[Increment Attempts]
    L --> M{Max Attempts?}
    M -->|Yes| N[Block OTP]
    M -->|No| O[Retry]
```

**API Endpoints:**
- `GET /dev/bulkV2` - Send SMS

**Message Templates:**
1. **Login OTP:**
   ```
   {OTP} is your OTP for Scoreboat login.
   Valid for 10 minutes. Do not share this OTP. - Scoreboat
   ```

2. **Verification OTP:**
   ```
   {OTP} is your OTP to verify your mobile number on Scoreboat.
   Valid for 10 minutes. - Scoreboat
   ```

3. **Welcome SMS:**
   ```
   Welcome to Scoreboat, {name}! Start your exam preparation
   journey with AI-powered questions. - Scoreboat
   ```

**Configuration:**
```javascript
{
  apiKey: process.env.FAST2SMS_API_KEY,
  route: "otp",  // OTP route for better delivery
  countryCode: "+91",
  timeout: 10000,
  retry: 2
}
```

**Features:**
- OTP route for high priority
- DLT (Distributed Ledger Technology) support
- Delivery reports
- Cost: ~₹0.15 per SMS

**Error Handling:**
- Network timeout (10s)
- Retry mechanism
- Fallback error messages
- Balance check

---

### 4. Razorpay - Payment Gateway

**Purpose:** Subscription payments and transactions
**SDK:** razorpay 2.9.6
**Region:** India

**Integration Flow:**
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant R as Razorpay
    participant DB as Database

    U->>F: Select Plan
    F->>B: Create Order
    B->>R: Create Order API
    R-->>B: Order ID
    B-->>F: Order Details
    F->>U: Show Razorpay Checkout
    U->>R: Enter Payment Details
    R->>U: Payment Success/Failure
    U->>F: Redirect to Success URL
    F->>B: Verify Payment
    B->>R: Verify Signature
    R-->>B: Verification Result
    B->>DB: Update Subscription
    DB-->>B: Success
    B-->>F: Confirmation
    F->>U: Show Success Page

    Note over R,B: Webhook (async)
    R->>B: Payment Status Webhook
    B->>DB: Update Payment Status
```

**API Endpoints Used:**
1. `POST /orders` - Create order
2. `POST /payments/{id}/capture` - Capture payment
3. `POST /refunds` - Process refunds
4. Webhooks - Payment status updates

**Payment Flow:**
1. **Create Order**
   ```javascript
   {
     amount: planPrice * 100, // paise
     currency: "INR",
     receipt: `receipt_${userId}_${timestamp}`,
     payment_capture: 1
   }
   ```

2. **Verify Payment**
   ```javascript
   // Signature verification
   const signature = crypto
     .createHmac('sha256', razorpay_secret)
     .update(order_id + "|" + payment_id)
     .digest('hex');

   if (signature === razorpay_signature) {
     // Payment verified
   }
   ```

3. **Webhook Handling**
   - Payment captured
   - Payment failed
   - Refund processed
   - Subscription updated

**Security:**
- HMAC signature verification
- Webhook authentication
- PCI DSS compliant
- Secure checkout

**Features:**
- Multiple payment methods (UPI, Cards, NetBanking, Wallets)
- Automatic retry for failed payments
- Refund support
- Payment links
- Subscription plans

---

### 5. Google OAuth 2.0

**Purpose:** Social authentication
**SDK:** google-auth-library 10.5.0

**OAuth Flow:**
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant G as Google
    participant B as Backend
    participant DB as Database

    U->>F: Click "Login with Google"
    F->>G: Redirect to Google OAuth
    G->>U: Show Google Login
    U->>G: Authorize
    G->>F: Redirect with Auth Code
    F->>B: Send Auth Code
    B->>G: Exchange Code for Token
    G-->>B: ID Token + Access Token
    B->>G: Verify ID Token
    G-->>B: User Profile
    B->>DB: Find/Create User
    DB-->>B: User Record
    B->>B: Generate JWT
    B-->>F: Access Token + Refresh Token
    F->>F: Store Tokens
    F->>U: Redirect to Dashboard
```

**Configuration:**
```javascript
{
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  redirectUri: `${frontendUrl}/auth/google/callback`
}
```

**User Data Retrieved:**
- Email (verified)
- Name
- Profile picture
- Google ID

**Features:**
- One-click registration
- Email pre-verified
- Secure token exchange
- Automatic account linking

---

## 🔄 Data Flow

### 1. User Registration Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant DB as MongoDB
    participant E as Brevo/Email
    participant S as SMS Service

    U->>F: Enter Details (Email/Mobile)
    F->>F: Validate Form
    F->>B: POST /auth/register or /auth/mobile/register
    B->>B: Validate Input
    B->>DB: Check Existing User
    DB-->>B: Not Found
    B->>B: Hash Password (if email)
    B->>DB: Create User
    DB-->>B: User Created

    alt Email Registration
        B->>E: Send Verification Email
        E-->>U: Verification Email
        B-->>F: Success (Email sent)
        U->>E: Click Verification Link
        E->>B: Verify Token
        B->>DB: Mark Email Verified
        DB-->>B: Updated
        B-->>F: Email Verified
    else Mobile Registration
        B->>S: Send OTP
        S-->>U: SMS OTP
        B-->>F: Success (OTP sent)
        U->>F: Enter OTP
        F->>B: Verify OTP
        B->>B: Validate OTP Hash
        B->>DB: Mark Mobile Verified
        DB-->>B: Updated
        B-->>F: Mobile Verified
    end

    F->>U: Show Success Message
```

### 2. Login & Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant R as Redis
    participant DB as MongoDB
    participant S as Session Store

    U->>F: Enter Credentials
    F->>B: POST /auth/login or /auth/mobile/verify-otp
    B->>R: Check Login Lockout
    R-->>B: Not Locked
    B->>DB: Find User
    DB-->>B: User Found

    alt Email Login
        B->>B: Compare Password Hash
        B->>B: Password Valid
    else Mobile Login
        B->>R: Get Stored OTP Hash
        R-->>B: OTP Hash
        B->>B: Compare OTP Hash
        B->>B: OTP Valid
    end

    B->>B: Generate JWT (15min)
    B->>B: Generate Refresh Token (7 days)
    B->>R: Store Refresh Token Hash
    R-->>B: Stored
    B->>S: Create Session Record
    S-->>B: Session Created
    B->>DB: Update Last Login
    DB-->>B: Updated

    B-->>F: Access Token + Refresh Token
    F->>F: Store Access Token (localStorage)
    F->>F: Store Refresh Token (httpOnly cookie)
    F->>B: GET /user/me
    B->>DB: Get User Profile
    DB-->>B: User Data
    B-->>F: User Profile
    F->>U: Redirect to Dashboard
```

### 3. AI Content Generation Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant R as Redis
    participant DB as MongoDB
    participant G as Groq AI
    participant Q as Bull Queue

    U->>F: Request Questions
    F->>B: POST /generate/questions
    B->>DB: Get User Subscription
    DB-->>B: Subscription Details
    B->>B: Check Quota

    alt Quota Available
        B->>R: Check Cache (topic+difficulty)
        R-->>B: Cache Miss
        B->>B: Build AI Prompt
        B->>Q: Add to Queue
        Q->>G: API Call (LLaMA 3.3)
        G-->>Q: Generated Content
        Q->>Q: Parse JSON
        Q->>Q: Validate Questions
        Q->>R: Cache Questions (24h)
        R-->>Q: Cached
        Q->>DB: Store Questions
        DB-->>Q: Stored
        Q->>DB: Update Quota Usage
        DB-->>Q: Updated
        Q-->>B: Questions Ready
        B-->>F: Generated Questions
        F->>U: Display Questions
    else Quota Exceeded
        B-->>F: Error: Quota Exceeded
        F->>U: Show Upgrade Message
    end
```

### 4. Payment & Subscription Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant RZ as Razorpay
    participant DB as MongoDB

    U->>F: Select Plan
    F->>B: POST /payment/create-order
    B->>DB: Get Plan Details
    DB-->>B: Plan Info
    B->>RZ: Create Order
    RZ-->>B: Order ID
    B->>DB: Create Payment Record (PENDING)
    DB-->>B: Payment ID
    B-->>F: Order Details

    F->>U: Show Razorpay Checkout
    U->>RZ: Complete Payment
    RZ->>U: Payment Success
    U->>F: Success Callback

    F->>B: POST /payment/verify
    B->>RZ: Verify Signature
    RZ-->>B: Verified

    B->>DB: Update Payment (SUCCESS)
    DB-->>B: Updated
    B->>DB: Create/Update Subscription
    DB-->>B: Subscription Active
    B->>DB: Update User Plan Type
    DB-->>B: Updated

    B-->>F: Payment Successful
    F->>U: Show Success + Features

    Note over RZ,B: Webhook (Async)
    RZ->>B: Payment Webhook
    B->>B: Verify Webhook Signature
    B->>DB: Double-check Payment Status
    DB-->>B: Status Confirmed
```

### 5. Exam Taking Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant DB as MongoDB
    participant R as Redis

    U->>F: Start Exam
    F->>B: POST /exam/start
    B->>DB: Check Exam Eligibility
    DB-->>B: Eligible
    B->>DB: Get Questions
    DB-->>B: Questions
    B->>DB: Create ExamResult Record
    DB-->>B: Exam ID
    B->>R: Set Exam Timer
    R-->>B: Timer Set
    B-->>F: Exam Questions + Timer

    loop During Exam
        U->>F: Answer Questions
        F->>F: Auto-save (localStorage)
        F->>B: PUT /exam/update/:id (periodic)
        B->>DB: Update Progress
        DB-->>B: Updated
    end

    U->>F: Submit Exam
    F->>B: POST /exam/submit/:id
    B->>DB: Get Exam Record
    DB-->>B: Exam Data
    B->>B: Calculate Score
    B->>B: Mark Correct/Incorrect
    B->>B: Generate Analytics
    B->>DB: Update ExamResult
    DB-->>B: Updated
    B->>DB: Update User Stats
    DB-->>B: Updated
    B->>R: Clear Timer
    R-->>B: Cleared

    B-->>F: Results + Analytics
    F->>U: Display Score + Breakdown
```

---

## 💻 Technology Stack

### Frontend Stack

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Core** | React | 19.2.0 | UI framework |
| | TypeScript | 5.9.3 | Type safety |
| | Vite | 7.2.4 | Build tool |
| **Routing** | React Router | 7.10.0 | Client-side routing |
| **Styling** | Tailwind CSS | 4.1.17 | Utility-first CSS |
| | Framer Motion | 12.26.1 | Animations |
| **Forms** | React Hook Form | 7.67.0 | Form handling |
| | Yup | 1.7.1 | Validation |
| **HTTP** | Axios | 1.13.2 | API calls |
| **State** | React Context | Built-in | Global state |
| **UI Components** | Radix UI | Latest | Primitives |
| | Lucide React | Latest | Icons |
| **PWA** | vite-plugin-pwa | 1.2.0 | Service Worker |
| | Workbox | 7.4.0 | Caching strategies |
| **Notifications** | React Hot Toast | 2.6.0 | Toast messages |
| **Charts** | react-pie-chart-easy | 1.2.7 | Data visualization |
| **Calendar** | react-calendar | 6.0.0 | Date selection |
| **Utilities** | date-fns | 4.1.0 | Date formatting |

**Bundle Size:**
- Vendor chunk: ~300KB (gzipped)
- App chunk: ~150KB (gzipped)
- Total initial load: ~450KB (gzipped)

---

### Backend Stack

| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Runtime** | Node.js | 18+ | JavaScript runtime |
| **Framework** | Express | 5.1.0 | Web framework |
| **Database** | MongoDB | 6.0 | Primary database |
| | Mongoose | 9.0.0 | ODM |
| **Cache** | Redis | 7 | Caching & sessions |
| | IORedis | 5.8.2 | Redis client |
| **Authentication** | jsonwebtoken | 9.0.2 | JWT tokens |
| | bcrypt | 6.0.0 | Password hashing |
| | google-auth-library | 10.5.0 | Google OAuth |
| **Security** | helmet | 8.1.0 | HTTP headers |
| | csurf | 1.11.0 | CSRF protection |
| | mongo-sanitize | 1.1.0 | Input sanitization |
| | express-rate-limit | 8.2.1 | Rate limiting |
| **Validation** | Joi | 18.0.2 | Schema validation |
| | express-validator | 7.3.1 | Request validation |
| **Email** | sib-api-v3-sdk | 8.5.0 | Brevo integration |
| **Payment** | razorpay | 2.9.6 | Payment gateway |
| **AI** | @groq/sdk | 0.37.0 | Groq AI |
| **Queue** | Bull | 4.16.5 | Background jobs |
| **Logging** | Winston | 3.18.3 | Logging |
| **Other** | compression | Latest | Response compression |
| | cookie-parser | Latest | Cookie parsing |
| | cors | Latest | CORS handling |
| | node-cron | Latest | Scheduled tasks |

---

## 🔒 Security Architecture

### 1. Authentication & Authorization

```mermaid
graph TB
    subgraph "Authentication Layer"
        A[Request] --> B{Has Token?}
        B -->|No| C[401 Unauthorized]
        B -->|Yes| D[Verify JWT]
        D -->|Invalid| C
        D -->|Expired| E[Refresh Token]
        D -->|Valid| F[Extract User ID]
        E -->|Success| F
        E -->|Fail| C
        F --> G[Load User from DB]
        G -->|Not Found| C
        G -->|Found| H{User Blocked?}
        H -->|Yes| I[403 Forbidden]
        H -->|No| J{Email Verified?}
        J -->|No| K[403 Not Verified]
        J -->|Yes| L[Attach to Request]
    end

    subgraph "Authorization Layer"
        L --> M{Check Permissions}
        M -->|Admin Required| N{Is Admin?}
        M -->|User Level| P[Allow]
        N -->|No| Q[403 Forbidden]
        N -->|Yes| P
        P --> R[Execute Controller]
    end
```

### 2. Security Layers

#### Layer 1: Network Security
```
- HTTPS/TLS 1.3 (production)
- CORS policy (whitelist origins)
- Helmet headers (CSP, HSTS, etc.)
- Cloudflare/CDN protection
- DDoS mitigation
```

#### Layer 2: Request Security
```
- Request ID tracking
- Rate limiting (per IP, per endpoint)
- Request size limits (100KB)
- Content-Type validation
- User-Agent validation
```

#### Layer 3: Input Security
```
- Input sanitization (mongo-sanitize)
- XSS prevention (escape output)
- SQL/NoSQL injection prevention
- Path traversal prevention
- File upload validation (if any)
```

#### Layer 4: Authentication
```
- JWT tokens (HS256)
- Refresh token rotation
- Token blacklisting (Redis)
- Session management
- Multi-factor: Email/Mobile OTP
- OAuth 2.0 (Google)
```

#### Layer 5: Authorization
```
- Role-based access control (Student/Admin)
- Resource ownership verification
- Subscription-based features
- Quota enforcement
- Feature flags
```

#### Layer 6: Data Security
```
- Password hashing (bcrypt, 12 rounds)
- OTP hashing (SHA-256)
- Sensitive data exclusion (select: false)
- Token encryption
- CSRF tokens
```

#### Layer 7: Monitoring
```
- Winston logging
- Error tracking
- Request logging
- Audit trails
- Security alerts
```

### 3. Security Checklist

**Authentication:**
- ✅ JWT with short expiry (15 min)
- ✅ Refresh tokens (7 days, httpOnly cookies)
- ✅ Token rotation on refresh
- ✅ Token blacklist on logout
- ✅ Password strength requirements
- ✅ Account lockout (5 failed attempts)
- ✅ Session management
- ✅ Multi-device support

**Authorization:**
- ✅ Role-based access control
- ✅ Resource ownership checks
- ✅ Subscription verification
- ✅ Quota enforcement
- ✅ Admin-only routes

**Data Protection:**
- ✅ Password hashing (bcrypt)
- ✅ OTP hashing (SHA-256)
- ✅ Sensitive field exclusion
- ✅ Input sanitization
- ✅ Output escaping
- ✅ HTTPS only (production)

**Attack Prevention:**
- ✅ CSRF protection
- ✅ XSS prevention
- ✅ SQL/NoSQL injection prevention
- ✅ Rate limiting
- ✅ DDoS protection
- ✅ Brute force protection

---

## 🚀 Deployment Architecture

### Production Environment

```mermaid
graph TB
    subgraph "Client Tier"
        U[Users]
    end

    subgraph "CDN Layer - Cloudflare"
        CDN[CDN Cache]
        WAF[Web Application Firewall]
    end

    subgraph "Frontend Hosting - Vercel/Netlify"
        FE1[React App Instance 1]
        FE2[React App Instance 2]
        FEN[React App Instance N]
    end

    subgraph "Backend Hosting - Render/Railway"
        LB[Load Balancer]
        BE1[Express API Instance 1]
        BE2[Express API Instance 2]
        BEN[Express API Instance N]
    end

    subgraph "Database Tier - MongoDB Atlas"
        MONGO_PRIMARY[(MongoDB Primary)]
        MONGO_SECONDARY1[(MongoDB Secondary 1)]
        MONGO_SECONDARY2[(MongoDB Secondary 2)]
    end

    subgraph "Cache Tier - Redis Cloud"
        REDIS_MASTER[(Redis Master)]
        REDIS_REPLICA[(Redis Replica)]
    end

    subgraph "External Services"
        GROQ[Groq AI]
        BREVO[Brevo Email]
        SMS[Fast2SMS]
        RAZORPAY[Razorpay]
    end

    U --> CDN
    CDN --> WAF
    WAF --> FE1
    WAF --> FE2
    WAF --> FEN

    FE1 --> LB
    FE2 --> LB
    FEN --> LB

    LB --> BE1
    LB --> BE2
    LB --> BEN

    BE1 --> MONGO_PRIMARY
    BE2 --> MONGO_PRIMARY
    BEN --> MONGO_PRIMARY

    MONGO_PRIMARY --> MONGO_SECONDARY1
    MONGO_PRIMARY --> MONGO_SECONDARY2

    BE1 --> REDIS_MASTER
    BE2 --> REDIS_MASTER
    BEN --> REDIS_MASTER

    REDIS_MASTER --> REDIS_REPLICA

    BE1 --> GROQ
    BE1 --> BREVO
    BE1 --> SMS
    BE1 --> RAZORPAY
```

### Deployment Configuration

#### Frontend (Vercel/Netlify)
```yaml
Build:
  Command: npm run build
  Output: dist/
  Node Version: 18.x

Environment:
  VITE_API_BASE_URL_LIVE: https://api.scoreboat.com
  VITE_API_PREFIX: /api/v1
  VITE_GOOGLE_CLIENT_ID: ***

Features:
  - Automatic HTTPS
  - Global CDN
  - Edge caching
  - Instant rollbacks
  - Preview deployments
  - Custom domains
```

#### Backend (Render/Railway)
```yaml
Build:
  Command: npm install
  Start: npm start
  Node Version: 18.x

Environment:
  PORT: 4000
  NODE_ENV: production
  MONGODB_URI: mongodb+srv://...
  REDIS_URL: rediss://...
  JWT_SECRET: ***
  GROQ_API_KEY: ***
  RAZORPAY_KEY_ID: ***
  FAST2SMS_API_KEY: ***

Resources:
  CPU: 2 vCPU
  RAM: 2 GB
  Storage: 10 GB

Scaling:
  Type: Horizontal
  Min Instances: 2
  Max Instances: 10
  Auto-scale: CPU > 70%
```

#### Database (MongoDB Atlas)
```yaml
Cluster:
  Tier: M10 (Dedicated)
  Region: Asia-Pacific (Mumbai)
  Replicas: 3
  Backup: Continuous

Storage:
  Size: 10 GB
  IOPS: Provisioned

Security:
  Network: IP Whitelist
  Auth: SCRAM-SHA-256
  Encryption: At Rest + In Transit
```

#### Cache (Redis Cloud)
```yaml
Plan: 1GB RAM
Region: Asia-Pacific
Replicas: 1
Persistence: AOF
Eviction: allkeys-lru
```

---

## 📊 Database Schema

### Core Entities Diagram

```mermaid
erDiagram
    USER ||--o{ SUBSCRIPTION : has
    USER ||--o{ PAYMENT : makes
    USER ||--o{ EXAM_RESULT : takes
    USER ||--o{ BOOKMARK : creates
    USER ||--o{ SESSION : has

    SUBSCRIPTION }|--|| PLAN : uses
    PAYMENT }|--|| PLAN : for

    EXAM_RESULT }|--|| EXAM : of
    EXAM_RESULT }|--|| SUBJECT : in

    COURSE ||--o{ EXAM : contains
    EXAM ||--o{ SUBJECT : has

    USER {
        ObjectId _id PK
        String email UK
        String mobile UK
        String googleId UK
        String passwordHash
        String username
        String provider
        Array roles
        Boolean isVerified
        Boolean isMobileVerified
        String planType
        Date lastLogin
    }

    SUBSCRIPTION {
        ObjectId _id PK
        ObjectId userId FK
        String planType
        Number flashCardsPerWeek
        Number examsPerMonth
        Number mockTestsPerMonth
        Date startDate
        Date expiryDate
        Boolean isActive
    }

    PAYMENT {
        ObjectId _id PK
        ObjectId userId FK
        String razorpayOrderId
        String razorpayPaymentId
        Number amount
        String planType
        String status
        Date createdAt
    }

    EXAM_RESULT {
        ObjectId _id PK
        ObjectId userId FK
        String examId
        String subjectId
        Array questions
        Number totalQuestions
        Number correctAnswers
        Number scorePercentage
        Date startTime
        Date endTime
        Boolean isSubmitted
    }

    PLAN {
        ObjectId _id PK
        String code UK
        String name
        Number price
        Number flashCardsPerWeek
        Number examsPerMonth
        Array questionFormats
        Boolean isActive
    }
```

### Data Models Details

**Key Statistics:**
- Total Collections: 15
- Total Indexes: 25+
- Average Document Size: 2-5 KB
- Total Documents: ~100,000+ (production)

---

## 🌐 API Architecture

### API Design Principles

1. **RESTful Design**
   - Resource-based URLs
   - HTTP methods (GET, POST, PUT, DELETE)
   - Stateless communication
   - JSON responses

2. **Versioning**
   - URL-based: `/api/v1/`
   - Future-proof design
   - Backward compatibility

3. **Response Format**
   ```json
   {
     "success": true,
     "data": { },
     "message": "Operation successful",
     "pagination": {
       "total": 100,
       "page": 1,
       "pages": 10
     }
   }
   ```

4. **Error Format**
   ```json
   {
     "success": false,
     "message": "Error description",
     "code": "ERROR_CODE",
     "errors": []
   }
   ```

### API Endpoints Summary

**Total Endpoints:** 50+

**Categories:**
- Authentication: 15 endpoints
- User Management: 10 endpoints
- Exam Management: 12 endpoints
- AI Generation: 3 endpoints
- Payment: 8 endpoints
- Admin: 20+ endpoints
- Public: 5 endpoints

### Rate Limiting Strategy

```yaml
Global:
  Window: 15 minutes
  Max Requests: 1000

Authentication:
  Window: 15 minutes
  Max Requests: 5 (login)
  Max Requests: 10 (OTP)

AI Generation:
  Window: 1 hour
  Max Requests: 10 (per user)

Payment:
  Window: 1 hour
  Max Requests: 20

Admin:
  Window: 15 minutes
  Max Requests: 200
```

---

## ⚡ Caching Strategy

### Cache Layers

```mermaid
graph TB
    A[Request] --> B{Check Browser Cache}
    B -->|Hit| C[Return from Browser]
    B -->|Miss| D{Check CDN Cache}
    D -->|Hit| E[Return from CDN]
    D -->|Miss| F{Check Redis Cache}
    F -->|Hit| G[Return from Redis]
    F -->|Miss| H{Check MongoDB}
    H --> I[Return from DB]
    I --> J[Cache in Redis]
    J --> K[Cache in CDN]
    K --> L[Cache in Browser]
    L --> M[Return to User]
```

### Caching Policies

#### 1. Browser Cache (PWA Service Worker)
```javascript
// Static assets
{
  strategy: 'CacheFirst',
  resources: ['*.js', '*.css', '*.png', '*.jpg', '*.woff2'],
  maxAge: '30 days'
}

// API responses
{
  strategy: 'NetworkFirst',
  resources: ['/api/*'],
  maxAge: '5 minutes',
  fallback: 'cache'
}

// HTML pages
{
  strategy: 'StaleWhileRevalidate',
  resources: ['*.html'],
  maxAge: '1 day'
}
```

#### 2. CDN Cache (Cloudflare/Vercel)
```
Static Assets:
  - JS bundles: 30 days
  - CSS files: 30 days
  - Images: 30 days
  - Fonts: 365 days

API Responses:
  - Public data: 5 minutes
  - User data: No cache
  - Dynamic content: No cache
```

#### 3. Redis Cache
```javascript
// Session data
{
  key: 'session:{sessionId}',
  ttl: 604800 // 7 days
}

// OTP
{
  key: 'otp:{userId}:{type}',
  ttl: 600 // 10 minutes
}

// AI generated content
{
  key: 'ai:questions:{hash}',
  ttl: 86400 // 24 hours
}

// Rate limiting
{
  key: 'rl:{ip}:{endpoint}',
  ttl: 900 // 15 minutes
}

// User data (hot data)
{
  key: 'user:{userId}',
  ttl: 3600 // 1 hour
}
```

#### 4. Database Query Cache (MongoDB)
```
- Read concern: 'majority'
- Write concern: 'majority'
- Query cache: Automatic (WiredTiger)
```

### Cache Invalidation

```javascript
// Explicit invalidation
events.on('user:update', (userId) => {
  redis.del(`user:${userId}`);
});

events.on('subscription:update', (userId) => {
  redis.del(`subscription:${userId}`);
});

events.on('payment:success', (userId) => {
  redis.del(`user:${userId}`);
  redis.del(`subscription:${userId}`);
});

// Time-based invalidation
- TTL expiration (automatic)
- Scheduled cleanup (cron jobs)
```

---

## 📈 Performance Metrics

### Target Metrics

```yaml
Frontend:
  First Contentful Paint: < 1.5s
  Largest Contentful Paint: < 2.5s
  Time to Interactive: < 3.5s
  Total Bundle Size: < 500KB (gzipped)
  Lighthouse Score: > 90

Backend:
  API Response Time (p95): < 200ms
  API Response Time (p99): < 500ms
  Database Query Time: < 50ms
  Cache Hit Rate: > 80%
  Uptime: > 99.9%

Database:
  Query Response: < 50ms
  Index Usage: > 95%
  Connection Pool: 10-100

Cache:
  Hit Rate: > 80%
  Response Time: < 5ms
  Memory Usage: < 80%
```

---

## 🔄 Background Jobs & Cron

### Scheduled Jobs

```javascript
// Subscription expiry check (Daily at 00:00)
cron.schedule('0 0 * * *', async () => {
  // Find expired subscriptions
  // Deactivate and notify users
});

// Monthly quota reset (1st of month at 00:00)
cron.schedule('0 0 1 * *', async () => {
  // Reset monthly quotas
  // Send usage reports
});

// Weekly flashcard quota reset (Sunday at 00:00)
cron.schedule('0 0 * * 0', async () => {
  // Reset weekly flashcard quota
});

// Cleanup expired sessions (Every hour)
cron.schedule('0 * * * *', async () => {
  // Delete expired sessions
  // Clear expired OTPs
});

// User block cleanup (Every 30 minutes)
cron.schedule('*/30 * * * *', async () => {
  // Clear expired temporary blocks
});
```

### Background Queues (Bull)

```javascript
// Email queue
emailQueue.process(async (job) => {
  await sendEmail(job.data);
});

// SMS queue
smsQueue.process(async (job) => {
  await sendSMS(job.data);
});

// AI generation queue
aiQueue.process(async (job) => {
  await generateQuestions(job.data);
});

// Payment reconciliation queue
paymentQueue.process(async (job) => {
  await reconcilePayment(job.data);
});
```

---

## 🎯 Key Architectural Decisions

### 1. Why MVC for Backend?
- ✅ Clear separation of concerns
- ✅ Maintainable codebase
- ✅ Easy to test
- ✅ Team familiarity
- ✅ Scalable structure

### 2. Why Context API instead of Redux?
- ✅ Built into React
- ✅ Simpler for this app size
- ✅ Less boilerplate
- ✅ Good performance with proper optimization
- ✅ No additional dependencies

### 3. Why MongoDB?
- ✅ Flexible schema
- ✅ Good for nested data (exam questions)
- ✅ Horizontal scalability
- ✅ Rich query capabilities
- ✅ Good ecosystem (Mongoose)

### 4. Why Redis?
- ✅ In-memory speed
- ✅ Perfect for caching
- ✅ Session storage
- ✅ Rate limiting
- ✅ OTP storage with TTL

### 5. Why Vite over Create React App?
- ✅ Faster dev server (esbuild)
- ✅ Faster builds
- ✅ Better tree-shaking
- ✅ Modern tooling
- ✅ Better DX

---

## 📝 Summary

**ScoreBoat Architecture Highlights:**

✅ **Scalable:** Horizontal scaling ready
✅ **Secure:** Multi-layer security
✅ **Fast:** Caching at every layer
✅ **Reliable:** Database replication, backups
✅ **Modern:** Latest tech stack
✅ **Maintainable:** Clear patterns and structure
✅ **Observable:** Logging and monitoring
✅ **Cost-Effective:** Optimized resource usage

**Total System Components:** 50+
**External Integrations:** 5 major services
**API Endpoints:** 50+
**Database Collections:** 15
**Lines of Code:** ~80,000+
**Deployment Targets:** Cloud (Production-ready)

---

**Document Version:** 1.0
**Last Updated:** February 14, 2026
**Maintained By:** SmartPrepAI Team

For questions or updates, contact the development team.

# ScoreBoat - Architecture Diagrams

> Visual representations of system architecture

---

## 1. System Overview Diagram

```mermaid
graph TB
    subgraph "Users"
        WEB[Web Users]
        MOBILE[Mobile Users]
        ADMIN[Administrators]
    end

    subgraph "Frontend Layer"
        REACT[React PWA<br/>Vite + TypeScript<br/>Tailwind CSS]
    end

    subgraph "API Gateway"
        EXPRESS[Express API Server<br/>Node.js 18+<br/>REST API]
    end

    subgraph "Business Logic"
        AUTH[Authentication<br/>Service]
        EXAM[Exam<br/>Service]
        PAY[Payment<br/>Service]
        AI_SVC[AI Generation<br/>Service]
    end

    subgraph "Data Storage"
        MONGO[(MongoDB Atlas<br/>Primary Database)]
        REDIS[(Redis Cloud<br/>Cache & Sessions)]
    end

    subgraph "External APIs"
        GROQ[Groq AI<br/>LLaMA 3.3]
        BREVO[Brevo<br/>Email Service]
        SMS[Fast2SMS<br/>SMS OTP]
        RPAY[Razorpay<br/>Payments]
        GOOGLE[Google OAuth]
    end

    WEB --> REACT
    MOBILE --> REACT
    ADMIN --> REACT

    REACT --> EXPRESS

    EXPRESS --> AUTH
    EXPRESS --> EXAM
    EXPRESS --> PAY
    EXPRESS --> AI_SVC

    AUTH --> MONGO
    AUTH --> REDIS
    AUTH --> GOOGLE
    AUTH --> BREVO
    AUTH --> SMS

    EXAM --> MONGO
    EXAM --> REDIS

    PAY --> MONGO
    PAY --> RPAY

    AI_SVC --> MONGO
    AI_SVC --> REDIS
    AI_SVC --> GROQ
```

---

## 2. Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend
    participant API
    participant Redis
    participant MongoDB
    participant Email/SMS

    User->>Frontend: Enter credentials
    Frontend->>API: POST /auth/login
    API->>MongoDB: Find user
    MongoDB-->>API: User data
    API->>API: Verify password/OTP
    API->>Redis: Store session
    API->>MongoDB: Update last login
    API-->>Frontend: JWT + Refresh Token
    Frontend->>Frontend: Store tokens
    Frontend->>API: GET /user/me
    API->>MongoDB: Get user profile
    MongoDB-->>API: User data
    API-->>Frontend: User profile
    Frontend->>User: Show dashboard
```

---

## 3. Mobile Login Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend
    participant API
    participant Redis
    participant MongoDB
    participant Fast2SMS

    User->>Frontend: Enter mobile number
    Frontend->>API: POST /auth/mobile/request-otp
    API->>MongoDB: Find user by mobile
    MongoDB-->>API: User found
    API->>API: Generate 6-digit OTP
    API->>Redis: Store OTP hash (10min TTL)
    API->>Fast2SMS: Send SMS
    Fast2SMS-->>User: SMS with OTP
    API-->>Frontend: OTP sent confirmation

    User->>Frontend: Enter OTP
    Frontend->>API: POST /auth/mobile/verify-otp
    API->>Redis: Get stored OTP hash
    Redis-->>API: OTP hash
    API->>API: Verify OTP
    API->>Redis: Delete OTP
    API->>MongoDB: Mark mobile verified
    API->>API: Generate JWT tokens
    API-->>Frontend: Access + Refresh tokens
    Frontend->>User: Login successful
```

---

## 4. Payment & Subscription Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend
    participant API
    participant MongoDB
    participant Razorpay

    User->>Frontend: Select plan
    Frontend->>API: POST /payment/create-order
    API->>MongoDB: Get plan details
    MongoDB-->>API: Plan info
    API->>Razorpay: Create order
    Razorpay-->>API: Order ID
    API->>MongoDB: Save payment (PENDING)
    API-->>Frontend: Order details

    Frontend->>User: Show Razorpay checkout
    User->>Razorpay: Complete payment
    Razorpay->>User: Payment success

    User->>Frontend: Return to app
    Frontend->>API: POST /payment/verify
    API->>Razorpay: Verify signature
    Razorpay-->>API: Verified
    API->>MongoDB: Update payment (SUCCESS)
    API->>MongoDB: Create/Update subscription
    API-->>Frontend: Success response
    Frontend->>User: Show subscription active

    Note over Razorpay,API: Webhook (async)
    Razorpay->>API: POST /payment/webhook
    API->>MongoDB: Confirm payment status
```

---

## 5. AI Question Generation Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend
    participant API
    participant Redis
    participant MongoDB
    participant Groq AI

    User->>Frontend: Request questions
    Frontend->>API: POST /generate/questions
    API->>MongoDB: Get subscription
    MongoDB-->>API: Subscription data
    API->>API: Check quota

    alt Quota available
        API->>Redis: Check cache
        Redis-->>API: Cache miss
        API->>API: Build AI prompt
        API->>Groq AI: Generate questions
        Groq AI-->>API: JSON response
        API->>API: Parse & validate
        API->>Redis: Cache questions (24h)
        API->>MongoDB: Save questions
        API->>MongoDB: Update quota
        API-->>Frontend: Generated questions
        Frontend->>User: Display questions
    else Quota exceeded
        API-->>Frontend: Quota exceeded error
        Frontend->>User: Show upgrade prompt
    end
```

---

## 6. Exam Taking Flow

```mermaid
stateDiagram-v2
    [*] --> SelectExam: User selects exam
    SelectExam --> CheckEligibility: Request exam

    CheckEligibility --> LoadQuestions: Eligible
    CheckEligibility --> ShowError: Not eligible
    ShowError --> [*]

    LoadQuestions --> StartTimer: Questions loaded
    StartTimer --> InProgress: Exam started

    InProgress --> AutoSave: Answer question
    AutoSave --> InProgress: Continue
    InProgress --> Submit: User submits

    Submit --> CalculateScore: Process answers
    CalculateScore --> SaveResults: Score calculated
    SaveResults --> UpdateStats: Results saved
    UpdateStats --> ShowResults: Stats updated
    ShowResults --> [*]
```

---

## 7. Data Layer Architecture

```mermaid
graph LR
    subgraph "Application Layer"
        APP[Express API]
    end

    subgraph "Cache Layer"
        REDIS[(Redis)]
        SESSION[Session Store]
        OTP[OTP Cache]
        RATELIMIT[Rate Limits]
        AI_CACHE[AI Cache]
    end

    subgraph "Database Layer"
        MONGO_PRIMARY[(MongoDB<br/>Primary)]
        MONGO_SEC1[(MongoDB<br/>Secondary 1)]
        MONGO_SEC2[(MongoDB<br/>Secondary 2)]
    end

    APP -->|Read/Write| REDIS
    REDIS --> SESSION
    REDIS --> OTP
    REDIS --> RATELIMIT
    REDIS --> AI_CACHE

    APP -->|Write| MONGO_PRIMARY
    APP -->|Read| MONGO_PRIMARY
    MONGO_PRIMARY -->|Replicate| MONGO_SEC1
    MONGO_PRIMARY -->|Replicate| MONGO_SEC2
    MONGO_SEC1 -->|Backup Read| APP
    MONGO_SEC2 -->|Backup Read| APP
```

---

## 8. Deployment Architecture

```mermaid
graph TB
    subgraph "User Devices"
        BROWSER[Web Browsers]
        MOBILE_DEV[Mobile Devices]
    end

    subgraph "CDN Layer"
        CLOUDFLARE[Cloudflare CDN]
    end

    subgraph "Frontend - Vercel"
        FE_SERVER1[React App 1]
        FE_SERVER2[React App 2]
        FE_SERVERN[React App N]
    end

    subgraph "Backend - Render"
        LB[Load Balancer]
        BE_SERVER1[API Instance 1]
        BE_SERVER2[API Instance 2]
        BE_SERVERN[API Instance N]
    end

    subgraph "Managed Services"
        MONGO[MongoDB Atlas<br/>Cluster M10]
        REDIS_CLOUD[Redis Cloud<br/>1GB Plan]
    end

    subgraph "External Services"
        GROQ_API[Groq AI API]
        BREVO_API[Brevo Email API]
        FAST2SMS_API[Fast2SMS API]
        RAZORPAY_API[Razorpay API]
    end

    BROWSER --> CLOUDFLARE
    MOBILE_DEV --> CLOUDFLARE

    CLOUDFLARE --> FE_SERVER1
    CLOUDFLARE --> FE_SERVER2
    CLOUDFLARE --> FE_SERVERN

    FE_SERVER1 --> LB
    FE_SERVER2 --> LB
    FE_SERVERN --> LB

    LB --> BE_SERVER1
    LB --> BE_SERVER2
    LB --> BE_SERVERN

    BE_SERVER1 --> MONGO
    BE_SERVER1 --> REDIS_CLOUD
    BE_SERVER1 --> GROQ_API
    BE_SERVER1 --> BREVO_API
    BE_SERVER1 --> FAST2SMS_API
    BE_SERVER1 --> RAZORPAY_API

    BE_SERVER2 --> MONGO
    BE_SERVER2 --> REDIS_CLOUD

    BE_SERVERN --> MONGO
    BE_SERVERN --> REDIS_CLOUD
```

---

## 9. Security Layers

```mermaid
graph TD
    A[Incoming Request] --> B[Layer 1: Network]
    B --> C[Layer 2: WAF/DDoS]
    C --> D[Layer 3: HTTPS/TLS]
    D --> E[Layer 4: CORS]
    E --> F[Layer 5: Rate Limiting]
    F --> G[Layer 6: CSRF Protection]
    G --> H[Layer 7: Input Sanitization]
    H --> I[Layer 8: Authentication]
    I --> J[Layer 9: Authorization]
    J --> K[Layer 10: Data Access]
    K --> L[Allowed Request]

    B -->|Block| M[Reject: Network]
    C -->|Block| N[Reject: Attack]
    D -->|Block| O[Reject: Insecure]
    E -->|Block| P[Reject: Origin]
    F -->|Block| Q[Reject: Rate Limit]
    G -->|Block| R[Reject: CSRF]
    H -->|Block| S[Reject: Injection]
    I -->|Block| T[Reject: Unauthorized]
    J -->|Block| U[Reject: Forbidden]
```

---

## 10. API Request Flow

```mermaid
graph LR
    A[Client] -->|HTTP Request| B[Express Server]
    B --> C[Request ID Middleware]
    C --> D[Helmet - Security Headers]
    D --> E[CORS Check]
    E --> F[Body Parser]
    F --> G[Cookie Parser]
    G --> H[Sanitizer]
    H --> I[CSRF Protection]
    I --> J[Rate Limiter]
    J --> K{Auth Required?}
    K -->|Yes| L[JWT Verification]
    K -->|No| M[Validation]
    L --> M
    M --> N[Controller]
    N --> O[Service Layer]
    O --> P[Database/External API]
    P --> Q[Response]
    Q -->|Success| R[JSON Response]
    Q -->|Error| S[Error Handler]
    S --> T[Error Response]
```

---

## 11. Caching Strategy

```mermaid
graph TD
    A[Request] --> B{Browser Cache?}
    B -->|Hit| C[Return Cached]
    B -->|Miss| D{CDN Cache?}
    D -->|Hit| E[Return from CDN]
    D -->|Miss| F{Redis Cache?}
    F -->|Hit| G[Return from Redis]
    F -->|Miss| H{MongoDB Query Cache?}
    H -->|Hit| I[Return from MongoDB Cache]
    H -->|Miss| J[Fetch from DB]
    J --> K[Store in MongoDB Cache]
    K --> L[Store in Redis]
    L --> M[Store in CDN]
    M --> N[Store in Browser]
    N --> O[Return to Client]

    style B fill:#e1f5ff
    style D fill:#e1f5ff
    style F fill:#e1f5ff
    style H fill:#e1f5ff
```

---

## 12. Database Schema Relationships

```mermaid
erDiagram
    USER ||--o{ SUBSCRIPTION : "has"
    USER ||--o{ PAYMENT : "makes"
    USER ||--o{ EXAM_RESULT : "takes"
    USER ||--o{ BOOKMARK : "saves"
    USER ||--o{ SESSION : "maintains"

    SUBSCRIPTION }|--|| PLAN : "belongs to"
    PAYMENT }|--|| PLAN : "for"
    PAYMENT }|--|| USER : "by"

    EXAM_RESULT }|--|| EXAM : "of"
    EXAM_RESULT }|--|| SUBJECT : "in"
    EXAM_RESULT }|--|| USER : "by"

    COURSE ||--o{ EXAM : "contains"
    EXAM ||--o{ SUBJECT : "has"

    BOOKMARK }|--|| USER : "by"

    USER {
        ObjectId id PK
        String email UK
        String mobile UK
        String googleId UK
        String passwordHash
        String username
        Array roles
        String planType
    }

    SUBSCRIPTION {
        ObjectId id PK
        ObjectId userId FK
        String planType
        Number monthlyQuota
        Number usedQuota
        Date expiryDate
        Boolean isActive
    }

    PAYMENT {
        ObjectId id PK
        ObjectId userId FK
        String razorpayId
        Number amount
        String status
        Date createdAt
    }

    EXAM_RESULT {
        ObjectId id PK
        ObjectId userId FK
        String examId
        Array questions
        Number score
        Date takenAt
        Boolean isSubmitted
    }
```

---

## 13. Component Architecture (Frontend)

```mermaid
graph TB
    subgraph "App Layer"
        APP[App.tsx]
    end

    subgraph "Context Providers"
        AUTH[AuthContext]
        THEME[ThemeContext]
        EXAM_CTX[ExamContext]
        AI_CTX[AIContext]
        BOOKMARK[BookmarkContext]
    end

    subgraph "Routes"
        PUBLIC[Public Routes]
        PROTECTED[Protected Routes]
        ADMIN[Admin Routes]
    end

    subgraph "Pages"
        LOGIN[Login Page]
        REGISTER[Register Page]
        DASHBOARD[Dashboard]
        EXAM_PAGE[Exam Page]
        PROFILE[Profile]
        ADMIN_PAGES[Admin Pages]
    end

    subgraph "Components"
        UI[UI Components]
        AUTH_COMP[Auth Components]
        EXAM_COMP[Exam Components]
        PROFILE_COMP[Profile Components]
    end

    subgraph "Services"
        AUTH_SVC[Auth Service]
        EXAM_SVC[Exam Service]
        PAYMENT_SVC[Payment Service]
        MOBILE_SVC[Mobile Service]
    end

    APP --> AUTH
    APP --> THEME
    APP --> EXAM_CTX
    APP --> AI_CTX
    APP --> BOOKMARK

    APP --> PUBLIC
    APP --> PROTECTED
    APP --> ADMIN

    PUBLIC --> LOGIN
    PUBLIC --> REGISTER

    PROTECTED --> DASHBOARD
    PROTECTED --> EXAM_PAGE
    PROTECTED --> PROFILE

    ADMIN --> ADMIN_PAGES

    LOGIN --> UI
    LOGIN --> AUTH_COMP
    REGISTER --> UI
    REGISTER --> AUTH_COMP
    DASHBOARD --> UI
    EXAM_PAGE --> EXAM_COMP
    PROFILE --> PROFILE_COMP

    AUTH_COMP --> AUTH_SVC
    EXAM_COMP --> EXAM_SVC
    PROFILE_COMP --> PAYMENT_SVC
    AUTH_COMP --> MOBILE_SVC
```

---

## 14. Background Jobs Architecture

```mermaid
graph LR
    subgraph "Triggers"
        CRON[Cron Schedule]
        EVENT[Application Events]
        USER_ACTION[User Actions]
    end

    subgraph "Job Queue - Bull"
        QUEUE[Redis Queue]
    end

    subgraph "Workers"
        EMAIL_WORKER[Email Worker]
        SMS_WORKER[SMS Worker]
        AI_WORKER[AI Worker]
        PAYMENT_WORKER[Payment Worker]
        CLEANUP_WORKER[Cleanup Worker]
    end

    subgraph "External Services"
        BREVO_SVC[Brevo API]
        SMS_SVC[Fast2SMS API]
        GROQ_SVC[Groq API]
        RAZORPAY_SVC[Razorpay API]
    end

    subgraph "Database"
        MONGO_DB[(MongoDB)]
    end

    CRON --> QUEUE
    EVENT --> QUEUE
    USER_ACTION --> QUEUE

    QUEUE --> EMAIL_WORKER
    QUEUE --> SMS_WORKER
    QUEUE --> AI_WORKER
    QUEUE --> PAYMENT_WORKER
    QUEUE --> CLEANUP_WORKER

    EMAIL_WORKER --> BREVO_SVC
    SMS_WORKER --> SMS_SVC
    AI_WORKER --> GROQ_SVC
    PAYMENT_WORKER --> RAZORPAY_SVC

    EMAIL_WORKER --> MONGO_DB
    SMS_WORKER --> MONGO_DB
    AI_WORKER --> MONGO_DB
    PAYMENT_WORKER --> MONGO_DB
    CLEANUP_WORKER --> MONGO_DB
```

---

## 15. Tech Stack Overview

```mermaid
mindmap
  root((ScoreBoat<br/>Tech Stack))
    Frontend
      React 19.2.0
      TypeScript 5.9.3
      Vite 7.2.4
      Tailwind CSS 4.1.17
      React Router 7.10.0
      Framer Motion
      React Hook Form
    Backend
      Node.js 18+
      Express 5.1.0
      Mongoose 9.0.0
      JWT Auth
      Bull Queue
      Winston Logger
    Database
      MongoDB 6.0
      Redis 7
      Mongoose ODM
      IORedis Client
    External APIs
      Groq AI
      Brevo Email
      Fast2SMS
      Razorpay
      Google OAuth
    Infrastructure
      Vercel Frontend
      Render Backend
      MongoDB Atlas
      Redis Cloud
      Cloudflare CDN
```

---

**These diagrams provide a visual representation of the ScoreBoat system architecture.**

For detailed information, see [ARCHITECTURE.md](ARCHITECTURE.md)

Last Updated: February 14, 2026

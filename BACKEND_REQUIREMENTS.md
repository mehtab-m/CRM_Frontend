# Backend Requirements for WhatsApp CRM SaaS

## Overview
This document outlines all backend requirements, APIs, database schema, and third-party integrations needed to make the WhatsApp CRM platform fully functional.

---

## 1. DATABASE SCHEMA

### 1.1 Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('admin', 'superadmin', 'agent') DEFAULT 'admin',
  business_id INTEGER REFERENCES businesses(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);
```

### 1.2 Businesses Table
```sql
CREATE TABLE businesses (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  owner_id INTEGER REFERENCES users(id),
  email VARCHAR(255),
  phone VARCHAR(20),
  whatsapp_number VARCHAR(20) UNIQUE,
  address TEXT,
  city VARCHAR(100),
  postal_code VARCHAR(20),
  subscription_plan ENUM('free', 'starter', 'professional', 'enterprise') DEFAULT 'free',
  subscription_status ENUM('active', 'trial', 'suspended', 'cancelled') DEFAULT 'trial',
  trial_ends_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 1.3 Customers Table
```sql
CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  business_id INTEGER REFERENCES businesses(id),
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  city VARCHAR(100),
  tag ENUM('VIP', 'Regular', 'New') DEFAULT 'New',
  total_orders INTEGER DEFAULT 0,
  total_spent DECIMAL(12, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(business_id, phone)
);
```

### 1.4 Products Table
```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  business_id INTEGER REFERENCES businesses(id),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(12, 2) NOT NULL,
  stock INTEGER DEFAULT 0,
  category VARCHAR(100),
  sku VARCHAR(100),
  status ENUM('active', 'out_of_stock', 'discontinued') DEFAULT 'active',
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 1.5 Orders Table
```sql
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  business_id INTEGER REFERENCES businesses(id),
  customer_id INTEGER REFERENCES customers(id),
  product_id INTEGER REFERENCES products(id),
  product_name VARCHAR(255),
  quantity INTEGER DEFAULT 1,
  unit_price DECIMAL(12, 2),
  total_amount DECIMAL(12, 2),
  status ENUM('new', 'confirmed', 'dispatched', 'delivered', 'cancelled') DEFAULT 'new',
  delivery_address TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 1.6 Chats Table
```sql
CREATE TABLE chats (
  id SERIAL PRIMARY KEY,
  business_id INTEGER REFERENCES businesses(id),
  customer_id INTEGER REFERENCES customers(id),
  whatsapp_chat_id VARCHAR(255) UNIQUE,
  status ENUM('active', 'resolved', 'pending') DEFAULT 'active',
  assigned_to INTEGER REFERENCES users(id),
  last_message_at TIMESTAMP,
  unread_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 1.7 Messages Table
```sql
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  chat_id INTEGER REFERENCES chats(id),
  whatsapp_message_id VARCHAR(255) UNIQUE,
  sender_type ENUM('customer', 'business', 'ai') NOT NULL,
  sender_id INTEGER,
  content TEXT NOT NULL,
  message_type ENUM('text', 'image', 'video', 'document', 'audio') DEFAULT 'text',
  media_url VARCHAR(500),
  is_read BOOLEAN DEFAULT FALSE,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 1.8 Automation Rules Table
```sql
CREATE TABLE automation_rules (
  id SERIAL PRIMARY KEY,
  business_id INTEGER REFERENCES businesses(id),
  name VARCHAR(255) NOT NULL,
  trigger_type ENUM('keyword', 'new_message', 'order_created', 'time_based') NOT NULL,
  trigger_value VARCHAR(255),
  action_type ENUM('send_message', 'create_order', 'add_tag', 'notify_admin') NOT NULL,
  action_value TEXT,
  template_message TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  execution_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 1.9 Campaigns Table
```sql
CREATE TABLE campaigns (
  id SERIAL PRIMARY KEY,
  business_id INTEGER REFERENCES businesses(id),
  name VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  target_audience ENUM('all', 'vip', 'regular', 'new', 'custom') DEFAULT 'all',
  status ENUM('draft', 'scheduled', 'sent', 'failed') DEFAULT 'draft',
  scheduled_at TIMESTAMP,
  sent_at TIMESTAMP,
  total_recipients INTEGER DEFAULT 0,
  total_sent INTEGER DEFAULT 0,
  total_delivered INTEGER DEFAULT 0,
  total_read INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 1.10 AI Settings Table
```sql
CREATE TABLE ai_settings (
  id SERIAL PRIMARY KEY,
  business_id INTEGER REFERENCES businesses(id) UNIQUE,
  is_enabled BOOLEAN DEFAULT TRUE,
  auto_response BOOLEAN DEFAULT TRUE,
  suggestions_enabled BOOLEAN DEFAULT TRUE,
  auto_create_orders BOOLEAN DEFAULT FALSE,
  response_tone ENUM('professional', 'friendly', 'casual', 'formal') DEFAULT 'friendly',
  behavior_instructions TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 2. API ENDPOINTS

### 2.1 Authentication APIs
```
POST   /api/auth/register          - Register new business
POST   /api/auth/login             - Login user
POST   /api/auth/logout            - Logout user
POST   /api/auth/refresh-token     - Refresh JWT token
POST   /api/auth/forgot-password   - Request password reset
POST   /api/auth/reset-password    - Reset password with token
GET    /api/auth/me                - Get current user info
```

### 2.2 Business APIs
```
GET    /api/businesses             - List all businesses (superadmin)
GET    /api/businesses/:id         - Get business details
PUT    /api/businesses/:id         - Update business info
DELETE /api/businesses/:id         - Delete business (superadmin)
GET    /api/businesses/:id/stats   - Get business statistics
```

### 2.3 Customer APIs
```
GET    /api/customers              - List customers (with filters)
POST   /api/customers              - Create new customer
GET    /api/customers/:id          - Get customer details
PUT    /api/customers/:id          - Update customer
DELETE /api/customers/:id          - Delete customer
GET    /api/customers/:id/orders   - Get customer orders
GET    /api/customers/:id/chats    - Get customer chat history
```

### 2.4 Product APIs
```
GET    /api/products               - List products (with filters)
POST   /api/products               - Create new product
GET    /api/products/:id           - Get product details
PUT    /api/products/:id           - Update product
DELETE /api/products/:id           - Delete product
PUT    /api/products/:id/stock     - Update stock
POST   /api/products/bulk-import   - Bulk import products
```

### 2.5 Order APIs
```
GET    /api/orders                 - List orders (with filters)
POST   /api/orders                 - Create new order
GET    /api/orders/:id             - Get order details
PUT    /api/orders/:id             - Update order
PUT    /api/orders/:id/status      - Update order status
DELETE /api/orders/:id             - Cancel order
POST   /api/orders/from-chat       - Create order from chat
```

### 2.6 Chat APIs
```
GET    /api/chats                  - List chats (with filters)
GET    /api/chats/:id              - Get chat details
GET    /api/chats/:id/messages     - Get chat messages
POST   /api/chats/:id/messages     - Send message in chat
PUT    /api/chats/:id/status       - Update chat status
PUT    /api/chats/:id/read         - Mark chat as read
```

### 2.7 Automation APIs
```
GET    /api/automation/rules       - List automation rules
POST   /api/automation/rules       - Create automation rule
GET    /api/automation/rules/:id   - Get rule details
PUT    /api/automation/rules/:id   - Update rule
DELETE /api/automation/rules/:id   - Delete rule
PUT    /api/automation/rules/:id/toggle - Enable/disable rule
GET    /api/automation/templates   - List message templates
POST   /api/automation/templates   - Create template
```

### 2.8 Campaign APIs
```
GET    /api/campaigns              - List campaigns
POST   /api/campaigns              - Create campaign
GET    /api/campaigns/:id          - Get campaign details
PUT    /api/campaigns/:id          - Update campaign
DELETE /api/campaigns/:id          - Delete campaign
POST   /api/campaigns/:id/send     - Send campaign
GET    /api/campaigns/:id/stats    - Get campaign statistics
```

### 2.9 Analytics APIs
```
GET    /api/analytics/dashboard    - Get dashboard KPIs
GET    /api/analytics/revenue      - Revenue analytics
GET    /api/analytics/orders       - Order analytics
GET    /api/analytics/customers    - Customer analytics
GET    /api/analytics/chats        - Chat analytics
GET    /api/analytics/products     - Product performance
GET    /api/analytics/export       - Export analytics data
```

### 2.10 AI APIs
```
GET    /api/ai/settings            - Get AI settings
PUT    /api/ai/settings            - Update AI settings
POST   /api/ai/suggest-reply       - Get AI suggested reply
POST   /api/ai/analyze-message     - Analyze customer message
POST   /api/ai/extract-order       - Extract order from conversation
```

### 2.11 WhatsApp APIs (Webhooks)
```
POST   /api/whatsapp/webhook       - Receive WhatsApp messages
POST   /api/whatsapp/send          - Send WhatsApp message
POST   /api/whatsapp/send-template - Send template message
GET    /api/whatsapp/status        - Check WhatsApp connection
POST   /api/whatsapp/sync          - Sync WhatsApp contacts
```

### 2.12 Super Admin APIs
```
GET    /api/admin/dashboard        - Platform statistics
GET    /api/admin/businesses       - List all businesses
GET    /api/admin/subscriptions    - Subscription management
GET    /api/admin/revenue          - Revenue analytics
GET    /api/admin/usage            - Platform usage stats
GET    /api/admin/logs             - System logs
GET    /api/admin/support          - Support tickets
POST   /api/admin/support/reply    - Reply to support ticket
```

---

## 3. THIRD-PARTY INTEGRATIONS

### 3.1 WhatsApp Business API
**Provider:** Meta (Facebook)  
**Required:**
- WhatsApp Business Account
- WhatsApp Business API Access
- Phone Number Verification

**Setup:**
1. Register for WhatsApp Business API at: https://business.whatsapp.com/
2. Get API credentials (Phone Number ID, Access Token)
3. Set up webhook URL for receiving messages
4. Configure business profile

**API Endpoints:**
```
POST https://graph.facebook.com/v17.0/{phone_number_id}/messages
GET  https://graph.facebook.com/v17.0/{phone_number_id}
```

**Webhook Events:**
- messages (incoming messages)
- message_status (delivery status)
- customer_profile (customer info updates)

**Environment Variables:**
```
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_ACCESS_TOKEN=your_access_token
WHATSAPP_BUSINESS_ACCOUNT_ID=your_account_id
WHATSAPP_WEBHOOK_VERIFY_TOKEN=your_verify_token
```

### 3.2 OpenAI API (for AI Features)
**Provider:** OpenAI  
**Required:**
- OpenAI API Key
- GPT-4 or GPT-3.5-turbo access

**Use Cases:**
- Auto-reply to customer messages
- Suggest responses to admins
- Extract order information from conversations
- Sentiment analysis
- Chat summarization

**Setup:**
1. Create account at: https://platform.openai.com/
2. Generate API key
3. Set usage limits

**Environment Variables:**
```
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=gpt-4
OPENAI_MAX_TOKENS=500
```

**Sample Integration:**
```javascript
const response = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [
    {
      role: "system",
      content: "You are a helpful customer service assistant for a WhatsApp business..."
    },
    {
      role: "user",
      content: customerMessage
    }
  ],
  max_tokens: 500,
  temperature: 0.7
});
```

### 3.3 Payment Gateway (Optional)
**Recommended:** Stripe or Razorpay  
**Use Case:** Process subscription payments

**Environment Variables:**
```
STRIPE_SECRET_KEY=your_secret_key
STRIPE_PUBLISHABLE_KEY=your_publishable_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
```

### 3.4 Email Service
**Recommended:** SendGrid or Amazon SES  
**Use Case:** Send notifications, password resets, receipts

**Environment Variables:**
```
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=your_sendgrid_api_key
FROM_EMAIL=noreply@yourapp.com
```

### 3.5 File Storage
**Recommended:** AWS S3 or Cloudinary  
**Use Case:** Store product images, message media

**Environment Variables:**
```
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=your_bucket_name
AWS_REGION=us-east-1
```

---

## 4. AUTHENTICATION & SECURITY

### 4.1 JWT Configuration
```javascript
JWT_SECRET=your_very_long_random_secret_key
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d
```

### 4.2 Password Hashing
Use bcrypt with salt rounds >= 10
```javascript
const bcrypt = require('bcrypt');
const saltRounds = 12;
const hashedPassword = await bcrypt.hash(password, saltRounds);
```

### 4.3 Rate Limiting
Implement rate limiting for APIs:
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
```

---

## 5. REAL-TIME FEATURES

### 5.1 WebSocket/Socket.IO
**Use Case:** Real-time chat updates, notifications

**Implementation:**
```javascript
const io = require('socket.io')(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    credentials: true
  }
});

io.on('connection', (socket) => {
  socket.on('join_business', (businessId) => {
    socket.join(`business_${businessId}`);
  });

  // Emit new message to business
  io.to(`business_${businessId}`).emit('new_message', messageData);
});
```

### 5.2 Events to Broadcast
- New message received
- Order status updated
- New order created
- Chat status changed
- Customer joined/left

---

## 6. DEPLOYMENT REQUIREMENTS

### 6.1 Recommended Stack
- **Backend:** Node.js + Express.js / Python + FastAPI
- **Database:** PostgreSQL 14+
- **Cache:** Redis 6+
- **Queue:** Bull / RabbitMQ (for async tasks)
- **Hosting:** AWS / DigitalOcean / Railway

### 6.2 Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/whatsapp_crm
REDIS_URL=redis://localhost:6379

# Server
PORT=3000
NODE_ENV=production
FRONTEND_URL=https://yourapp.com

# WhatsApp
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_WEBHOOK_VERIFY_TOKEN=

# OpenAI
OPENAI_API_KEY=

# Authentication
JWT_SECRET=
JWT_EXPIRES_IN=7d

# Email
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=
FROM_EMAIL=

# Storage
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
AWS_REGION=

# Stripe (Optional)
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
```

---

## 7. RECOMMENDED BACKEND TECHNOLOGIES

### Option 1: Node.js Stack
```
- Express.js (API framework)
- Sequelize or Prisma (ORM)
- Socket.IO (Real-time)
- Bull (Job queue)
- Jest (Testing)
```

### Option 2: Python Stack
```
- FastAPI (API framework)
- SQLAlchemy (ORM)
- Celery (Task queue)
- Socket.IO Python
- Pytest (Testing)
```

---

## 8. NEXT STEPS

1. **Set up Database**
   - Install PostgreSQL
   - Run migration scripts
   - Seed initial data

2. **Configure WhatsApp Business API**
   - Register business
   - Get API credentials
   - Set up webhook

3. **Set up OpenAI**
   - Create account
   - Generate API key
   - Test integration

4. **Implement Authentication**
   - JWT token generation
   - Password hashing
   - Session management

5. **Build Core APIs**
   - Start with authentication
   - Then products, customers, orders
   - Finally chats and automation

6. **Integrate WhatsApp**
   - Webhook handling
   - Message sending
   - Media handling

7. **Add AI Features**
   - Auto-reply logic
   - Suggestion engine
   - Order extraction

8. **Testing**
   - Unit tests
   - Integration tests
   - End-to-end tests

9. **Deployment**
   - Set up CI/CD
   - Deploy to production
   - Monitor and scale

---

## 9. SUPPORT & DOCUMENTATION

- **WhatsApp Business API:** https://developers.facebook.com/docs/whatsapp
- **OpenAI API:** https://platform.openai.com/docs
- **PostgreSQL:** https://www.postgresql.org/docs/
- **Express.js:** https://expressjs.com/
- **FastAPI:** https://fastapi.tiangolo.com/

---

**Questions?** Feel free to ask for clarification on any section!

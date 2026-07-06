# Quick Start: Backend Setup Guide

This is a step-by-step guide to get your backend running quickly and connect it to the frontend.

---

## 🚀 FASTEST PATH TO WORKING APP

### Step 1: Choose Your Stack (5 minutes)

**Recommended: Node.js Stack** (Easiest if you know JavaScript)

```bash
mkdir whatsapp-crm-backend
cd whatsapp-crm-backend
npm init -y
npm install express pg sequelize bcrypt jsonwebtoken cors dotenv
npm install -D nodemon
```

**Alternative: Python Stack** (If you prefer Python)

```bash
mkdir whatsapp-crm-backend
cd whatsapp-crm-backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install fastapi uvicorn sqlalchemy psycopg2-binary bcrypt python-jose[cryptography]
```

---

### Step 2: Set Up Database (10 minutes)

**Install PostgreSQL:**
```bash
# macOS
brew install postgresql@14
brew services start postgresql

# Ubuntu/Debian
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql

# Windows
# Download from: https://www.postgresql.org/download/windows/
```

**Create Database:**
```bash
psql postgres
CREATE DATABASE whatsapp_crm;
CREATE USER crm_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE whatsapp_crm TO crm_user;
\q
```

---

### Step 3: Create Basic Server (Node.js Example)

**server.js:**
```javascript
const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const sequelize = new Sequelize(
  process.env.DATABASE_URL || 'postgresql://crm_user:your_password@localhost:5432/whatsapp_crm'
);

// Test DB Connection
sequelize.authenticate()
  .then(() => console.log('✅ Database connected'))
  .catch(err => console.error('❌ Database connection error:', err));

// Basic Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
```

---

### Step 4: Create .env File

```bash
# .env
DATABASE_URL=postgresql://crm_user:your_password@localhost:5432/whatsapp_crm
JWT_SECRET=your_super_secret_key_change_this_in_production
PORT=3001
NODE_ENV=development

# WhatsApp (Get these from Meta Business)
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_WEBHOOK_VERIFY_TOKEN=

# OpenAI (Get from OpenAI)
OPENAI_API_KEY=
```

---

### Step 5: Create Database Tables (15 minutes)

**models/User.js:**
```javascript
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('admin', 'superadmin', 'agent'),
      defaultValue: 'admin',
    },
  });

  return User;
};
```

**models/Product.js:**
```javascript
module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define('Product', {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    price: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    category: DataTypes.STRING,
    status: {
      type: DataTypes.ENUM('active', 'out_of_stock'),
      defaultValue: 'active',
    },
  });

  return Product;
};
```

**models/index.js:**
```javascript
const { Sequelize } = require('sequelize');
const sequelize = new Sequelize(process.env.DATABASE_URL);

const db = {
  sequelize,
  Sequelize,
  User: require('./User')(sequelize, Sequelize.DataTypes),
  Product: require('./Product')(sequelize, Sequelize.DataTypes),
  // Add other models here
};

// Sync database
db.sequelize.sync({ alter: true })
  .then(() => console.log('✅ Database synced'))
  .catch(err => console.error('❌ Sync error:', err));

module.exports = db;
```

---

### Step 6: Implement Authentication (20 minutes)

**routes/auth.js:**
```javascript
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    // Check if user exists
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      email,
      password: hashedPassword,
      fullName,
    });

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
      token,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

**Add to server.js:**
```javascript
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);
```

---

### Step 7: Test Backend (5 minutes)

```bash
# Start server
npm run dev  # or: nodemon server.js

# Test in another terminal
curl http://localhost:3001/api/health
# Should return: {"status":"ok","message":"Server is running"}

# Test register
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123","fullName":"Test User"}'

# Should return user object and token
```

---

### Step 8: Connect Frontend to Backend

**Update frontend to call your API:**

Create `src/app/services/api.ts`:
```typescript
const API_BASE_URL = 'http://localhost:3001/api';

export async function login(email: string, password: string) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error('Login failed');
  }

  return response.json();
}

export async function register(data: any) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Registration failed');
  }

  return response.json();
}

export async function getProducts() {
  const token = localStorage.getItem('token');
  const response = await fetch(`${API_BASE_URL}/products`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  return response.json();
}

// Add more API functions as needed
```

**Update App.tsx to use real API:**
```typescript
import { login as apiLogin, register as apiRegister } from './services/api';

const handleLogin = async (email: string, password: string) => {
  try {
    const { user, token } = await apiLogin(email, password);
    localStorage.setItem('token', token);
    setUser(user);
    setView('dashboard');
  } catch (error) {
    console.error('Login error:', error);
    alert('Login failed');
  }
};
```

---

### Step 9: Add Product APIs (15 minutes)

**routes/products.js:**
```javascript
const express = require('express');
const { Product } = require('../models');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all products
router.get('/', authMiddleware, async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create product
router.post('/', authMiddleware, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update product
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    await product.update(req.body);
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete product
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    await product.destroy();
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

**middleware/auth.js:**
```javascript
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

---

### Step 10: WhatsApp Integration (After basics work)

**1. Get WhatsApp Business API Access:**
- Go to: https://business.whatsapp.com/
- Set up WhatsApp Business Account
- Get Phone Number ID and Access Token

**2. Create Webhook Endpoint:**
```javascript
// routes/whatsapp.js
router.post('/webhook', (req, res) => {
  const { entry } = req.body;

  entry.forEach(item => {
    const changes = item.changes;
    changes.forEach(change => {
      if (change.field === 'messages') {
        const message = change.value.messages[0];
        // Handle incoming message
        handleIncomingMessage(message);
      }
    });
  });

  res.sendStatus(200);
});

// Webhook verification
router.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});
```

**3. Send WhatsApp Message:**
```javascript
const axios = require('axios');

async function sendWhatsAppMessage(to, message) {
  await axios.post(
    `https://graph.facebook.com/v17.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: 'whatsapp',
      to: to,
      text: { body: message }
    },
    {
      headers: {
        'Authorization': `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    }
  );
}
```

---

### Step 11: OpenAI Integration (For AI features)

**Install:**
```bash
npm install openai
```

**Create AI Service:**
```javascript
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function getAIReply(customerMessage, context) {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: 'You are a helpful customer service assistant for a WhatsApp business. Be friendly and helpful.',
      },
      {
        role: 'user',
        content: customerMessage,
      },
    ],
  });

  return completion.choices[0].message.content;
}

module.exports = { getAIReply };
```

---

## ✅ CHECKLIST

- [ ] PostgreSQL installed and running
- [ ] Database created
- [ ] Backend server running
- [ ] Can register a user via API
- [ ] Can login and get token
- [ ] Frontend can call backend APIs
- [ ] Products CRUD working
- [ ] WhatsApp Business API credentials obtained
- [ ] WhatsApp webhook configured
- [ ] OpenAI API key obtained
- [ ] AI auto-reply working

---

## 🆘 COMMON ISSUES

### Database Connection Error
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql  # Linux
brew services list  # macOS

# Verify connection string in .env
DATABASE_URL=postgresql://username:password@localhost:5432/dbname
```

### CORS Error
```javascript
// Add to server.js
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:5173',  // Your frontend URL
  credentials: true
}));
```

### JWT Token Error
```javascript
// Make sure JWT_SECRET is set in .env
// Check token is being sent in Authorization header
headers: {
  'Authorization': `Bearer ${token}`
}
```

---

## 📚 NEXT STEPS

1. ✅ Get authentication working
2. ✅ Add products, customers, orders APIs
3. ✅ Integrate WhatsApp
4. ✅ Add OpenAI for auto-replies
5. ✅ Implement automation rules
6. ✅ Add analytics
7. ✅ Deploy to production

---

**Start with steps 1-8 today. You can have a working login and products system in under 2 hours!**

Good luck! 🚀

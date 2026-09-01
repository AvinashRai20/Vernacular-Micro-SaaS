# VernacShare - Vernacular Micro-SaaS Platform

VernacShare is a premium, full-stack multi-language content sharing micro-SaaS platform. It enables users to register, write, edit, search, and view micro-posts in their regional language (Hindi, Marathi, English, Tamil, and Telugu), categorized under specific interest areas (Education, News, Technology, Business, and Entertainment). 

It utilizes a modern **glassmorphic design system** with high-contrast accent colors and micro-animations, built on top of React, Express, MongoDB, and Tailwind CSS.

---

## 🚀 Key Features

1. **User Authentication & Profiles**:
   - Secure login and registration with hashed passwords (bcrypt).
   - Session retention and route protection using JSON Web Tokens (JWT).
   - Simulated password reset (Forgot Password) workflow displaying temporary verification codes.
   - Custom profile updates (name, change password, and profile picture upload support).
2. **Content Management**:
   - Create, edit, and delete posts with title, content, language, and category values.
   - Interactive UI cards supporting inline read-more content expansions.
3. **Filter & Search Engine**:
   - Search bar querying keywords in both title and content.
   - Left-sidebar filters to narrow down posts by category and regional language.
4. **Admin Dashboard**:
   - Complete moderation panel featuring:
     - User management: View list of users, delete accounts (and automatically purge their posts).
     - Content moderation: View all system posts and delete inappropriate content.
     - Category control: CRUD actions (add, rename, and delete post categories).

---

## 📂 Project Structure

```
├── package.json                   # Root workspace config (orchestrates concurrent start)
├── README.md                      # Setup instructions and documentation
├── backend/
│   ├── .env                       # Environment variables config
│   ├── package.json               # Backend dependencies
│   ├── server.js                  # Express setup, DB connection, category seeder
│   ├── middleware/
│   │   └── auth.js                # JWT validation & Admin role checks
│   ├── models/
│   │   ├── User.js                # User collection schema (bcrypt pre-save hook)
│   │   ├── Post.js                # Post collection schema
│   │   └── Category.js            # Category collection schema
│   ├── routes/
│   │   ├── auth.js                # Register, Login, Logout, Forgot Password APIs
│   │   ├── users.js               # Profiles, Avatar uploads, Admin user controls
│   │   ├── posts.js               # Posts CRUD with Search and Language/Category filters
│   │   └── categories.js          # Categories list and Admin category CRUD
│   └── uploads/                   # Local folder storing uploaded profile photos
└── frontend/
    ├── package.json               # React, Tailwind, and asset dependencies
    ├── vite.config.js             # Vite development server and API proxies
    ├── tailwind.config.js         # Tailwind v3 custom styling configurations
    ├── postcss.config.js          # PostCSS processor rules
    ├── index.html                 # App index page loaded with Outfit & Inter fonts
    └── src/
        ├── main.jsx               # React DOM rendering
        ├── App.jsx                # Router config and protected route boundaries
        ├── index.css              # Custom scrollbars, glassmorphism tokens, and shimmers
        ├── context/
        │   └── AuthContext.jsx    # Global user session context and axios headers
        ├── components/
        │   ├── Navbar.jsx         # Header navigation with responsive settings dropdown
        │   ├── Sidebar.jsx        # Navigation filters for Categories and Languages
        │   ├── Footer.jsx         # Copyright footer
        │   ├── SearchBar.jsx      # Keyword input search component
        │   └── PostCard.jsx       # Feed item showing content and owner controls
        └── pages/
            ├── Home.jsx           # Main public feed
            ├── Login.jsx          # Login credentials submission form
            ├── Register.jsx       # Signup credentials form (with Admin/User select toggle)
            ├── ForgotPassword.jsx # Code verification and password update form
            ├── Dashboard.jsx      # User stats and personal posts manager
            ├── CreatePost.jsx     # Form to write and publish regional posts
            ├── EditPost.jsx       # Form to modify existing posts
            └── AdminPanel.jsx     # Moderation panel for users, posts, and categories
```

---

## 🛠️ API Reference

### Auth Endpoint (`/api/auth`)
* `POST /register`: Registers user. Specify `"role": "admin"` in the JSON body to create an admin account.
* `POST /login`: Log in and receive JWT token.
* `POST /logout`: Clears session.
* `POST /forgot-password`: Generates mock verification code.
* `POST /reset-password`: Reset password using validation code.

### User Endpoint (`/api/users`)
* `GET /profile`: Fetch user details, total posts, and recent posts.
* `PUT /profile`: Update name, password, or upload profile pic (FormData).
* `GET /`: Retrieve list of all users *(Admin Only)*.
* `DELETE /:id`: Delete user and all their post entries *(Admin Only)*.

### Posts Endpoint (`/api/posts`)
* `GET /`: Fetch all posts (supports `search`, `language`, `category` query filters).
* `GET /:id`: Fetch single post details.
* `POST /`: Create new post *(Private)*.
* `PUT /:id`: Modify post *(Private - Author or Admin Only)*.
* `DELETE /:id`: Delete post *(Private - Author or Admin Only)*.

### Categories Endpoint (`/api/categories`)
* `GET /`: Fetch all categories.
* `POST /`: Add a category *(Admin Only)*.
* `PUT /:id`: Edit category *(Admin Only)*.
* `DELETE /:id`: Delete category *(Admin Only)*.

---

## ⚙️ Installation & Setup

### 1. Prerequisites
Ensure you have **Node.js** (v16+) and **NPM** installed. You also need **MongoDB** installed and running on your system.

### 2. Configure Environment variables
Create/modify the `.env` file in the `backend/` folder:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/vernacular-microsaas
JWT_SECRET=vernacular_secret_key_super_secret_999
```

### 3. Installation
Install all dependencies for root, frontend, and backend folders by running the following command in the project root directory:
```bash
npm run install-all
```

---

## ⚡ Running the Project

To start both the backend server and frontend client concurrently, run:
```bash
npm run dev
```

- **Frontend client**: Running at [http://localhost:3000](http://localhost:3000)
- **Backend server**: Running at [http://localhost:5000](http://localhost:5000)

---

## 🧪 Database Connection Failure Fallback
If MongoDB is not running on your device when launching, the application is designed to be **database-resilient**:
* The Express server remains online instead of crashing.
* The frontend feed will load safely using default mock categories.
* A clear notification banner will guide you to start the MongoDB database service to continue publishing posts or registering accounts.





okkkkkkk ............

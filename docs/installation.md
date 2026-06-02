# Installation Guide

## Prerequisites

Before running SkyScout, ensure the following software is installed:

* Node.js (v18 or later recommended)
* MySQL Server
* Git
* Visual Studio Code (optional)

---

## Step 1: Clone Repository

```bash
git clone <repository-url>
cd skyscout
```

---

## Step 2: Install Dependencies

```bash
npm install
```

The following packages will be installed automatically:

* express
* mysql2
* bcryptjs
* dotenv
* cors
* express-session
* express-rate-limit

---

## Step 3: Configure Environment Variables

Create a `.env` file using `.env.example`.

Example:

```env
DB_HOST=127.0.0.1
DB_USER=root
DB_PASS=
DB_NAME=skyscout_db

SESSION_SECRET=your_secret_key
PORT=3000

NODE_ENV=development

ALLOWED_ORIGINS=http://localhost:3000
```

---

## Step 4: Create Database

Login to MySQL and execute the provided SQL scripts.

```sql
SOURCE database/schema.sql;
```

Execute additional scripts:

```sql
SOURCE add_function.sql;
SOURCE create_view.sql;
SOURCE update_searchflights.sql;
SOURCE update_sp.sql;
SOURCE update_triggers_sp.sql;
```

---

## Step 5: Start Application

```bash
npm start
```

or

```bash
node server.js
```

---

## Step 6: Verify Setup

Open:

http://localhost:3000

If setup is successful, the SkyScout homepage will load successfully.

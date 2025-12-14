# Sweet Shop Management System 🍭

A full-stack Sweet Shop Management System built with **Node.js (Express)**, **MongoDB**, and **React (Vite)**. This project demonstrates modern web development practices including **TDD (Test-Driven Development)**, JWT Authentication, and Role-Based Access Control.

## Features

- **User Authentication**: Secure Login & Registration with JWT.
- **Role-Based Access**:
  - **Admins**: Add, Edit, Delete sweets, Restock inventory.
  - **Users**: Browse sweets, Search/Filter, Purchase sweets.
- **Inventory Management**: Real-time stock tracking. Purchase buttons behave dynamically based on stock.
- **Search & Filter**: Find sweets by name, category, or price.
- **Modern UI**: Responsive, dark-themed UI built with React & CSS Variables.

## Tech Stack

- **Backend**: Node.js, Express, Prisma (ORM), MongoDB Atlas.
- **Frontend**: React, Vite, Axios, React Router, React Hot Toast.
- **Testing**: Jest, Supertest (Backend TDD).

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas Connection String (or local MongoDB with Replica Set)

### 1. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
DATABASE_URL="mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/sweet_shop_db?retryWrites=true&w=majority"
JWT_SECRET="your_super_secret_key_here"
PORT=5000
```

Generate Prisma Client:
```bash
npx prisma generate
```

Run Tests (Verification):
```bash
npm test
```

Start Server:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

## My AI Usage 🤖

**Tools Used:**
- **Google Gemini (Agentic)**: Used as the primary pair programmer to brainstorm architecture, write initial boilerplate code, debug complex database connection issues (specifically the Prisma/MongoDB Replica Set requirement), and generate test cases for TDD.

**How I Used Them:**
- **Architecture**: Asked Gemini to outline the project structure for a scalable Node.js/React app.
- **TDD Workflow**: Instructed Gemini to "Write the test for the Register endpoint first, then implement the controller to pass it." This enforced the Red-Green-Refactor cycle.
- **Debugging**: When `npm test` failed due to missing secrets/DB connection, I used Gemini to analyze the stack trace and propose fixes (e.g., creating `jest.setup.js`, configuring `directConnection` for local Mongo, then migrating to Atlas).
- **Refactoring**: Used Gemini to refactor the Frontend `App.jsx` to include `AuthProvider` and `BrowserRouter` when the screen was blank.

**Reflection:**
Using AI significantly sped up the "boilerplate" phase (setting up Express, Prisma, React Router). It allowed me to focus on high-level logic and solving the "MongoDB Replica Set" infrastructure challenge. The AI acted as a senior navigator, catching configuration errors (like the missing `@unique` constraint) that would have taken hours to debug manually.

## Test Report 🧪

Run `npm test` in the backend to view the full report.
- **Auth**: Register, Login (Success & Failure cases)
- **Sweets**: CRUD operations, Search filters
- **Inventory**: Purchase logic (stock decrement), Restock logic

**Current Status**: All 16 tests passing.

---
*Built for the TDD Kata Challenge.*

# DummyJSON Clone — Full-Stack Data API & Documentation Portal

A full-stack, mobile-responsive mock JSON API and documentation portal built with **Node.js**, **Express.js (ES Modules)**, **EJS**, and **MongoDB (`MongoClient`)**, ready for **Vercel** deployment...

## Features
- **RESTful API Endpoints (`GET`)**:
  - `/api/products` & `/api/products/:id`
  - `/api/users` & `/api/users/:id`
  - `/api/posts` & `/api/posts/:id`
  - `/api/recipes` & `/api/recipes/:id`
  - Supports `?limit=`, `?skip=`, and `?q=` query parameters.
- **Interactive Resource Cards**: Clicking **Users**, **Products**, **Posts**, or **Recipes** on the Home page opens an interactive modal displaying all endpoints for that category with live JSON output and one-click URL copying.
- **Server-Rendered EJS Pages**:
  - `/` (Home)
  - `/docs` (Interactive API Documentation with live `Run Live` buttons)
  - `/about` (Architecture & Stack Overview)
  - Reusable partials: `views/partials/header.ejs`, `navbar.ejs`, `footer.ejs`

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your `MONGODB_URI`:
   ```bash
   cp .env.example .env
   ```
   *(Note: If `MONGODB_URI` is left blank during local testing, the server gracefully uses the built-in mock dataset and automatically seeds MongoDB as soon as a valid URI is provided.)*
3. Start the server:
   ```bash
   npm start
   ```
   Open `http://localhost:3000`.

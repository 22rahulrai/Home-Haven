# 🏡 Home Haven

**Home Haven** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application that allows users to list rental places for booking and enables other users to explore and book those places with ease.

## 🌐 Live Demo

[Click here to view the live site](https://home-haven-nu.vercel.app/)

---


## Explore This Project on DeepWiki
[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/22rahulrai/Home-Haven)


## 📌 Features

- 🔐 User authentication (Sign up, Login, Logout)
- 🏠 List a place with title, description, price, location, amenities, and photos
- 🖼️ Upload photos with preview and drag-and-drop ordering
- 🗂️ Browse places by category
- ❤️ Save places to a wish list
- 📅 Book a place for specific dates, with the price calculated on the server and already booked dates rejected
- 🧾 View your trips, your properties, and the reservations made for your places
- 🧭 Mobile-responsive UI for a smooth experience across devices

---

## 🛠️ Tech Stack

### Frontend
- React.js (Create React App) with React Router
- Redux Toolkit and redux-persist
- SCSS, with Material UI icons and React Icons
- Fetch API

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)

### Other Tools
- JWT and bcrypt (Authentication)
- Multer (Image uploads, stored on the server's disk)
- Dotenv (Environment variables)
- Node.js test runner with an in-memory MongoDB (API tests)

---

## 🧑‍💻 Getting Started

Follow these instructions to set up the project on your local machine.

### ✅ Prerequisites

- Node.js and npm installed
- MongoDB installed locally or have a MongoDB Atlas URI

---

## 🚀 Installation

### Step 1: Clone the Repository

```bash
git clone https://github.com/22rahulrai/Home-Haven.git
cd Home-Haven
```

### Step 2: Set Up the Backend (Server)

```bash
cd server
npm install
```

Copy `.env.example` to `.env` in the server directory and fill in your values:

```bash
PORT=3001
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

### Step 3: Start the Backend Server

```bash
npm run dev
```

### Step 4: Set Up and Start the Frontend (Client)

```bash
cd ../client
cp .env.example .env   # without this, the client uses the deployed server
npm install
npm start
```

The app opens at http://localhost:3000 and the server runs at http://localhost:3001.

## 🧪 Running the Tests

```bash
cd server
npm test
```

The tests use a temporary in-memory database, so they don't touch your data. The first run downloads MongoDB, which can take a few minutes.

## 📁 Project Structure

```bash
Home-Haven/
├── client/                     # React frontend
│   ├── public/
│   │   └── assets/             # Images and logo
│   ├── src/
│   │   ├── components/         # Reusable components (e.g., Navbar, ListingCard)
│   │   ├── pages/              # Route-level pages (e.g., HomePage, ListingDetails)
│   │   ├── redux/              # Redux store and state
│   │   ├── styles/             # SCSS files
│   │   ├── api.js              # Server calls
│   │   ├── useLoad.js          # Data loading hook
│   │   ├── data.js             # Categories, place types, and amenities
│   │   ├── App.js              # Routes
│   │   └── index.js            # Entry point
│   └── .env.example            # Example client settings
│
├── server/                     # Express backend
│   ├── middleware/             # Login checks and image uploads
│   ├── models/                 # Mongoose schemas (User, Listing, Booking)
│   ├── routes/                 # /auth, /properties, /bookings, /users
│   ├── public/uploads/         # Uploaded images
│   ├── test/                   # API tests
│   ├── app.js                  # Express app
│   ├── index.js                # Entry point (database connection and server start)
│   └── .env.example            # Example server settings
│
└── README.md
```

## 👨‍💻 Contributing

Contributions are welcome! Here’s how you can help:

1. Fork the repository

2. Create your feature branch:
```bash
git checkout -b feature/feature-name
```
3. Commit your changes:
```bash
git commit -m "Add some feature"
```
4. Push to the branch:
```bash
git push origin feature/feature-name
```

5. Open a pull request

## 🙋‍♂️ Contact

Made with ❤️ by Rahul Rai

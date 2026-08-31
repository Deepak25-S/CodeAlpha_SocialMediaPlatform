# Full-Stack Social Media Platform

A complete social media application API and static frontend interface built as part of the Full-Stack Engineering Internship project. The backend is powered by Node.js, Express, and MongoDB, with a vanilla JavaScript and CSS frontend interface.

---

## Features

- **User Authentication:** Secure user signup and login using JWT (JSON Web Tokens) and password hashing with `bcryptjs`.
- **Feed & Posts:** Create new text posts and retrieve global feed posts sorted chronologically.
- **User Profiles:** Basic profile routing and storage for user metadata (bio, followers, following).
- **RESTful Architecture:** Modular MVC (Model-View-Controller) backend design.

---

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB (via Mongoose ORM)
- **Authentication:** JSON Web Tokens (JWT), Bcrypt.js
- **Frontend:** HTML5, CSS3, JavaScript (Fetch API)
- **Environment Management:** Dotenv

---

## Project Structure

```text
├── config/
│   └── db.js               # Database connection setup
├── controllers/
│   ├── authController.js   # Logic for register & login
│   └── postController.js   # Logic for post creation & feed retrieval
├── data/
│   └── mockData.json       # Initial seed data for testing
├── middleware/
│   └── authMiddleware.js   # JWT authentication verification
├── models/
│   ├── User.js             # Mongoose schema for User
│   └── Post.js             # Mongoose schema for Post
├── public/
│   ├── index.html          # Main feed view
│   ├── login.html          # Login view
│   ├── register.html       # Signup view
│   ├── profile.html        # Profile view
│   ├── style.css           # Global layout styles
│   ├── auth.css            # Form & authentication styles
│   ├── feed.css            # Post feed styles
│   ├── auth.js             # Authentication client script
│   ├── feed.js             # Feed handling script
│   └── main.js             # Profile client script
├── routes/
│   ├── authRoutes.js       # Express routes for authentication
│   └── postRoutes.js       # Express routes for posts
├── .env                    # Environment configuration variables
├── package.json            # Project dependencies & scripts
├── README.md               # Project documentation
└── server.js               # Server entry point
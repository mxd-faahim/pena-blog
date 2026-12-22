# Pena

A full-stack blog where students write down what they learn. *Pena* is the Tamil word for pen.

**Live site: [pena-blog.vercel.app](https://pena-blog.vercel.app)**

Built with the MERN stack: **M**ongoDB, **E**xpress, **R**eact and **N**ode.js.

## What it does

- Sign up, log in, log out, and stay logged in after a refresh
- Write, edit and delete posts, with a picture and categories
- Search posts by title, and open all posts in a category
- Comment on posts, and edit or delete your own comments
- See your own posts on My blogs, and anyone's posts on their profile
- Change your username, email or password, or delete your account
- Works on phones, tablets and laptops

## How it is built

| Part | Tools |
| --- | --- |
| Frontend | React, React Router, Vite, Tailwind CSS, Axios |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Login | bcrypt password hashes and a JWT in an HTTP-only cookie |
| Pictures | Multer, stored in MongoDB |
| Hosting | Vercel and MongoDB Atlas |

```
api/        entry file for Vercel
backend/    models, routes and login code
frontend/   React pages and components
```

## Safety

- Passwords are hashed and never sent back by the API.
- The server takes the author from the login, so nobody can post as another user.
- You can change or delete only your own posts, comments and account.
- Uploads are checked by their content, not only by their file name.

## Run it on your computer

You need Node.js 20 or newer and a MongoDB database, local or on Atlas.

```bash
npm install
cp backend/.env.example backend/.env   # then add your MongoDB address
npm run server                         # API on http://localhost:5000
npm run client                         # in a second terminal, site on http://localhost:5173
```

## API

| Method | Address | Login | What it does |
| --- | --- | --- | --- |
| POST | `/api/auth/register`, `/login`, `/logout` | | Account access |
| GET | `/api/auth/refetch` | | Who is logged in |
| GET | `/api/posts?search=&category=&user=&page=` | | List posts |
| GET | `/api/posts/:id` | | One post |
| POST, PUT, DELETE | `/api/posts`, `/api/posts/:id` | Yes | Write, edit, delete |
| GET | `/api/comments/post/:postId` | | Comments on a post |
| POST, PUT, DELETE | `/api/comments`, `/api/comments/:id` | Yes | Write, edit, delete |
| GET, PUT, DELETE | `/api/users/:id` | For changes | Profile |
| POST | `/api/images` | Yes | Upload a picture |

Made by Muhammadh Faahim for the Thiranex internship, Project 4.

# ShopEasy — Full-Stack E-Commerce (Node.js + Express + EJS + MongoDB)

A complete e-commerce web app built with the **MVC (Model-View-Controller)** pattern.

## Tech Stack
- **Backend:** Node.js, Express.js
- **Templating:** EJS + express-ejs-layouts
- **Database:** MongoDB + Mongoose
- **Styling:** Tailwind CSS (via CDN, no build step required)
- **Auth:** express-session (server-side sessions stored in MongoDB) + bcrypt (password hashing)
- **File uploads:** Multer (product images)
- **Config:** dotenv

---

## 1. Folder Structure (MVC)

```
ecommerce-app/
├── config/
│   └── db.js                # MongoDB connection
├── models/                  # M — Mongoose schemas
│   ├── User.js
│   ├── Product.js
│   ├── Cart.js
│   └── Order.js
├── controllers/             # C — business logic per resource
│   ├── authController.js
│   ├── productController.js
│   ├── cartController.js
│   ├── orderController.js
│   ├── adminController.js
│   └── pageController.js
├── routes/                  # RESTful route definitions -> controllers
│   ├── indexRoutes.js
│   ├── authRoutes.js
│   ├── productRoutes.js
│   ├── cartRoutes.js
│   ├── orderRoutes.js
│   └── adminRoutes.js
├── middleware/
│   ├── auth.js               # isAuthenticated / isAdmin / setLocals guards
│   └── upload.js              # Multer config for product images
├── views/                    # V — EJS templates
│   ├── layout.ejs             # master layout (navbar + footer wrapper)
│   ├── partials/               # navbar, footer, flash messages
│   ├── index.ejs               # home page
│   ├── products/                # listing, details, card partial
│   ├── cart/
│   ├── orders/                  # checkout, history, details
│   ├── auth/                    # login, register
│   ├── dashboard/                # user dashboard
│   └── admin/                    # admin dashboard, products, users, orders
├── public/                   # static assets (client JS, images)
├── uploads/products/         # uploaded product images (created by Multer)
├── seed.js                   # creates an admin user + sample products
├── server.js                 # app entry point — wires everything together
├── package.json
└── .env.example
```

**Why this structure?**
- **Models** only know about data shape and DB rules (validation, password hashing hooks).
- **Controllers** contain the actual logic (fetch data, apply business rules, decide what to render/redirect).
- **Routes** are thin — they just map an HTTP verb + URL to a controller function.
- **Views** are dumb templates — they only display what the controller gives them.
- **Middleware** handles cross-cutting concerns (auth checks, file uploads) so controllers stay focused.

---

## 2. Setup Instructions

### Step 1 — Install dependencies
```bash
npm install
```

### Step 2 — Configure environment variables
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```
```
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/mvc_ecommerce
SESSION_SECRET=some_long_random_string
NODE_ENV=development
```
If you use MongoDB Atlas instead of a local database, put your Atlas connection string in `MONGO_URI`.

### Step 3 — Start MongoDB
Make sure a MongoDB server is running locally (`mongod`), or that your Atlas cluster is reachable.

### Step 4 — (Optional) Seed sample data
This creates 6 sample products and one admin account:
```bash
node seed.js
```
Admin login after seeding:
- **Email:** admin@shop.com
- **Password:** admin123

### Step 5 — Run the app
```bash
npm run dev     # with nodemon (auto-restart)
# or
npm start       # plain node
```
Visit **http://localhost:3000**

---

## 3. How the Pieces Fit Together

1. **`server.js`** connects to MongoDB, configures the EJS view engine + layouts, sets up sessions (stored in Mongo via `connect-mongo`), serves static files, and mounts every route module.
2. **Routes** (`/auth`, `/products`, `/cart`, `/orders`, `/admin`) forward requests to the matching controller function. Admin routes are protected by `isAuthenticated` + `isAdmin`; cart/order routes by `isAuthenticated`.
3. **Controllers** talk to Mongoose **models** to read/write MongoDB, then call `res.render(...)` (to show a view) or `res.redirect(...)`.
4. **Views** are EJS templates styled with Tailwind's CDN build. `views/layout.ejs` is the shared shell (navbar + footer); every page's content is injected into it via `express-ejs-layouts`.
5. **Sessions** (`express-session`) store a small `{ id, name, email, role }` object once a user logs in — that's how the app knows who's logged in on every request, and how `isAdmin` restricts the admin panel.
6. **Passwords** are hashed automatically by a `pre('save')` hook in `models/User.js` using **bcrypt** — plaintext passwords are never stored.
7. **Multer** (`middleware/upload.js`) handles `multipart/form-data` uploads from the admin "Add/Edit Product" form and stores images in `uploads/products/`, which is served statically.
8. **Cart & Orders**: each user has one `Cart` document. On checkout, `orderController.placeOrder` snapshots the cart items into a new `Order` document (so future price changes don't retroactively affect past orders), decrements product stock, and empties the cart.

---

## 4. Key Features Implemented

| Feature | Where |
|---|---|
| Register / Login / Logout (hashed passwords, sessions) | `authController.js`, `views/auth/*` |
| Home page with featured products & categories | `pageController.js`, `views/index.ejs` |
| Product listing with search, category/price filters, sorting | `productController.js`, `views/products/list.ejs` |
| Product details + related products | `productController.js`, `views/products/details.ejs` |
| Add / update / remove cart items | `cartController.js`, `views/cart/cart.ejs` |
| Checkout & order placement (stock validation, snapshotting) | `orderController.js`, `views/orders/checkout.ejs` |
| Order history & order detail view | `orderController.js`, `views/orders/*` |
| User dashboard | `pageController.js`, `views/dashboard/dashboard.ejs` |
| Admin: add/edit/delete products (with image upload) | `adminController.js`, `views/admin/product-form.ejs` |
| Admin: manage users (view/delete) | `adminController.js`, `views/admin/users.ejs` |
| Admin: manage orders / update status | `adminController.js`, `views/admin/orders.ejs` |
| Fully responsive UI | Tailwind CSS utility classes throughout all views |

---

## 5. RESTful Route Summary

| Method | Route | Purpose |
|---|---|---|
| GET | `/` | Home page |
| GET/POST | `/auth/register`, `/auth/login` | Auth forms + submit |
| POST | `/auth/logout` | Log out |
| GET | `/products` | List/search/filter products |
| GET | `/products/:id` | Product details |
| GET | `/cart` | View cart |
| POST | `/cart/add/:productId` | Add item |
| POST | `/cart/update/:productId` | Change quantity |
| POST | `/cart/remove/:productId` | Remove item |
| GET/POST | `/orders/checkout` | Checkout form + place order |
| GET | `/orders` | Order history |
| GET | `/orders/:id` | Order detail |
| GET | `/dashboard` | User dashboard |
| GET | `/admin/dashboard` | Admin overview |
| GET/POST/PUT/DELETE | `/admin/products[...]` | Product CRUD |
| GET/DELETE | `/admin/users[...]` | User management |
| GET/PUT | `/admin/orders[...]` | Order management |

> Since plain HTML forms can't send `PUT`/`DELETE`, the app uses `method-override` (`?_method=PUT`) to keep routes truly RESTful under the hood.

---

## 6. Next Steps / Ideas to Extend
- Add pagination to the product listing.
- Add product reviews/ratings.
- Integrate a real payment gateway (Stripe/PayPal) instead of the COD/CARD placeholder.
- Add email notifications on order status changes.
- Add a "forgot password" flow.

HelpDeskPro - Support Ticket System
📋 Description

HelpDeskPro is a customer support platform to efficiently manage tickets, developed by Cristian Henao P (CristianHenao-coder). The application allows users to create and manage tickets, while agents can respond, resolve, and manage them.

Key Features:

User Authentication: Customers and agents can log in and manage their profiles.

Ticket Management: Customers can create, view, and comment on their tickets. Agents can manage and update tickets.

Email Notifications: Confirmation emails are sent upon ticket creation.

Admin Dashboard: Agents can view all tickets, assign them, and change their statuses.

Professional UI: With a clean, responsive design that is easy to use.

Development Philosophy:

"And he will carry the gospel to every nation" – A platform built with faith and excellence, offering exceptional support with modern technology.

🚀 Tech Stack

Core Framework:

Next.js 16 (App Router) – React framework with server-side rendering

React 19 – UI library

TypeScript – Type-safe development

Backend & Database:

MongoDB – NoSQL database

Mongoose – MongoDB object modeling

Next.js API Routes – Serverless API endpoints

Payments & Storage:

PayPal SDK – Payment processing

Cloudinary – Cloud-based image management and optimization

UI & Styling:

Tailwind CSS 4 – Utility-first CSS framework

Material-UI (MUI) – React component library

React Toastify – Toast notifications

Internationalization:

Custom i18n system – Spanish/English language support

Additional Libraries:

Axios – HTTP client

Yup – Schema validation

React Hook Form – Form management

Bcrypt – Password hashing

NextAuth – Authentication

📦  Installation & Running
Prerequisites:

Node.js (v18 or higher)

npm or yarn

MongoDB database (local or cloud instance like MongoDB Atlas)

Cloudinary account (for image storage)

PayPal developer account (for payment processing)

Setup Steps:

Clone the repository:

git clone https://github.com/your-username/HelpDeskPro.git
cd HelpDeskPro


Install dependencies:

npm install


Configure environment variables:
Create a .env.local file in the root directory with the following variables:

# Database
MONGODB_URI=your_mongodb_connection_string

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
CLOUDINARY_FOLDER=helpdeskpro/tickets

# PayPal
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_MODE=sandbox  # For testing or live for production
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your_paypal_client_id

# NextAuth (if using Google OAuth)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret


Run the development server:

npm run dev


Open your browser and go to http://localhost:3000

✨ Key Features
🔐 Authentication & User Management

User registration and login

Google OAuth integration (optional)

Protected routes and admin authorization

User profile management with avatar upload

Secure password hashing with bcrypt

🛠️ Ticket Management (Admin)

Create tickets with multilingual support (ES/EN)

Read product listings with images

Update ticket details and status

Delete tickets with confirmation

Image upload to Cloudinary with automatic optimization

🎨 Product Collection

View all products with responsive grid layout

Search by product name (case-insensitive)

Filter by category (case-insensitive matching)

Sort by price (ascending/descending)

Multi-language product names and descriptions

🛒 Shopping Cart

Add/remove items from cart

Quantity management

Persistent cart storage (user-based)

Real-time total calculation

Empty cart handling

💳 Checkout & Payments

Secure checkout flow

PayPal integration (sandbox/live modes)

Order creation and capture

Order history storage in database

Automatic cart clearing after successful payment

🌍 Internationalization

Complete Spanish/English translation system

Language switcher in navigation

All user-facing text translated

Dynamic language context

📱 Responsive Design

Mobile-first approach

Tailwind CSS for responsive layouts

Modern UI with dark/light theme support

Professional footer with social links

📁 Project Structure
HelpDeskPro/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/                # API routes
│   │   ├── tickets/            # Ticket page
│   │   ├── login/              # Login page
│   │   └── layout.tsx          # Root layout
│   ├── components/             # React components
│   ├── contexts/               # React contexts
│   ├── helpers/                # Utility functions
│   ├── models/                 # Mongoose models
│   ├── services/               # API service functions
│   └── utils/                  # Utility functions
├── public/                     # Static assets
├── package.json
└── README.md

🔧 Configuration
MongoDB

Create a MongoDB database (local or using MongoDB Atlas).

Get your connection string and configure it in .env.local.

Cloudinary

Create a Cloudinary account.

Get your Cloud Name, API Key, and API Secret and configure it in .env.local.

PayPal

Create a PayPal Developer account.

Create an app to get your Client ID and Client Secret.

Configure it in .env.local for testing (sandbox) or production mode.

🧪 Testing
Run Unit Tests
npm test

Run E2E Tests
npm run test:e2e

📝 Scripts

npm run dev – Start the development server

npm run build – Build the application for production

npm start – Start the production server

npm run lint – Run ESLint

npm test – Run Jest tests

npm run test:e2e – Run E2E tests with Cypress

👤 Author

Cristian Henao P

GitHub: @CristianHenao-coder

Instagram: @soy_crishrey

🙏 Mission

"And he will carry the gospel to every nation"

This project is built with faith, excellence, and a commitment to quality. Every line of code reflects the mission to create technology that serves a higher purpose.

"We are one – Look God"

📄 License

This project is private and proprietary.

🎯 Future Enhancements

Order tracking system

Email notifications

Product reviews and ratings

Wishlist functionality

Advanced analytics dashboard

Multi-currency support

Additional payment gateways
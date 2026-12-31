# LifeDrop — Blood Donation Application

**Client Repository:** https://github.com/Sharminakther336/LifeDrop-Client  
**Server Repository:** https://github.com/Sharminakther336/LifeDrop-Server

## Project Overview

LifeDrop is a blood donation web application designed for Bangladesh. It helps patients and their families find blood donors based on blood group and location. Donors can register with their blood group, district, and upazila. Users can also create donation requests, search for donors, and respond to requests. The platform includes a funding feature to support its activities.

## Main Features

- Registration and login with email and password
- Profile photo upload and profile management
- Blood group, district, and upazila selection
- Donor search by blood group and location
- Create, edit, and delete blood donation requests
- Public donation requests with filters and pagination
- Donation request details with confirmation modal
- Role-based dashboards for Admin, Donor, and Volunteer
- Admin dashboard with statistics and charts
- User management, including block/unblock and role changes
- Donation request and contact message management
- Volunteer request status management
- Stripe funding integration in test mode
- AI chatbot for blood donation-related questions
- Responsive design for mobile, tablet, and desktop

## Tools and Technologies Used

### Frontend
- Next.js (App Router)
- React
- Tailwind CSS
- DaisyUI
- Framer Motion
- Recharts
- Lucide React
- React Hot Toast

### Backend
- Node.js
- Express.js
- MongoDB
- BetterAuth
- JWT
- Stripe
- ImageBB

## NPM Packages

**Client:** next, react, react-dom, better-auth, mongodb, framer-motion, recharts, lucide-react, react-hot-toast, tailwindcss, daisyui

**Server:** express, mongodb, cors, dotenv, helmet, morgan, jose, stripe

## How to Run Locally

### Client Setup

1. Navigate to the client folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env.local` file using `.env.example` as a reference.
4. Add the required environment variables locally.
5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:3000` in your browser.

### Server Setup

1. Navigate to the server folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file using `.env.example` as a reference.
4. Add the required environment variables locally.
5. Start the server:

   ```bash
   npm run dev
   ```

6. The backend runs on `http://localhost:5000`.

## Environment Variables

Keep all secret keys, credentials, and private environment values in local environment files or deployment platform environment settings.

**Never commit `.env`, `.env.local`, API keys, authentication secrets, or private credentials to GitHub.**

## Funding and Payment

LifeDrop uses Stripe Checkout in test mode for funding functionality. No real money is charged in test mode.

Test card number: `4242 4242 4242 4242`  
Expiry date: Any future date  
CVC: Any three digits

## Important Note

This project was developed for educational and assignment purposes. Payment functionality is configured for testing, not real transactions.
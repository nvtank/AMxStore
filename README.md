# AMxStore - Comprehensive Badminton E-commerce System

**AMxStore** is a modern, full-stack e-commerce solution specialized for badminton equipment. Built with a **Monorepo** architecture, it integrates Artificial Intelligence (AI) and digital payment gateways to provide a seamless shopping experience across Web and Mobile platforms.

---

## 🚀 Key Features

### 📱 Customer Modules (Web & Mobile)
- **Secure Authentication:** Login and Registration with JWT-based security.
- **Smart Shopping:** Browse products, search, and filter by categories (Rackets, Shoes, Apparel, Accessories).
- **Cart & Checkout:** Real-time cart management and online payment integration via **PayOS** (Bank QR Code).
- **AI Assistant:** Integrated **Google Gemini AI** for technical consultation and personalized product recommendations.
- **Social Interaction:** Product reviews, ratings, and personalized Wishlists.

### 🛠️ Administration Modules (Web Dashboard)
- **Analytics Dashboard:** Real-time revenue tracking, order statistics, and growth charts.
- **Inventory Management:** Full CRUD operations for products with Cloudinary image hosting.
- **Order Processing:** Order tracking and status management (Processing, Shipping, Completed).
- **Marketing Tools:** Management of discount codes (Vouchers) and promotional campaigns.

---

## 🛠️ Technology Stack

| Component | Technology |
| :--- | :--- |
| **Backend** | NestJS, MongoDB (Mongoose), TypeScript, Nodemailer |
| **Web Frontend** | React (Vite), TailwindCSS, Redux Toolkit, Framer Motion |
| **Mobile App** | React Native (Expo), NativeWind, React Navigation |
| **AI Integration** | Google Generative AI (Gemini Pro) |
| **Payment Gateway** | PayOS (VietQR Integration) |
| **Storage** | Cloudinary (Media Hosting) |

---

## 📁 Project Structure

```text
AMxStore/
├── apps/
│   ├── api/          # Backend NestJS (Main API Gateway)
│   ├── web/          # Frontend React (Admin Dashboard & Storefront)
│   └── mobile/       # Mobile App Expo (iOS/Android Application)
├── packages/
│   ├── common/       # Shared types and constants
│   └── database/     # DB connection config and migration scripts
└── package.json      # Monorepo Workspaces configuration
```

---

## ⚙️ Installation & Setup

### 1. Prerequisites
- Node.js >= 18.x
- MongoDB (Local or Atlas)
- Accounts for Cloudinary, PayOS, and Google AI Studio (for API Keys)

### 2. Install Dependencies
Run the following command in the root directory:
```bash
npm install
```

### 3. Environment Variables (.env)

**Backend (`apps/api/.env`):**
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/amxstore
JWT_SECRET=your_jwt_secret
PAYOS_CLIENT_ID=...
PAYOS_API_KEY=...
PAYOS_CHECKSUM_KEY=...
GEMINI_API_KEY=...
CLOUDINARY_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

**Mobile (`apps/mobile/.env`):**
```env
EXPO_PUBLIC_API_URL=http://<YOUR_IP_ADDRESS>:3000
```

---

## 🏃 Running the Application

Open separate terminals for each component:

### 1. Start Backend API
```bash
npm run api:dev
```
*API will be available at: http://localhost:3000*

### 2. Start Web Frontend
```bash
cd apps/web
npm run dev
```
*Access at: http://localhost:5173*

### 3. Start Mobile App
```bash
cd apps/mobile
npm run start
```
*Scan the QR code using the **Expo Go** app on your phone.*

---

## 👥 Development Team - Group 11

| Student ID | Full Name | Core Responsibilities |
| :--- | :--- | :--- |
| **23GITB** | **Nguyễn Gia Minh** | Team Leader, Backend Architecture, Payments, Inventory Management |
| **23ITe1** | **Nguyễn Văn Tuấn Anh** | Mobile UI/UX, AI Integration, Order & User Management |

---

## 📄 License
This project is developed for educational purposes at **VKU University**.

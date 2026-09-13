# Tessela

![Tessela Hero Banner](https://placehold.co/1200x400/0f172a/ffffff?text=Tessela+SaaS)

Tessela is a premium, Dribbble-inspired SaaS project management tool designed for modern teams. Built with a focus on speed, fluid animations, and robust data integrity, Tessela offers an intuitive Kanban board experience with deep organizational features.

## ✨ Key Features

- **Dribbble-Inspired UI**: A meticulously crafted light-mode aesthetic featuring deep navy typography, pure white rounded cards, soft drop shadows, and refined layout spacing.
- **Fluid Kanban Board**: Drag-and-drop tasks effortlessly across columns. Engineered with **Framer Motion**, all interactions run at 60fps with GPU-accelerated spring animations and layout transitions.
- **Optimistic Updates**: Immediate UI feedback on task creation, movement, and deletion, ensuring zero-latency interactions before the server responds.
- **Robust Security & Auth**: Full JWT-based authentication, password hashing, and IDOR protection. Workspaces and Projects are strictly isolated per user.
- **Workspace Collaboration**: Invite team members via Ethereal-simulated email routing. Track real-time engagement and project velocity metrics.
- **Rich Task Modals**: Deep-dive into tasks with rich text descriptions, priority flagging, assignee management, and real-time image uploads via Multer.
- **Omnibar Command Palette**: Instantly search across projects, tasks, and members with a macOS-style `Cmd+K` command palette.

## 🚀 Tech Stack

**Frontend:**
- React 18 (Vite)
- TypeScript
- Tailwind CSS & Typography
- Framer Motion (GPU Accelerated)
- React Router DOM
- Sonner (Toast Notifications)
- Lucide React (Icons)

**Backend:**
- Node.js & Express
- Prisma (PostgreSQL)
- JSON Web Tokens (JWT) & bcrypt
- Multer (File Uploads)
- Nodemailer (Email Invites)

## 🛠️ Local Setup

Follow these instructions to get a local copy up and running.

### Prerequisites
- Node.js (v18+)
- PostgreSQL (Local or Cloud instance like Supabase/Neon)

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/tessela.git
cd tessela
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:
```env
PORT=5000
DATABASE_URL="postgresql://user:password@localhost:5432/tessela?schema=public"
JWT_SECRET="your_super_secret_key"
CLIENT_URL="http://localhost:5173"
```

Run database migrations:
```bash
npx prisma migrate dev --name init
npx prisma generate
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend/` directory (optional for local dev, required for production):
```env
VITE_API_URL="http://localhost:5000/api"
```

Start the Vite development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

## 📄 License
This project is licensed under the MIT License.

# 🧠 Second Brain

> Your AI-powered personal knowledge management system. Save, organize, and chat with your content.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.0+-green.svg)](https://www.mongodb.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org)

## 🌟 Features

### 💡 Core Features
- **📚 Content Management** - Save articles, videos, tweets, code snippets, and more
- **🏷️ Smart Tagging** - Auto-suggest tags based on content and URL
- **🔍 Advanced Search** - Full-text search with filters, sorting, and autocomplete
- **🤖 AI-Powered Q&A** - Ask questions about your saved content using Groq AI
- **📊 Analytics Dashboard** - Visualize your content with statistics and insights
- **🔗 Rich Embeds** - Preview YouTube videos, tweets, and articles with metadata
- **⭐ Favorites & Archive** - Organize with reading lists and archives
- **🌙 Reading Progress** - Track what you've read and what's pending

### 🎯 Advanced Features
- **🔎 Semantic Search** - Find similar content using AI embeddings
- **✨ Auto-Summarization** - Generate summaries with AI
- **🎨 12 Content Types** - Articles, videos, bookmarks, notes, research papers, tweets, podcasts, and more
- **📱 Platform Detection** - Auto-detect YouTube, Twitter, GitHub, Reddit, Medium
- **🏆 Priority & Status** - Mark content as high/medium/low priority and to-read/reading/completed
- **📤 Share Brain** - Generate shareable public links to your knowledge base
- **🔐 Secure Authentication** - JWT-based auth with bcrypt password hashing

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- MongoDB 6.0+ (local or Atlas)
- Groq API key (free from [console.groq.com](https://console.groq.com))

### Installation

#### 1️⃣ Clone the repository

- git clone https://github.com/yourusername/second-brain.git
- cd second-brain


#### 2️⃣ Setup Backend

- cd backend
- npm install
- cp .env.example .env


**`.env` configuration:**

- NODE_ENV=development
- PORT=8000
- MONGODB_URI=mongodb://localhost:27017/secondbrain
- JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long
- JWT_EXPIRES_IN=7d
- GROQ_API_KEY=gsk_your_groq_api_key_here


#### 3️⃣ Setup Frontend

- cd ../frontend
- npm install
- echo "VITE_API_URL=http://localhost:8000" > .env


#### 4️⃣ Run the application

**Backend:**
- cd backend
- npm run dev


**Frontend:**

- cd frontend
- npm run dev


Open [http://localhost:5173](http://localhost:5173) in your browser.



## 🔌 API Documentation

### Authentication

#### Signup

POST /api/v1/signup
Content-Type: application/json

`
{
"username": "johndoe",
"email": "john@example.com",
"password": "securepassword123"
}
`


#### Signin
POST /api/v1/signin
Content-Type: application/json

`
{
"username": "johndoe",
"password": "securepassword123"
}
`


**Response:**

`
{
"success": true,
"message": "Signed in successfully",
"data": {
"token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
"user": {
"id": "507f1f77bcf86cd799439011",
"username": "johndoe",
"email": "john@example.com"
}
}
}`


### Content Management

#### Create Content
POST /api/v1/content
Authorization: Bearer {token}
Content-Type: application/json

`
{
"title": "React Hooks Tutorial",
"link": "https://react.dev/learn/hooks",
"type": "article",
"tags": ["react", "javascript", "tutorial"],
"description": "Learn React hooks",
"priority": "high",
"status": "to-read"
}
`

#### Get All Content
GET /api/v1/content?type=video&tag=react&status=to-read
Authorization: Bearer {token}


#### Search Content

`
GET /api/v1/content/search?q=react hooks&type=video&sortBy=relevance
Authorization: Bearer {token}
`

#### Delete Content

`
DELETE /api/v1/content/{contentId}
Authorization: Bearer {token}
`

### AI Features

#### Ask AI
POST /api/v1/ai/ask
Authorization: Bearer {token}
Content-Type: application/json

`
{
"question": "What React tutorials do I have saved?"
}
`

#### Generate Summary
POST /api/v1/ai/summary
Authorization: Bearer {token}
Content-Type: application/json

`
{
"contentId": "507f1f77bcf86cd799439011"
}
`

#### Extract Tags
POST /api/v1/ai/extract-tags
Authorization: Bearer {token}
Content-Type: application/json

`
{
"contentId": "507f1f77bcf86cd799439011"
}
`


### Brain Sharing

#### Share Brain
POST /api/v1/brain/share
Authorization: Bearer {token}
Content-Type: application/json

`
{
"share": true
}
`


**Response:**

`
{
"success": true,
"message": "Brain shared successfully",
"data": {
"hash": "abc123xyz",
"shareUrl": "/api/v1/brain/abc123xyz"
}
}
`


#### View Shared Brain (Public)
GET /api/v1/brain/{shareLink}


## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **AI:** Groq API (Llama 3.3 70B)
- **Authentication:** JWT + bcrypt
- **Validation:** Zod
- **Language:** TypeScript

### Frontend
- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **State Management:** TanStack Query (React Query)
- **Routing:** React Router
- **UI Components:** shadcn/ui

## 🔐 Environment Variables

### Backend (.env)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment (development/production) | No | development |
| `PORT` | Server port | No | 8000 |
| `MONGODB_URI` | MongoDB connection string | Yes | - |
| `JWT_SECRET` | JWT signing secret (min 32 chars) | Yes | - |
| `JWT_EXPIRES_IN` | JWT expiration time | No | 7d |
| `GROQ_API_KEY` | Groq API key | Yes | - |

### Frontend (.env)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `VITE_API_URL` | Backend API URL | Yes | - |

## 📊 Database Schema

### User

`
{
_id: ObjectId
username: string (unique, 3-30 chars)
email: string (unique, valid email)
password: string (hashed with bcrypt)
createdAt: Date
updatedAt: Date
}
`


### Content

`
{
_id: ObjectId
title: string (max 200 chars)
link: string (URL)
type: enum (article, video, bookmark, note, research-paper, tweet, reddit, podcast, code-snippet, image, document, course)
tags: string[] (lowercase, hyphenated)
description: string (max 500 chars)
priority: enum (low, medium, high)
status: enum (to-read, reading, completed)
platform: enum (youtube, twitter, reddit, github, medium, other)
readingTime: number (minutes)
isFavorite: boolean
isArchived: boolean
userId: ObjectId (ref: User)
createdAt: Date
updatedAt: Date
}
`

## 🚀 Deployment

### Deploy Backend (Railway/Render)

1. Create new project
2. Connect GitHub repository
3. Set environment variables
4. Deploy!

### Deploy Frontend (Vercel/Netlify)

1. Import GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Set environment variable: `VITE_API_URL`
5. Deploy!

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request


## 🙏 Acknowledgments

- [Groq](https://groq.com) for blazing-fast AI inference
- [MongoDB](https://mongodb.com) for database
- [Vercel](https://vercel.com) for v0 AI frontend generation
- All open-source contributors

## 📧 Contact

**iamrohanchatterjee**
Project Link: [https://github.com/sevenhealer/second-brain](https://github.com/sevenhealer/second-brain)

## 🗺️ Roadmap

- [ ] Browser extension for one-click save
- [ ] Mobile apps (iOS/Android)
- [ ] Collections/folders for better organization
- [ ] Collaboration features (teams, shared workspaces)
- [ ] Import from Pocket, Raindrop, Notion
- [ ] Offline mode (PWA)
- [ ] Content highlights and notes
- [ ] Spaced repetition reminders
- [ ] RSS feed integration

---

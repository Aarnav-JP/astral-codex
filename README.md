<p align="center">
  <strong>✦ AstralCodex</strong>
</p>

<p align="center">
  <em>Your personal collection of everything worth remembering.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs" alt="Next.js" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Redis-Upstash-DC382D?logo=redis" alt="Redis" />
  <img src="https://img.shields.io/badge/Cloudinary-Images-3448C5?logo=cloudinary" alt="Cloudinary" />
  <img src="https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel" alt="Vercel" />
</p>

---

## 🌌 Overview

**AstralCodex** is a full-stack personal record-keeping web app — a digital codex where you catalog, rate, and journal about everything in your life. Think of it as your personal "Book of Everything" — restaurants you've tried, movies you've watched, books you've read, places you've explored, and more — all stored in one beautiful, searchable, database-backed interface.

Built with a refined **cyberpunk-astronomy** aesthetic: deep space dark backgrounds, neon cyan and magenta accents, glassmorphism cards, and Space Grotesk typography — mature, professional, and visually striking.

---

## ✨ Features

### 📂 Six Collection Categories

| Category                   | What You Track                               |
| -------------------------- | -------------------------------------------- |
| 🍽️ **Restaurants & Cafes** | Cuisine, price range, location, your verdict |
| 🎬 **Movies & Shows**      | Director, genre, year, your thoughts         |
| 🎵 **Songs & Music**       | Artist, album, genre                         |
| 📚 **Books**               | Author, genre, page count, when you finished |
| 🏃 **Sports & Activities** | Activity type, duration, calories            |
| 📍 **Places Visited**      | Country, city, trip type, coordinates        |

### 🔧 Core Capabilities

- **⭐ Star Ratings** — Rate entries 1–5 stars with glowing neon feedback
- **🏷️ Smart Tags** — Tag entries with autocomplete suggestions, create new tags on the fly
- **📸 Image Upload** — Drag-and-drop photo upload via Cloudinary (auto-optimized)
- **🗺️ Map View** — See all geotagged entries (restaurants, places) on a dark-themed Leaflet map
- **🔍 Global Search** — Search across all entries by title, description, tags; filter by category
- **❤️ Favorites** — Mark entries as favorites for quick access
- **📥 Data Export** — Export your entire collection as JSON or CSV
- **🕰️ Cosmic Timeline** — Chronological stream of all entries sorted by real event dates, with fade-scroll animations and month grouping
- **📊 Life Analytics & Insights** — Activity heatmap, per-category rating distributions, monthly activity chart, tag cloud, streak tracking, and behavioral insights (Redis-cached)
- **⚡ Redis Caching** — Category lists, dashboard stats, and analytics cached for instant lookups
- **📱 Responsive** — Full desktop sidebar + mobile bottom navigation

### 🎨 Design

- Deep space dark theme (`#0a0a0f` base)
- Neon accent palette: Cyan (`#00f0ff`), Magenta (`#ff00aa`), Purple (`#7c3aed`)
- Subtle star-field particle background
- Glassmorphism card panels with neon border glow on hover
- Typography: [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) (headings) + [Inter](https://fonts.google.com/specimen/Inter) (body)
- Smooth micro-animations and transitions throughout

---

## 🏗️ Tech Stack

| Layer          | Technology                                                                          | Purpose                                            |
| -------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------- |
| **Framework**  | [Next.js 16](https://nextjs.org/) (App Router)                                      | Full-stack React with serverless API routes        |
| **Database**   | [MongoDB Atlas](https://www.mongodb.com/atlas)                                      | Flexible document storage for diverse entry types  |
| **Cache**      | [Upstash Redis](https://upstash.com/)                                               | Serverless Redis for sub-millisecond lookups       |
| **Images**     | [Cloudinary](https://cloudinary.com/)                                               | Cloud image upload, storage, and auto-optimization |
| **Maps**       | [Leaflet](https://leafletjs.com/) + [OpenStreetMap](https://www.openstreetmap.org/) | Interactive map for geotagged entries              |
| **ORM**        | [Mongoose](https://mongoosejs.com/)                                                 | MongoDB schema validation and querying             |
| **Deployment** | [Vercel](https://vercel.com/)                                                       | Serverless hosting with edge functions             |

> All external services use **free tiers** — no credit card required for personal use.

---

## 📁 Project Structure

```
astral-codex/
├── app/                              # Next.js App Router
│   ├── page.js                       # Dashboard — stats, categories, recent entries
│   ├── layout.js                     # Root layout with sidebar + mobile nav
│   ├── globals.css                   # Complete cyberpunk-astronomy design system
│   ├── api/
│   │   ├── entries/route.js          # GET (list/search/filter) + POST (create)
│   │   ├── entries/[id]/route.js     # GET + PUT + DELETE single entry
│   │   ├── categories/route.js       # GET categories with entry counts (cached)
│   │   ├── stats/route.js            # GET dashboard statistics (cached)
│   │   ├── tags/route.js             # GET + POST tags
│   │   ├── upload/route.js           # POST image → Cloudinary
│   │   ├── export/route.js           # GET export as JSON or CSV
│   │   ├── timeline/route.js         # GET chronological entry stream
│   │   └── insights/route.js         # GET life analytics (Redis-cached, 10min TTL)
│   ├── category/[slug]/page.js       # Category view with filters + pagination
│   ├── entry/
│   │   ├── new/page.js               # Add new entry (dynamic form)
│   │   └── [id]/
│   │       ├── page.js               # Entry detail view
│   │       └── edit/page.js          # Edit entry
│   ├── search/page.js                # Global search with filters
│   ├── map/page.js                   # Leaflet map of geotagged entries
│   ├── timeline/page.js              # Cosmic Timeline with fade-scroll
│   └── insights/page.js              # Life Analytics & Insights dashboard
├── components/
│   ├── layout/
│   │   ├── Sidebar.js                # Desktop sidebar navigation
│   │   └── MobileNav.js              # Mobile bottom nav bar
│   ├── ui/
│   │   ├── StarRating.js             # Interactive/readonly star rating
│   │   ├── TagSelector.js            # Tag picker with autocomplete
│   │   ├── ImageUpload.js            # Drag-and-drop image upload
│   │   ├── EntryCard.js              # Entry card for grid views
│   │   └── Toast.js                  # Toast notification system
│   └── forms/
│       └── EntryForm.js              # Dynamic entry form (adapts per category)
├── models/
│   ├── Entry.js                      # Mongoose schema — polymorphic entry model
│   └── Tag.js                        # Mongoose schema — reusable tags
├── lib/
│   ├── mongodb.js                    # MongoDB connection singleton
│   ├── redis.js                      # Upstash Redis client + cache helpers
│   ├── cloudinary.js                 # Cloudinary upload/delete helpers
│   └── constants.js                  # Category definitions + metadata fields
└── .env.local.example                # Environment variables template
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** or **yarn**
- Free accounts on: [MongoDB Atlas](https://www.mongodb.com/atlas), [Upstash](https://upstash.com/), [Cloudinary](https://cloudinary.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/astral-codex.git
cd astral-codex
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your credentials:

```env
# MongoDB Atlas
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/astral-codex?retryWrites=true&w=majority

# Upstash Redis
UPSTASH_REDIS_REST_URL=https://<your-redis>.upstash.io
UPSTASH_REDIS_REST_TOKEN=<your-token>

# Cloudinary
CLOUDINARY_CLOUD_NAME=<your-cloud-name>
CLOUDINARY_API_KEY=<your-api-key>
CLOUDINARY_API_SECRET=<your-api-secret>

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Run the Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ☁️ Cloud Service Setup

<details>
<summary><strong>MongoDB Atlas (Database)</strong></summary>

1. Sign up at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a **free shared cluster** (M0 tier, 512MB)
3. Under **Database Access**, create a user with read/write permissions
4. Under **Network Access**, add `0.0.0.0/0` to whitelist all IPs (required for Vercel)
5. Click **Connect** → **Drivers** → copy the connection string
6. Replace `<password>` with your database user's password
</details>

<details>
<summary><strong>Upstash Redis (Cache)</strong></summary>

1. Sign up at [upstash.com](https://upstash.com)
2. Create a new **Redis database** (free tier = 10K commands/day)
3. From the dashboard, copy the **REST URL** and **REST Token**
4. Paste into your `.env.local`
</details>

<details>
<summary><strong>Cloudinary (Image Hosting)</strong></summary>

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. From the Cloudinary dashboard, copy:
   - **Cloud Name**
   - **API Key**
   - **API Secret**
3. Paste into your `.env.local`
</details>

---

## 🌐 Deployment (Vercel)

### Option A: Via Vercel Dashboard

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → **Import Project** → select your repo
3. Under **Environment Variables**, add all 7 variables from `.env.local`
4. Click **Deploy** — done!

### Option B: Via CLI

```bash
npm i -g vercel
vercel
```

Follow the prompts and add env variables when asked.

---

## 📡 API Reference

| Method   | Endpoint                       | Description                                                                                               |
| -------- | ------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `GET`    | `/api/entries`                 | List entries (supports `?category`, `?search`, `?tag`, `?sort`, `?order`, `?page`, `?limit`, `?favorite`) |
| `POST`   | `/api/entries`                 | Create a new entry (JSON body)                                                                            |
| `GET`    | `/api/entries/:id`             | Get a single entry by ID                                                                                  |
| `PUT`    | `/api/entries/:id`             | Update an entry                                                                                           |
| `DELETE` | `/api/entries/:id`             | Delete an entry (also removes Cloudinary images)                                                          |
| `GET`    | `/api/categories`              | List categories with entry counts (Redis-cached, 5min TTL)                                                |
| `GET`    | `/api/stats`                   | Dashboard statistics (Redis-cached, 5min TTL)                                                             |
| `GET`    | `/api/tags`                    | List all tags                                                                                             |
| `POST`   | `/api/tags`                    | Create a new tag                                                                                          |
| `POST`   | `/api/upload`                  | Upload an image (multipart FormData)                                                                      |
| `GET`    | `/api/export?format=json\|csv` | Export all entries as JSON or CSV                                                                         |
| `GET`    | `/api/timeline`                | Chronological entry stream (supports `?category`, `?tag`, `?page`, `?limit`)                              |
| `GET`    | `/api/insights`                | Life analytics and behavioral insights (Redis-cached, 10min TTL)                                          |

---

## 🗄️ Database Schema

### Entry Model (Polymorphic)

```javascript
{
  title: String,                // "Sushi Paradise"
  category: String,             // "restaurants" | "movies" | "books" | ...
  description: String,          // Your thoughts and opinions
  rating: Number,               // 0–5 stars
  tags: [String],               // ["japanese", "date-night"]
  images: [{ url, publicId }],  // Cloudinary image references
  location: { name, lat, lng }, // Geolocation (restaurants/places)
  metadata: {                   // Category-specific fields
    // Restaurants: cuisine, price_range, visited_on
    // Movies: director, genre, year, watched_on
    // Books: author, genre, pages, read_on
    // Sports: activity_type, duration, calories, activity_date
    // Places: country, city, trip_type, visited_on
    // Songs: artist, album, genre
  },
  isFavorite: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Indexes

- **Text index** on `title`, `description`, `tags` for full-text search
- **Compound index** on `category` + `createdAt` for efficient category queries
- **Index** on `isFavorite` + `createdAt` for favorites view

---

## ⚡ Redis Caching Strategy

| Cache Key         | Data                                              | TTL    | Invalidation           |
| ----------------- | ------------------------------------------------- | ------ | ---------------------- |
| `categories:list` | Category names + entry counts                     | 5 min  | On entry create/delete |
| `dashboard:stats` | Total entries, avg ratings, recent entries        | 5 min  | On any entry mutation  |
| `insights:all`    | Heatmap, rating distributions, streaks, tag cloud | 10 min | On any entry mutation  |

Redis gracefully degrades — if Upstash is not configured, the app works normally (just slower on repeated requests).

---

## 🗺️ Pages Overview

| Page             | Route             | Description                                                                              |
| ---------------- | ----------------- | ---------------------------------------------------------------------------------------- |
| **Dashboard**    | `/`               | Overview with stats cards, category grid, recent entries, top tags, export               |
| **Category**     | `/category/:slug` | Filtered list of entries with sort, favorites toggle, pagination                         |
| **Entry Detail** | `/entry/:id`      | Full entry view with images, metadata, tags, favorite toggle, edit/delete                |
| **New Entry**    | `/entry/new`      | Dynamic form that adapts fields based on selected category                               |
| **Edit Entry**   | `/entry/:id/edit` | Pre-filled form to update an existing entry                                              |
| **Search**       | `/search`         | Global search with text, category, tag, and sort filters                                 |
| **Map**          | `/map`            | Leaflet map with all geotagged entries on a dark CartoDB tile layer                      |
| **Timeline**     | `/timeline`       | Chronological stream with fade-scroll animations, grouped by month, sorted by event date |
| **Insights**     | `/insights`       | Life analytics dashboard with heatmap, rating charts, monthly activity, tag cloud        |

---

## 🔮 Roadmap

- [ ] YouTube playlist integration (import song library)
- [ ] Custom user-defined categories
- [ ] Data import (JSON/CSV)
- [ ] Dark/light theme toggle
- [ ] PWA support (offline + installable)
- [ ] Social sharing for entries
- [x] ~~Analytics dashboard (trends over time)~~ → Shipped as Life Analytics & Insights

---

## 📄 License

This is a personal project. Feel free to fork and adapt for your own use.

---

<p align="center">
  Built with ✦ by <strong>Aarnav</strong>
</p>

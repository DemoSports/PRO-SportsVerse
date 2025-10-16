# SportsVerse PRO™ v3.5
*Next-Generation Sports Performance Tracking Platform*

[![Version](https://img.shields.io/badge/version-3.5.0-blue.svg)](https://github.com/user/sportsverse)
[![TypeScript](https://img.shields.io/badge/typescript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14.0+-black.svg)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green.svg)](https://supabase.com/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

**SportsVerse PRO™** is a comprehensive sports performance tracking platform powered by SmartSticker™ IoT sensors, AI analytics, and real-time broadcast integration. Built for professional athletes, coaches, and sports organizations.

## 🚀 Features

### 📊 Performance Analytics
- **Real-time telemetry** from SmartSticker™ IoT sensors
- **AI-powered XP scoring** using OpenAI GPT models
- **Live performance dashboards** with interactive charts
- **Historical data analysis** and trend tracking

### 📺 Live Broadcasting
- **TVU Network integration** for professional streaming
- **Real-time telemetry overlay** on live broadcasts
- **Interactive viewer experience** with live data
- **Multi-stream management** and scheduling

### 🏪 SmartSticker™ Marketplace
- **IoT sensor sales** and equipment marketplace
- **Digital NFT collectibles** for achievements
- **Subscription-based analytics** packages
- **Secure payment processing** simulation

### 🏛️ DAO Governance
- **Community-driven decision making**
- **Proposal creation and voting system**
- **Transparent governance process**
- **Stakeholder participation tracking**

### ⚡ Real-time Features
- **WebSocket live updates** across all platforms
- **Instant notifications** for performance milestones
- **Live leaderboards** and rankings
- **Real-time sensor status monitoring**

## 🛠️ Technology Stack

### Frontend
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** with custom sports theme
- **Recharts** for data visualization
- **WebSocket client** for real-time updates

### Backend
- **Node.js + Express** API routes
- **Supabase PostgreSQL** database
- **WebSocket server** for live communication
- **OpenAI API** for AI analytics
- **Zod** for input validation

### DevOps
- **Vercel** for frontend hosting
- **GitHub** for version control and CI/CD
- **Supabase** for database hosting
- **Docker** support (optional)

## 📋 Prerequisites

- **Node.js** 18.0 or higher
- **npm** or **yarn** package manager
- **Supabase** account and project
- **OpenAI** API key (optional, has fallback)
- **Git** for version control

## 🔧 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/sportsverse-pro.git
cd sportsverse-pro
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# OpenAI Configuration (optional)
OPENAI_API_KEY=your_openai_api_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
PORT=3000
WS_PORT=3001
```

### 4. Database Setup
```bash
# Apply database schema and seed data
npm run db:reset
```

### 5. Start Development Server
```bash
# Terminal 1: Start Next.js application
npm run dev

# Terminal 2: Start sensor simulation
npm run simulate
```

## 🌐 Deployment

### Vercel Deployment (Recommended)

1. **Connect GitHub Repository**
   ```bash
   # Push to GitHub
   git remote add origin https://github.com/your-username/sportsverse-pro.git
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Visit [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Configure environment variables
   - Deploy automatically

3. **Configure Environment Variables in Vercel**
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY`
   - `NEXT_PUBLIC_APP_URL` (your Vercel domain)

### Supabase Setup

1. **Create Supabase Project**
   - Visit [supabase.com](https://supabase.com)
   - Create new project
   - Note your project URL and API keys

2. **Apply Database Schema**
   ```bash
   # Using Supabase CLI (recommended)
   supabase db push

   # Or run SQL files manually in Supabase dashboard
   # 1. Copy sql/schema.sql to SQL Editor
   # 2. Copy sql/seed.sql to SQL Editor
   ```

3. **Configure Authentication**
   - Enable Email authentication
   - Configure RLS policies (included in schema)

## 📡 API Documentation

### Core Endpoints

#### Players Management
```typescript
GET    /api/players              // List all players
POST   /api/players              // Create new player
GET    /api/players/[id]         // Get player details
PATCH  /api/players/[id]         // Update player
DELETE /api/players/[id]         // Delete player
```

#### Telemetry Data
```typescript
GET    /api/telemetry            // Get telemetry data
POST   /api/telemetry            // Submit sensor data
GET    /api/telemetry/recent     // Recent telemetry
POST   /api/telemetry/[id]/verify // Verify data point
```

#### AI & Analytics
```typescript
POST   /api/ai-xp                // Generate AI XP analysis
GET    /api/xp/recent            // Recent XP awards
```

#### DAO Governance
```typescript
GET    /api/dao/proposals        // List proposals
POST   /api/dao/proposals        // Create proposal
POST   /api/dao/vote             // Cast vote
GET    /api/dao/votes            // Get user votes
```

#### Shop & Commerce
```typescript
GET    /api/shop/items           // List shop items
POST   /api/shop/purchase        // Purchase item
GET    /api/shop/orders          // User orders
```

#### Broadcasting
```typescript
GET    /api/broadcast/streams    // List streams
GET    /api/smart-stickers       // Sensor status
```

### WebSocket Events

Connect to `ws://localhost:3001` for real-time updates:

```typescript
// Subscription message
{
  "type": "subscribe",
  "playerId": "player-uuid",
  "userId": "user-uuid"
}

// Telemetry update
{
  "type": "telemetry",
  "player_id": "player-uuid",
  "data": { /* telemetry object */ },
  "timestamp": "2025-10-16T05:59:10Z"
}

// XP award notification
{
  "type": "xp",
  "player_id": "player-uuid",
  "data": { /* xp history object */ },
  "timestamp": "2025-10-16T05:59:10Z"
}
```

## 🎮 SmartSticker™ Sensor Simulation

### Starting the Simulator
```bash
npm run simulate
```

### Simulator Features
- **3 simulated players** with different positions
- **Realistic telemetry data** based on sports science
- **Automatic battery drain** and sensor management
- **Performance-based XP generation**
- **Configurable intervals** (3-7 seconds)

### Simulator Commands
```bash
npm run simulate start   # Start simulation
npm run simulate status  # Check status
npm run simulate stop    # Stop simulation
```

### Sample Telemetry Data
```json
{
  "player_id": "223e4567-e89b-12d3-a456-426614174020",
  "timestamp": "2025-10-16T05:59:10Z",
  "speed": 24.5,
  "distance": 6.8,
  "impact": 11,
  "battery": 87,
  "heart_rate": 165,
  "temperature": 36.8,
  "location": { "x": 45.2, "y": 23.1 }
}
```

## 🗄️ Database Schema

### Core Tables
- **users** - User accounts and profiles
- **clubs** - Sports organizations
- **players** - Athlete profiles and stats
- **telemetry** - Sensor data records
- **xp_history** - Performance scoring history
- **smart_stickers** - IoT device management
- **dao_proposals** - Governance proposals
- **dao_votes** - Community voting records
- **shop_items** - Marketplace inventory
- **shop_orders** - Purchase transactions
- **broadcast_streams** - Live streaming data

### Key Features
- **Row Level Security (RLS)** for data protection
- **Database functions** for XP calculations
- **Triggers** for automatic vote counting
- **Indexes** for performance optimization
- **JSON support** for flexible data storage

## 🧪 Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
npm run simulate     # Start sensor simulation
npm run db:reset     # Reset database with seed data
npm run db:seed      # Seed database only
```

### Project Structure
```
SportsVerse-Production/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Landing page
│   ├── dashboard/         # Performance dashboard
│   ├── broadcast/         # Live streaming
│   ├── shop/             # Marketplace
│   ├── dao/              # Governance
│   ├── admin/            # Admin panel
│   └── api/              # API routes
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── Navbar.tsx        # Navigation
│   ├── PlayerCard.tsx    # Player display
│   ├── Leaderboard.tsx   # Rankings
│   └── LiveOverlay.tsx   # Broadcast overlay
├── lib/                  # Utility libraries
│   ├── supabase.ts       # Database client
│   ├── openai.ts         # AI integration
│   ├── websocket.ts      # Real-time server
│   └── utils.ts          # Helper functions
├── server/               # Backend services
│   └── sensorSimulator.ts # IoT simulation
├── sql/                  # Database files
│   ├── schema.sql        # Database schema
│   └── seed.sql          # Sample data
├── scripts/              # Management scripts
└── types/                # TypeScript definitions
```

### Code Style
- **TypeScript** for all new code
- **ESLint** for code quality
- **Prettier** for formatting
- **Conventional Commits** for git messages

## 🔒 Security

### Authentication
- **Supabase Auth** with email/magic link
- **Row Level Security** for data access
- **JWT tokens** for API authentication
- **Environment variable** protection

### Data Protection
- **Input validation** with Zod schemas
- **SQL injection** prevention
- **XSS protection** built-in
- **CORS configuration** for API security

## 🎯 Production Checklist

- [ ] Environment variables configured
- [ ] Database schema applied
- [ ] SSL certificates installed
- [ ] CDN configured for assets
- [ ] Error monitoring setup
- [ ] Performance monitoring active
- [ ] Backup strategy implemented
- [ ] Domain configured
- [ ] Analytics tracking setup

## 🐛 Troubleshooting

### Common Issues

**Database Connection Failed**
```bash
# Check environment variables
echo $NEXT_PUBLIC_SUPABASE_URL
echo $SUPABASE_SERVICE_ROLE_KEY

# Test connection
npm run db:reset
```

**WebSocket Connection Error**
```bash
# Check if port 3001 is available
lsof -i :3001

# Update WS_PORT in environment
export WS_PORT=3002
```

**Sensor Simulation Not Working**
```bash
# Check API endpoint
curl -X GET http://localhost:3000/api/players

# Verify telemetry endpoint
curl -X POST http://localhost:3000/api/telemetry \
  -H "Content-Type: application/json" \
  -d '{"player_id":"test","timestamp":"2025-01-01T00:00:00Z","speed":10,"distance":1,"impact":5,"battery":90}'
```

## 📈 Performance Optimization

### Frontend
- **Next.js optimizations** (SSR, ISR, Image optimization)
- **Code splitting** with dynamic imports
- **Bundle analysis** with webpack-bundle-analyzer
- **CDN delivery** via Vercel Edge Network

### Backend
- **Database indexing** for fast queries
- **Connection pooling** with Supabase
- **Caching strategies** for static data
- **WebSocket optimization** for real-time features

### Monitoring
- **Vercel Analytics** for performance metrics
- **Supabase Dashboard** for database monitoring
- **OpenAI usage tracking** for API costs
- **Error logging** with built-in Next.js reporting

## 🤝 Contributing

1. **Fork the repository**
2. **Create feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit changes** (`git commit -m 'Add amazing feature'`)
4. **Push to branch** (`git push origin feature/amazing-feature`)
5. **Open Pull Request**

### Development Guidelines
- Follow TypeScript best practices
- Write tests for new features
- Update documentation
- Follow conventional commit format
- Ensure all checks pass

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js Team** for the excellent React framework
- **Supabase** for the database and authentication platform
- **OpenAI** for AI-powered analytics
- **Vercel** for hosting and deployment platform
- **Tailwind CSS** for the utility-first CSS framework

## 📞 Support

- **Documentation**: [GitHub Wiki](https://github.com/your-username/sportsverse-pro/wiki)
- **Issues**: [GitHub Issues](https://github.com/your-username/sportsverse-pro/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/sportsverse-pro/discussions)
- **Email**: support@sportsverse.com

## 🗺️ Roadmap

### v3.6 (Q1 2025)
- [ ] Mobile app development (React Native)
- [ ] Advanced AI coaching recommendations
- [ ] Multi-sport support expansion
- [ ] Enhanced video analysis integration

### v4.0 (Q2 2025)
- [ ] Blockchain integration for NFTs
- [ ] Advanced statistics and ML models
- [ ] Third-party API integrations
- [ ] Enterprise features and scaling

---

**Built with ❤️ by MiniMax Agent**

*Transforming sports performance through technology*
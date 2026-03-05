# Heritage AR - Integrated Full-Stack Application

A comprehensive Heritage Augmented Reality application that combines a React frontend with a Node.js backend and integrated AR/3D model viewing capabilities.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend/sih(backend)
npm install
```

### 2. Start the Application
```bash
# Terminal 1: Start backend
cd backend/sih(backend)
npm run dev

# Terminal 2: Start frontend 
npm run dev
```

### 3. Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

## ✨ Features

- **🏛️ 3D Heritage Models**: Interactive 3D models of Indian heritage sites
- **🥽 AR Viewing**: WebXR-powered augmented reality experiences
- **📱 Responsive Design**: Works on desktop and mobile devices
- **🔄 Real-time Integration**: Backend-frontend data synchronization
- **💾 Offline Support**: Service worker caching for models and assets
- **⚡ Performance Optimized**: Lazy loading and efficient caching
- **🗄️ Database Integration**: SQLite/PostgreSQL support with Sequelize
- **🔐 Authentication Ready**: JWT-based user authentication system

## 🎮 Usage

1. **Home Page**: View integrated 3D models
2. **AR Page**: Click "Enter AR" for full AR experience 
3. **Model Selection**: Use models panel to switch between heritage sites
4. **AR Mode**: Click "🥽 Enter AR" for augmented reality viewing

## 🧪 Testing

```bash
# Run integration tests
node test-integration.js

# Test API endpoints
curl http://localhost:5000/health
curl http://localhost:5000/api/integrations/models
```

## 📦 Sample Data

The application includes sample heritage models:
- **Konark Sun Temple**: 13th-century Kalinga architecture
- **Taj Mahal**: Mughal mausoleum and UNESCO site
- **Red Fort Delhi**: Historic Mughal fortress

## 🔧 API Integration

The frontend connects to backend via integrated API client:

```javascript
import { api } from './src/utils/api.js';

// Get heritage models
const models = await api.getModels();

// Use in React components
import { useHeritageModels } from './src/hooks/useHeritageModels';
```

## 🏗️ Architecture

- **Frontend**: React 19 + Three.js + WebXR
- **Backend**: Node.js + Express + Sequelize
- **Integration**: Service Workers + AR Viewer
- **Database**: SQLite (dev) / PostgreSQL (prod)

**Built for Smart India Hackathon 2024** 🇮🇳

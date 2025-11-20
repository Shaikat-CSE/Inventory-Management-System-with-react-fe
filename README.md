# PrimeX ERP Inventory Management System - Frontend

A modern React-based frontend for the PrimeX ERP Inventory Management System with multi-tenant support, real-time inventory tracking, and comprehensive store management.

## 🚀 Features

- **Multi-Store Support**: Users can manage multiple stores with easy switching
- **Real-time Inventory**: Live inventory tracking and management
- **Barcode Scanning**: Integrated barcode scanning for quick product lookup
- **Responsive Design**: Mobile-friendly interface built with Material-UI
- **JWT Authentication**: Secure token-based authentication
- **Store Selection**: Intuitive store selection interface
- **Analytics Dashboard**: Comprehensive inventory analytics and reporting
- **Purchase Orders**: Complete purchase order management
- **Supplier Management**: Supplier database and management
- **Stock Movements**: Real-time stock movement tracking

## 🛠️ Technology Stack

- **React 18**: Frontend framework
- **TypeScript**: Type-safe JavaScript
- **Vite**: Fast build tool and dev server
- **Material-UI (MUI)**: Component library
- **React Router**: Client-side routing
- **Axios**: HTTP client for API calls
- **React Context**: State management
- **Local Storage**: Data persistence

## 📋 Prerequisites

- Node.js 18 or higher
- npm or yarn package manager
- Backend API running (see backend README)

## 🔧 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd frontend
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
```

### 3. Environment Configuration
```bash
# Copy the example environment file
cp .env.example .env

# Edit the .env file with your configuration
nano .env
```

### 4. Start Development Server
```bash
npm run dev
# or
yarn dev
```

The application will be available at `http://localhost:3000`

## ⚙️ Environment Variables

Create a `.env` file in the frontend directory:

```env
# API Configuration
VITE_API_URL=http://localhost:8000/api

# App Configuration
VITE_APP_NAME=Inventory Management System
VITE_APP_VERSION=1.0.0

# Development Settings
VITE_DEV_MODE=true
VITE_DEBUG=true

# Build Settings
VITE_BUILD_TARGET=production
```

## 🏗️ Project Structure

```
frontend/
├── public/                    # Static assets
├── src/
│   ├── components/           # Reusable components
│   │   ├── Navigation.tsx    # Main navigation
│   │   ├── ProtectedRoute.tsx # Route protection
│   │   └── ...
│   ├── contexts/             # React contexts
│   │   ├── AuthContext.tsx   # Authentication context
│   │   └── StoreContext.tsx  # Store selection context
│   ├── pages/                # Page components
│   │   ├── Login.tsx         # Login page
│   │   ├── Dashboard.tsx     # Main dashboard
│   │   ├── BusinessSelector.tsx # Store selection
│   │   └── ...
│   ├── services/             # API services
│   │   └── api.ts            # API client
│   ├── types/                # TypeScript type definitions
│   ├── utils/                # Utility functions
│   ├── App.tsx               # Main app component
│   └── main.tsx              # Entry point
├── package.json              # Dependencies and scripts
├── vite.config.ts            # Vite configuration
├── tsconfig.json             # TypeScript configuration
└── .env.example              # Environment variables template
```

## 🔐 Authentication Flow

1. **Login**: User enters credentials
2. **Token Storage**: JWT tokens stored in localStorage
3. **Store Selection**: User selects active store
4. **API Calls**: All requests include store ID header
5. **Auto-refresh**: Tokens automatically refreshed

## 🏪 Multi-Store Management

- **Store Selection**: Users can switch between assigned stores
- **Store Context**: Global store state management
- **Header-based**: Store ID sent in X-Store-ID header
- **Admin Access**: Admins can access all stores
- **User Access**: Regular users see only assigned stores

## 📱 Key Pages

### Dashboard
- Overview of inventory status
- Quick stats and metrics
- Recent activities

### Products
- Product listing and management
- Add/edit/delete products
- Barcode generation and scanning

### Categories
- Category management
- Hierarchical category structure

### Stock Management
- Stock movement tracking
- Low stock alerts
- Stock value analytics

### Store Management
- Store selection interface
- Store information display

## 🚀 Build and Deployment

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Linting
```bash
npm run lint
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## 🌐 API Integration

The frontend communicates with the backend through:
- **Base URL**: Configurable via `VITE_API_URL`
- **Authentication**: JWT tokens in Authorization header
- **Store Selection**: X-Store-ID header for multi-tenancy
- **Error Handling**: Centralized error handling and user feedback

## 🎨 UI Components

Built with Material-UI components:
- **AppBar**: Top navigation bar
- **Drawer**: Side navigation drawer
- **Cards**: Content containers
- **Tables**: Data display
- **Forms**: Input forms and validation
- **Dialogs**: Modal dialogs
- **Snackbars**: Notifications

## 🧪 Testing

```bash
# Run tests (if configured)
npm run test

# Run tests in watch mode
npm run test:watch
```

## 🚀 Deployment

### Static Hosting
1. Build the project: `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure environment variables in your hosting platform

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test your changes
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please contact the development team or create an issue in the repository.

## 🔄 Changelog

### Version 1.0.0
- Initial release
- Multi-store support
- JWT authentication
- Inventory management interface
- Barcode scanning
- Analytics dashboard
- Responsive design
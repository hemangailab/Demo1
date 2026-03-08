# Market Intelligence Dashboard

## Overview

A stock market technical analysis dashboard that displays real-time ratings and bias analysis for tracked securities. The application fetches price data from Yahoo Finance, calculates technical indicators (EMA, RSI, MACD, ADX), and presents daily/weekly/monthly ratings with sparkline visualizations. Users can add stocks to track, filter by rating or price range, and view upside/downside potential relative to 52-week highs/lows.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state with 60-second auto-refresh intervals
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming (light/dark mode support)
- **Charts**: Recharts for sparkline visualizations
- **Build Tool**: Vite with path aliases (@/, @shared/, @assets/)

### Backend Architecture
- **Framework**: Express 5 on Node.js with TypeScript
- **API Design**: RESTful endpoints defined in shared/routes.ts with Zod validation
- **Data Fetching**: yahoo-finance2 library for real-time stock data
- **Technical Analysis**: Custom implementations of EMA, RSI, MACD, ADX indicators ported from Google Apps Script

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema**: Single `stocks` table storing symbol and creation timestamp
- **Migrations**: Drizzle Kit for schema management (`db:push` command)

### Authentication
- **Type**: Simple client-side authentication stored in localStorage
- **Credentials**: Hardcoded admin/admin321 (for demo purposes only)
- **Protection**: Route-level protection using ProtectedRoute component

### API Structure
Three endpoints defined in shared/routes.ts:
- `GET /api/stocks` - List all stocks with calculated technical analysis
- `POST /api/stocks` - Add new stock symbol (validates against Yahoo Finance)
- `DELETE /api/stocks/:id` - Remove stock from tracking

### Key Design Patterns
- **Shared Types**: TypeScript interfaces shared between client/server via @shared alias
- **API Contract**: Zod schemas define request/response shapes for type safety
- **Technical Rating System**: Scores from -3 to +3 based on EMA trend, RSI regime, MACD signals, ADX momentum, and candle bias

## External Dependencies

### Third-Party Services
- **Yahoo Finance**: Stock price data and historical quotes via yahoo-finance2 npm package

### Database
- **PostgreSQL**: Required for stock persistence (DATABASE_URL environment variable)
- **connect-pg-simple**: Session storage (available but not actively used with current auth)

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit`: Database ORM and migration tooling
- `yahoo-finance2`: Financial data API wrapper
- `@tanstack/react-query`: Async state management
- `zod` / `drizzle-zod`: Schema validation
- `recharts`: Chart library for sparklines
- Full shadcn/ui component suite via Radix UI primitives
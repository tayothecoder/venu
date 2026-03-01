# Venu

Restaurant intelligence and seating management platform. Built for hotel F&B operations - handles table management, guest seating, POS ordering, kitchen displays, bar queues, and booking management in a single interface.

Originally developed for Quarter House at Hilton TECA Aberdeen as a final year project.

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Prisma ORM with SQLite
- NextAuth.js for authentication

## Features

- **Seating management** - real-time table grid with status tracking (available, occupied, reserved, blocked)
- **POS / ordering** - per-table order sessions, item management, kitchen send workflow
- **Kitchen display** - live view of incoming orders for kitchen staff
- **Bar display** - drink orders queue
- **Booking system** - reservation management with time slots, dietary notes, guest counts
- **Guest profiles** - PMS integration for hotel resident lookup, room charging
- **Multi-tenant** - supports multiple venues/restaurants under one deployment
- **Role-based access** - host, manager, admin roles with appropriate permissions
- **Floor plan** - visual table layout editor
- **Dashboard** - daily stats, upcoming bookings, active covers
- **Branding** - per-venue color theming and logo customization

## Getting Started

```bash
# install dependencies
npm install

# set up the database
cp .env.example .env
npx prisma db push
npx prisma db seed

# run dev server
npm run dev
```

Create a `.env` file with:

```
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"
```

The seed script creates demo venues with sample data. Check the seed output for login credentials.

## Project Structure

```
src/
  app/
    (app)/        # main app routes (dashboard, seating, settings)
    admin/        # super admin panel
    host/         # host-facing pages (POS, walk-ins, till)
    bar/          # bar display
    kitchen/      # kitchen display
    book/[slug]/  # public booking page
    api/          # API routes
  components/     # shared UI components
  lib/            # utilities, auth config, prisma client
prisma/
  schema.prisma   # database schema
  seed.ts         # demo data seeder
```

## License

MIT


🛍️ JR-ECOMMERCE-PLATFORM
A production-ready, mobile-first e-commerce platform engineered for the Kenyan retail market — built to modernize retail operations through secure, efficient, and scalable digital storefronts.

<img alt="Next.js 15" src="https://img.shields.io/badge/Next.js-15-black?logo=next.js&logoColor=white"> <img alt="Prisma" src="https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white"> <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white"> <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white"> <img alt="M-Pesa" src="https://img.shields.io/badge/M--Pesa-Daraja-brightgreen"> <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white">
📖 Overview
The JR-ECOMMERCE-PLATFORM is a full-stack, mobile-first e-commerce solution built for the realities of Kenyan retail: low-bandwidth browsing and M-Pesa as the dominant payment rail.

It pairs a modern Next.js 15 App Router frontend with a type-safe Prisma/PostgreSQL data layer, an asynchronous STK Push payment pipeline with idempotent callback handling, and a custom headless CMS that lets non-technical administrators manage catalogs, stock, and storefront content without touching code. The platform is fully typed with strict TypeScript and verified on every push via GitHub Actions.

✨ Key Features
Mobile-First Storefront: Responsive UI optimized for low-bandwidth networks, featuring a product catalog, variants, categories, search, filtering, cart, and streamlined checkout.

Asynchronous M-Pesa Payment Pipeline: Safaricom Daraja STK Push integration that initiates prompts and processes asynchronous payment callbacks idempotently to prevent duplicate order fulfillment.

Custom Headless CMS: Enables store administrators to upload product catalogs in bulk, manage stock thresholds, and update storefront banners without code changes.

Administrative Inventory Dashboard: A unified admin panel for bulk product/media uploads, order management, and stock-threshold alerts.

Type-Safe Data Layer: Prisma ORM with PostgreSQL schemas enforcing referential integrity across products, variants, orders, and customer records.

Automated CI/CD Verification: Configured with GitHub Actions to run strict TypeScript type-checking (tsc --noEmit) and production build verification on every push.

🛠️ Tech Stack
Frontend:

Framework: Next.js 15 (App Router), React

Language: TypeScript (strict mode)

Styling: Tailwind CSS

UI/Icons: Lucide React

Backend & Database:

Runtime: Node.js

Database: PostgreSQL 16

ORM: Prisma

Payments: Safaricom M-Pesa Daraja (STK Push)

CI/CD: GitHub Actions

Package Manager: npm

🏗️ Architecture & Project Structure
The application follows a Next.js 15 App Router layout, with API routes acting as the backend, Prisma as the type-safe data layer, and the M-Pesa Daraja callback as the async payment webhook.

text
jr-ecommerce/
├── app/                      # Next.js 15 App Router
│   ├── (store)/              # Storefront routes
│   ├── (admin)/              # Admin dashboard routes
│   ├── api/
│   │   ├── mpesa/
│   │   │   ├── stkpush/      # Initiate STK Push
│   │   │   └── callback/     # Async Daraja callback webhook
│   │   ├── products/         # Catalog endpoints
│   │   ├── orders/           # Order endpoints
│   │   └── admin/            # CMS / bulk upload endpoints
│   └── layout.tsx
├── components/               # Reusable UI components
├── lib/
│   ├── prisma.ts             # Prisma client singleton
│   ├── mpesa.ts              # Daraja client & helpers
│   └── auth.ts               # Auth helpers
├── prisma/
│   ├── schema.prisma         # Data model
│   └── seed.ts               # Seed data
├── public/                   # Static assets
├── .env.example              # Environment template
├── next.config.mjs
├── tsconfig.json
└── package.json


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

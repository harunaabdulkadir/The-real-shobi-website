
# Shobi Building Materials Website

The official website for Shobi Building Materials, a timber and building materials supplier in Gombe, Gombe State, Nigeria.

## Website features

- Public product catalogue.
- Product categories and individual product pages.
- Business gallery.
- WhatsApp enquiries and bulk supply enquiries.
- Private administrator dashboard.
- Product, category, gallery and WhatsApp contact management.
- Responsive design for mobile phones, tablets and computers.
- SEO metadata, sitemap and robots.txt.

## Technology

- Next.js 15
- React 19
- TypeScript
- Supabase
- Tailwind-free custom CSS

## Getting started

Install dependencies:

```bash
npm install
```

Create your local environment file:

```bash
cp .env.example .env.local
```

Configure these variables in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Never expose your Supabase service-role key in frontend code or public environment variables.

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## Deployment

The initial deployment target is Cloudflare Workers using the OpenNext adapter, subject to compatibility and free-plan verification.

## Business information

**Business:** Shobi Building Materials
**Location:** Gombe, Gombe State, Nigeria
**Tagline:** Quality Products. Reliable Service.

## Project scope

This website is a public product showcase. It does not provide online payments, public product prices, stock quantities, or a shopping cart. It is independent of the internal Shobi Flutter management application.

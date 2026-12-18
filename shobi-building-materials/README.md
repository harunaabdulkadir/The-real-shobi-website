# Shobi Building Materials Website

A catalogue/showcase website for Shobi Building Materials. This project is deliberately separate from Shobi's internal business management, inventory, POS, accounting and operational customer records.

## Run in GitHub Codespaces

1. Create a GitHub repository and open it in Codespaces.
2. Upload this ZIP into the Codespaces workspace and extract it.
3. In the terminal, enter the extracted project folder.
4. Run:

```bash
npm install && npm run dev
```

5. Open the forwarded port 3000 when Codespaces offers it.

Node.js is already available in a standard GitHub Codespace. No local installation is needed on your desktop.

## Connect Supabase

1. Create a new Supabase project used only for this website.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Supabase, create your administrator account under Authentication > Users.
4. In SQL Editor, grant that account the site-admin flag (replace the email):

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"site_admin": true}'::jsonb
where email = 'YOUR-ADMIN-EMAIL';
```

5. In the project root, copy `.env.example` to `.env.local`.
6. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` using the Supabase project URL and publishable/anon key. Never put a service-role key in a `NEXT_PUBLIC_` variable or in frontend code.
7. Restart the development server.

The admin page is `/admin`. It currently supports administrator login, adding products by image URL, publishing/unpublishing and deleting products. The SQL policies restrict write operations to the explicitly flagged site-admin user.

## Important current scope and limitations

- The package is a working starter foundation, not a finished production deployment.
- Product/category/gallery data lives in the separate website Supabase project only.
- The admin currently includes basic product CRUD. Category and gallery editing/upload interfaces are the next implementation step; the database tables and secure policies are already included.
- Product image URL can be a public image URL. Supabase Storage bucket and policies are prepared for later in-dashboard image uploads.
- There are no prices, stock quantities, payment processing, POS links, business management functions or internal customer records.
- The enquiry action is intended to use WhatsApp. Add the verified business number in `src/lib/site.ts`.
- The homepage contains illustrative sample photography. Replace it with photos Shobi owns or has permission to use before public launch.
- Contact details and exact address are intentionally blank until confirmed by the owner.
- Do not enter private or sensitive business information in the website database.

## Deployment

First test locally in Codespaces. When ready, connect the GitHub repository to Cloudflare Pages/Workers or another suitable host. The exact deployment configuration should be selected after verifying the final Next.js runtime and hosting requirements. Do not publish until the Supabase environment variables, admin account, domain, content, privacy notice and security policies have been checked.

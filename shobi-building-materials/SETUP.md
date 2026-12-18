# Step-by-step setup

## A. Upload and extract in Codespaces
Upload the ZIP into your GitHub Codespace file explorer. In the terminal, run `unzip shobi-building-materials.zip` (adjust the filename if GitHub renamed it), then `cd shobi-building-materials`.

## B. Start the project
Run `npm install && npm run dev`. Open port 3000 in the Ports tab or the popup.

## C. Supabase
Create a separate Supabase project for the public website. Run `supabase/schema.sql` in SQL Editor. Create an Auth user, then grant `site_admin` using the SQL in README.md. Copy the project URL and publishable/anon key to `.env.local`, then restart the dev server.

## D. First tests
- Visit `/` and check the responsive homepage.
- Visit `/products`.
- Visit `/admin`, sign in and create a sample product.
- Check the public catalogue and product details.
- Try signing out and verify admin actions are no longer available.

## E. Before launch
Replace sample imagery, add verified business contact information, add your real product catalogue, check mobile layout, test RLS policies and review hosting requirements. Never add Supabase service-role credentials to the browser app.

# Mester Stationary Admin

React + Vite admin UI. It can edit services, forms and fields, categories, website content, resources, and settings. Sign in with the Admin access key configured on the API server. Edits are staged in this browser; **Publish to Customer** sends the complete config to the server, which commits it to the Customer repository and triggers the GitHub Pages deployment.

Run `npm install` and start the Admin app first with `npm run dev` (Vite's default port is 5173). Then start the Customer app; it will use port 5174 by default. During development, the Admin UI reads public config files from `http://localhost:5174/config/`. In production, it reads `/config/` from the current site origin. Override either default with `VITE_CUSTOMER_CONFIG_URL` when the Customer config is hosted elsewhere.

The dashboard uses `https://serve-i09s.onrender.com` as its API by default. Override its base URL with `VITE_API_URL` when building the app. The Admin access key is held in memory only and is never saved in browser storage. Drafts remain local until explicitly published. Publishing requires server-side `ADMIN_API_TOKEN` and `GITHUB_TOKEN` configuration; see the Server setup documentation. The API does not store customer service requests.

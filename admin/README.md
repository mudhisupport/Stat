# Mester Stationary Admin

React + Vite admin UI. It can edit services, forms and fields, categories, website content, resources, and settings. Changes are saved as drafts in the current browser only; they are not published to the Customer UI.

Run `npm install` and start the Admin app first with `npm run dev` (Vite's default port is 5173). Then start the Customer app; it will use port 5174 by default. The Admin UI reads public config files from `http://localhost:5174/config/`. Override this with `VITE_CUSTOMER_CONFIG_URL` when the Customer site uses another URL or when deploying. Authentication and publishing are not implemented.

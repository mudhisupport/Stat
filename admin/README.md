# Mester Stationary Admin

React + Vite admin UI. It can edit services, forms and fields, categories, website content, resources, and settings. Changes are saved as drafts in the current browser only; they are not published to the Customer UI.

Run `npm install` and start the Admin app first with `npm run dev` (Vite's default port is 5173). Then start the Customer app; it will use port 5174 by default. The Admin UI reads public config files from `http://localhost:5174/config/`. Override this with `VITE_CUSTOMER_CONFIG_URL` when the Customer site uses another URL or when deploying. Authentication and publishing are not implemented.

The dashboard checks the Render API health endpoint at `https://serve-i09s.onrender.com/api/health` by default. Override its base URL with `VITE_API_URL` when building the app. The API currently provides health status only; it does not save configuration changes or customer requests.

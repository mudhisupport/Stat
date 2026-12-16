# Mester Stationary Admin

React + Vite admin UI. It can edit services, forms and fields, categories, website content, resources, and settings. Changes are saved as drafts in the current browser only; they are not published to the Customer UI.

Run `npm install` and start the Admin app first with `npm run dev` (Vite's default port is 5173). Then start the Customer app; it will use port 5174 by default. During development, the Admin UI reads public config files from `http://localhost:5174/config/`. In production, it reads `/config/` from the current site origin. Override either default with `VITE_CUSTOMER_CONFIG_URL` when the Customer config is hosted elsewhere. Authentication and publishing are not implemented.

The dashboard checks the Render API health endpoint at `https://serve-i09s.onrender.com/api/health` by default. Override its base URL with `VITE_API_URL` when building the app. The API currently provides health status only; it does not save configuration changes or customer requests.

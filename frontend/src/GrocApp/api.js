// API calls go to the same server that serves this page (under the same base
// path, e.g. /GroceryPrices). For `npm run dev` on Vite, set VITE_API_URL in
// .env.development to point at the local Express server instead.
export const API_URL = import.meta.env.VITE_API_URL || import.meta.env.BASE_URL.replace(/\/$/, '');

// Turn a failed response into a readable message
export const errorMessage = (response, action) => {
    if (response.status === 401) return `${action} failed: please log in first`;
    if (response.status === 403) return `${action} failed: only admins can do this`;
    return `${action} failed (${response.status} ${response.statusText})`;
};

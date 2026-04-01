// export const BASE_URL = 'https://uatstatmachapi.airindiaexpress.com/aix';
// export const PROD_URL = 'https://uatstatmachapi.airindiaexpress.com/login';
// export const LOGOUT_URL = 'https://uatstatmachapi.airindiaexpress.com/logout?protocol=http&domain=localhost:5173';
// export const LOCALHOST_URL = 'https://uatstatmachapi.airindiaexpress.com/login?protocol=http&domain=localhost:5173';

// Export directly to avoid redeclaration errors
export const BASE_URL = import.meta.env.VITE_BASE_URL;
export const LOGIN_URL = import.meta.env.VITE_LOGIN_URL;
export const LOGOUT_URL = import.meta.env.VITE_LOGOUT_URL;

// Legacy exports mapping to LOGIN_URL
export const PROD_URL = LOGIN_URL;
export const LOCALHOST_URL = LOGIN_URL;
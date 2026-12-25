// Create React App reads this at build time, so rebuild after changing it.
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost";

export default API_BASE_URL;

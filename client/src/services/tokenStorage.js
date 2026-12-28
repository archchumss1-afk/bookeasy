// The JWT is kept in localStorage so a refresh keeps you logged in.
// Trade-off to be able to explain: localStorage can be read by any script on the page (XSS),
// while an httpOnly cookie cannot. Good enough for this project; cookies are the upgrade.
const KEY = 'bookeasy_token';

export const getToken = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    localStorage.setItem(KEY, token);
  } catch {
    /* storage unavailable (private mode): the user stays logged in until refresh */
  }
};

export const clearToken = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
};

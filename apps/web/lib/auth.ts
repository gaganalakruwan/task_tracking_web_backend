import Cookies from 'js-cookie';

const ACCESS_KEY = 'ts_access_token';
const REFRESH_KEY = 'ts_refresh_token';

export const auth = {
  getAccessToken(): string | null {
    return Cookies.get(ACCESS_KEY) ?? null;
  },
  getRefreshToken(): string | null {
    return Cookies.get(REFRESH_KEY) ?? null;
  },
  setTokens(accessToken: string, refreshToken: string, remember = false): void {
    const opts = remember ? { expires: 7 } : undefined;
    Cookies.set(ACCESS_KEY, accessToken, opts);
    Cookies.set(REFRESH_KEY, refreshToken, opts);
  },
  clear(): void {
    Cookies.remove(ACCESS_KEY);
    Cookies.remove(REFRESH_KEY);
  },
};

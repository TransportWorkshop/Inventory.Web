let accessToken: string | null = null;

export function getToken(): string | null {
  return accessToken;
}

export function saveToken(token: string): void {
  accessToken = token;
}

export function clearToken(): void {
  accessToken = null;
}

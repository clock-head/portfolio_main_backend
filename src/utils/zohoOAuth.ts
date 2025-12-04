import { zohoCfg } from '../../config/zoho';

export type TokenSet = {
  access_token: string;
  refresh_token?: string;
  expires_in: number; // seconds
  scope?: string;
};

export async function exchangeCodeForTokens(code: string): Promise<TokenSet> {
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    client_id: zohoCfg.clientId,
    client_secret: zohoCfg.clientSecret,
    redirect_uri: zohoCfg.redirectUri,
  });

  const res = await fetch(`${zohoCfg.accountsBase}/oauth/v2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) throw new Error(`Token exchange failed: ${res.status}`);
  return res.json();
}

export async function refreshTokens(refreshToken: string): Promise<TokenSet> {
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: zohoCfg.clientId,
    client_secret: zohoCfg.clientSecret,
  });

  const res = await fetch(`${zohoCfg.accountsBase}/oauth/v2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!res.ok) throw new Error(`Refresh failed: ${res.status}`);
  return res.json();
}

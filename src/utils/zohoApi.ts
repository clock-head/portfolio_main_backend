import { zohoCfg } from '../../config/zoho';
import { refreshTokens } from './zohoOAuth';

export async function zohoFetch(
  path: string,
  opts: RequestInit & {
    accessToken: string;
    onTokenRefresh?: (t: any) => Promise<void>;
  }
) {
  const { accessToken, onTokenRefresh, ...rest } = opts;
  let res = await fetch(`${zohoCfg.apiBase}${path}`, {
    ...rest,
    headers: {
      ...(rest.headers || {}),
      Authorization: `Zoho-oauthtoken ${accessToken}`,
    },
  });
  if (res.status === 401 && onTokenRefresh) {
    // try a refresh if caller wires it
    const newTok = await onTokenRefresh(undefined);
    res = await fetch(`${zohoCfg.apiBase}${path}`, {
      ...rest,
      headers: {
        ...(rest.headers || {}),
        Authorization: `Zoho-oauthtoken ${(newTok as any).access_token}`,
      },
    });
  }
  return res;
}

import { Router } from 'express';
import { zohoCfg } from '../../config/zoho';
import { exchangeCodeForTokens } from '@utils/zohoOAuth';
// TODO: wire DB helper functions getTokens/setTokens

export const zohoAuth = Router();

zohoAuth.get('/start', (req, res) => {
  const scope = [
    'ZohoMail.messages.READ',
    'ZohoCRM.modules.leads.ALL',
    'ZohoCRM.modules.appointments.ALL',
    'ZohoBooks.fullaccess.ALL',
  ].join(',');
  const url = new URL(`${zohoCfg.accountsBase}/oauth/v2/auth`);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', zohoCfg.clientId);
  url.searchParams.set('redirect_uri', zohoCfg.redirectUri);
  url.searchParams.set('scope', scope);
  url.searchParams.set('access_type', 'offline');
  url.searchParams.set('prompt', 'consent');
  res.redirect(url.toString());
});

zohoAuth.get('/callback', async (req, res, next) => {
  try {
    const code = String(req.query.code);
    const tok = await exchangeCodeForTokens(code);

    // persist in DB with expires_at = now + tok.expires_in
    // await setTokens(tok)
    res.send('Zoho connected. You can close this window.');
  } catch (e) {
    next(e);
  }
});

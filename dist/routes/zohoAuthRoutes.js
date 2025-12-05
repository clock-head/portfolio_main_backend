"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.zohoAuth = void 0;
const express_1 = require("express");
const zoho_1 = require("../../config/zoho");
const zohoOAuth_1 = require("@utils/zohoOAuth");
// TODO: wire DB helper functions getTokens/setTokens
exports.zohoAuth = (0, express_1.Router)();
exports.zohoAuth.get('/start', (req, res) => {
    const scope = [
        'ZohoMail.messages.READ',
        'ZohoCRM.modules.leads.ALL',
        'ZohoCRM.modules.appointments.ALL',
        'ZohoBooks.fullaccess.ALL',
    ].join(',');
    const url = new URL(`${zoho_1.zohoCfg.accountsBase}/oauth/v2/auth`);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('client_id', zoho_1.zohoCfg.clientId);
    url.searchParams.set('redirect_uri', zoho_1.zohoCfg.redirectUri);
    url.searchParams.set('scope', scope);
    url.searchParams.set('access_type', 'offline');
    url.searchParams.set('prompt', 'consent');
    res.redirect(url.toString());
});
exports.zohoAuth.get('/callback', async (req, res, next) => {
    try {
        const code = String(req.query.code);
        const tok = await (0, zohoOAuth_1.exchangeCodeForTokens)(code);
        // persist in DB with expires_at = now + tok.expires_in
        // await setTokens(tok)
        res.send('Zoho connected. You can close this window.');
    }
    catch (e) {
        next(e);
    }
});

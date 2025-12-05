"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.exchangeCodeForTokens = exchangeCodeForTokens;
exports.refreshTokens = refreshTokens;
const zoho_1 = require("../../config/zoho");
async function exchangeCodeForTokens(code) {
    const body = new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: zoho_1.zohoCfg.clientId,
        client_secret: zoho_1.zohoCfg.clientSecret,
        redirect_uri: zoho_1.zohoCfg.redirectUri,
    });
    const res = await fetch(`${zoho_1.zohoCfg.accountsBase}/oauth/v2/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
    });
    if (!res.ok)
        throw new Error(`Token exchange failed: ${res.status}`);
    return res.json();
}
async function refreshTokens(refreshToken) {
    const body = new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: zoho_1.zohoCfg.clientId,
        client_secret: zoho_1.zohoCfg.clientSecret,
    });
    const res = await fetch(`${zoho_1.zohoCfg.accountsBase}/oauth/v2/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
    });
    if (!res.ok)
        throw new Error(`Refresh failed: ${res.status}`);
    return res.json();
}

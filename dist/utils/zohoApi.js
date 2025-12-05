"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.zohoFetch = zohoFetch;
const zoho_1 = require("../../config/zoho");
async function zohoFetch(path, opts) {
    const { accessToken, onTokenRefresh, ...rest } = opts;
    let res = await fetch(`${zoho_1.zohoCfg.apiBase}${path}`, {
        ...rest,
        headers: {
            ...(rest.headers || {}),
            Authorization: `Zoho-oauthtoken ${accessToken}`,
        },
    });
    if (res.status === 401 && onTokenRefresh) {
        // try a refresh if caller wires it
        const newTok = await onTokenRefresh(undefined);
        res = await fetch(`${zoho_1.zohoCfg.apiBase}${path}`, {
            ...rest,
            headers: {
                ...(rest.headers || {}),
                Authorization: `Zoho-oauthtoken ${newTok.access_token}`,
            },
        });
    }
    return res;
}

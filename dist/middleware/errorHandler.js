"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const BaseError_1 = require("../errors/BaseError");
const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        next(err);
        return;
    }
    const appError = err instanceof BaseError_1.BaseError ? err : undefined;
    const statusCode = appError?.statusCode ?? 500;
    const code = appError?.code ?? 'INTERNAL_ERROR';
    const message = appError?.publicMessage ?? 'An unexpected error occurred.';
    if (statusCode >= 500) {
        console.error('Request failed', {
            method: req.method,
            code,
            errorType: err instanceof Error ? err.name : typeof err,
        });
    }
    res.status(statusCode).json({ error: { code, message } });
};
exports.errorHandler = errorHandler;

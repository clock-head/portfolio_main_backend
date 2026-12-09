"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CheckoutAttempt = void 0;
const sequelize_typescript_1 = require("sequelize-typescript");
let CheckoutAttempt = class CheckoutAttempt extends sequelize_typescript_1.Model {
};
exports.CheckoutAttempt = CheckoutAttempt;
__decorate([
    sequelize_typescript_1.PrimaryKey,
    sequelize_typescript_1.AutoIncrement,
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.INTEGER),
    __metadata("design:type", Number)
], CheckoutAttempt.prototype, "checkout_attempt_id", void 0);
__decorate([
    (0, sequelize_typescript_1.ForeignKey)(() => require('./consultation.model').Consultation),
    (0, sequelize_typescript_1.AllowNull)(false),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.INTEGER),
    __metadata("design:type", Number)
], CheckoutAttempt.prototype, "consultationId", void 0);
__decorate([
    (0, sequelize_typescript_1.AllowNull)(true),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.STRING),
    __metadata("design:type", Object)
], CheckoutAttempt.prototype, "stripeCheckoutSessionId", void 0);
__decorate([
    (0, sequelize_typescript_1.AllowNull)(false),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.UUID),
    __metadata("design:type", String)
], CheckoutAttempt.prototype, "requestKey", void 0);
__decorate([
    (0, sequelize_typescript_1.AllowNull)(false),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.INTEGER),
    __metadata("design:type", Number)
], CheckoutAttempt.prototype, "amount", void 0);
__decorate([
    (0, sequelize_typescript_1.AllowNull)(false),
    (0, sequelize_typescript_1.Default)('AUD'),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.ENUM('USD', 'AUD', 'GBP')),
    __metadata("design:type", String)
], CheckoutAttempt.prototype, "currency", void 0);
__decorate([
    (0, sequelize_typescript_1.AllowNull)(false),
    (0, sequelize_typescript_1.Default)('unpaid'),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.ENUM('paid', 'unpaid', 'no_payment_required')),
    __metadata("design:type", String)
], CheckoutAttempt.prototype, "paymentStatus", void 0);
__decorate([
    (0, sequelize_typescript_1.AllowNull)(false),
    (0, sequelize_typescript_1.Default)('pending'),
    (0, sequelize_typescript_1.Column)(sequelize_typescript_1.DataType.ENUM('secured', 'pending')),
    __metadata("design:type", String)
], CheckoutAttempt.prototype, "bookingOutcome", void 0);
__decorate([
    sequelize_typescript_1.CreatedAt,
    (0, sequelize_typescript_1.Column)({ field: 'created_at' }),
    __metadata("design:type", Date)
], CheckoutAttempt.prototype, "createdAt", void 0);
__decorate([
    sequelize_typescript_1.UpdatedAt,
    (0, sequelize_typescript_1.Column)({ field: 'updated_at' }),
    __metadata("design:type", Date)
], CheckoutAttempt.prototype, "updatedAt", void 0);
__decorate([
    (0, sequelize_typescript_1.BelongsTo)(() => require('./consultation.model').Consultation),
    __metadata("design:type", Object)
], CheckoutAttempt.prototype, "consultation", void 0);
exports.CheckoutAttempt = CheckoutAttempt = __decorate([
    (0, sequelize_typescript_1.Table)({
        tableName: 'checkout_attempts',
        underscored: true,
        timestamps: true,
    })
], CheckoutAttempt);

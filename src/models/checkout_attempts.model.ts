import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  AllowNull,
  Default,
  CreatedAt,
  UpdatedAt,
  BelongsTo,
} from 'sequelize-typescript';

import { CheckoutAttemptCreationAttributes } from '../types/CheckoutAttempt';

@Table({
  tableName: 'checkout_attempts',
  underscored: true,
  timestamps: true,
})
export class CheckoutAttempt extends Model<
  CheckoutAttempt,
  CheckoutAttemptCreationAttributes
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  checkout_attempt_id!: number;

  @ForeignKey(() => require('./consultation.model').Consultation)
  @AllowNull(false)
  @Column(DataType.INTEGER)
  consultationId!: number;

  @AllowNull(true)
  @Column(DataType.STRING)
  stripeCheckoutSessionId!: string | null;

  @AllowNull(false)
  @Column(DataType.UUID)
  requestKey!: string;

  @AllowNull(false)
  @Column(DataType.INTEGER)
  amount!: number;

  @AllowNull(false)
  @Default('AUD')
  @Column(DataType.ENUM('USD', 'AUD', 'GBP'))
  currency!: 'USD' | 'AUD' | 'GBP';

  @AllowNull(false)
  @Default('unpaid')
  @Column(DataType.ENUM('paid', 'unpaid', 'no_payment_required'))
  paymentStatus!: 'paid' | 'unpaid' | 'no_payment_required';

  @AllowNull(false)
  @Default('pending')
  @Column(DataType.ENUM('secured', 'pending'))
  bookingOutcome!: 'secured' | 'pending';

  @CreatedAt
  @Column({ field: 'created_at' })
  createdAt!: Date;

  @UpdatedAt
  @Column({ field: 'updated_at' })
  updatedAt!: Date;

  @BelongsTo(() => require('./consultation.model').Consultation)
  consultation!: import('./consultation.model').Consultation;
}

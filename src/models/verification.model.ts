import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { VerificationCreationAttributes } from '../types/Verification';
import { User } from './user.model';

@Table({
  tableName: 'verification',
  timestamps: false,
  underscored: true,
})
export class Verification extends Model<
  Verification,
  VerificationCreationAttributes
> {
  @ForeignKey(() => User)
  @AllowNull(false)
  @Column({ type: DataType.INTEGER, field: 'user_id' })
  userId!: number;

  @PrimaryKey
  @AllowNull(false)
  @Column({ type: DataType.STRING(64), field: 'token_hash' })
  tokenHash!: string;

  @AllowNull(false)
  @Column({ type: DataType.STRING(64), field: 'verification_type' })
  verificationType!: string;

  @Default(0)
  @AllowNull(false)
  @Column({ type: DataType.INTEGER, field: 'verification_attempts' })
  verificationAttempts!: number;

  @AllowNull(false)
  @Column({ type: DataType.DATE, field: 'expires_at' })
  expiresAt!: Date;

  @Default(null)
  @AllowNull(true)
  @Column({ type: DataType.DATE, field: 'consumed_at' })
  consumedAt!: Date | null;

  @BelongsTo(() => User, {
    foreignKey: 'userId',
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  user!: User;
}

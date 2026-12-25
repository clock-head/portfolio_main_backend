import {
  Model,
  Column,
  Table,
  DataType,
  PrimaryKey,
  AllowNull,
} from 'sequelize-typescript';
import { IpVerificationAttemptCreationAttributes } from '../types/IpVerificationAttempt';

@Table({
  tableName: 'ip_verification_attempts',
  underscored: true,
  timestamps: true,
})
export class IpVerificationAttempt extends Model<
  IpVerificationAttempt,
  IpVerificationAttemptCreationAttributes
> {
  @PrimaryKey
  @AllowNull(false)
  @Column({ type: DataType.INTEGER, allowNull: false })
  ip_verification_attempt_id!: number;

  @Column({ type: DataType.STRING, allowNull: false })
  ip!: string;

  @Column({ type: DataType.STRING, allowNull: false })
  scope!: string;

  @Column({ type: DataType.INTEGER, defaultValue: 0 })
  attempts!: number;

  @Column({ type: DataType.DATE, defaultValue: null, allowNull: true })
  lockedUntil!: Date | null;

  @Column({ type: DataType.STRING, allowNull: true })
  userId!: string | null;
}

import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  Default,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { User } from './user.model';

@Table({
  tableName: 'job_bookings',
  timestamps: true,
  underscored: true,
})
export class JobBooking extends Model<JobBooking> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  job_booking_id!: number;

  @AllowNull(false)
  @Column({ type: DataType.DATEONLY, field: 'start_date' })
  startDate!: string;

  @AllowNull(false)
  @Column({ type: DataType.DATEONLY, field: 'end_date' })
  endDate!: string;

  @Default(false)
  @Column({ type: DataType.BOOLEAN, field: 'locked_in' })
  lockedIn!: boolean;

  @Default('booked')
  @Column(DataType.ENUM('booked', 'in_progress', 'revision', 'completed'))
  status!: 'booked' | 'in_progress' | 'revision' | 'completed';

  @Default(false)
  @Column(DataType.BOOLEAN)
  revised!: boolean;

  @AllowNull(true)
  @Column(DataType.TEXT)
  notes!: string | null;
  // remove the notes column and add notes table

  // @AllowNull(true)
  // @Column({ type: DataType.DATE, field: 'deleted_at' })
  // deletedAt!: Date | null;

  @ForeignKey(() => require('./user.model').User)
  @AllowNull(false)
  @Column(DataType.INTEGER)
  user_id!: number;

  @BelongsTo(() => require('./user.model').User)
  user!: User;

  @CreatedAt
  @Column({ field: 'created_at' })
  createdAt!: Date;

  @UpdatedAt
  @Column({ field: 'updated_at' })
  updatedAt!: Date;
}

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

import { ConsultationCreationAttributes } from '../types/Consultation';

@Table({
  tableName: 'consultations',
  underscored: true,
  timestamps: true,
})
export class Consultation extends Model<
  Consultation,
  ConsultationCreationAttributes
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  consultation_id!: number;

  @ForeignKey(() => require('./user.model').User)
  @AllowNull(false)
  @Column({ type: DataType.INTEGER, field: 'user_id' })
  userId!: number;

  @ForeignKey(() => require('./timeslot.model').Timeslot)
  @AllowNull(false)
  @Column({ type: DataType.INTEGER, field: 'timeslot_id' })
  timeslotId!: number;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM(
      'pending',
      'confirmed',
      'superseded',
      'cancelled',
      'expired',
      'resolved',
      'open',
    ),
    field: 'resolution_status',
  })
  resolutionStatus!:
    | 'pending'
    | 'confirmed'
    | 'superseded'
    | 'cancelled'
    | 'expired'
    | 'resolved'
    | 'open';

  // @AllowNull(false)
  // @Column({
  //   type: DataType.INTEGER,
  //   field: 'reschedule_count',
  //   defaultValue: 0,
  // })
  // rescheduleCount!: number;

  @AllowNull(false)
  @Column({ type: DataType.INTEGER, field: 'charge_amount' })
  chargeAmount!: number; // in cents

  @AllowNull(true)
  @Column(DataType.TEXT)
  notes!: string;

  // @AllowNull(true)
  // @Column( { type: DataType.DATE, field: 'deleted_at'})
  // deletedAt!: Date | null;

  @CreatedAt
  @Column({ field: 'created_at' })
  createdAt!: Date;

  @UpdatedAt
  @Column({ field: 'updated_at' })
  updatedAt!: Date;

  @BelongsTo(() => require('./user.model').User)
  user!: import('./user.model').User;

  @BelongsTo(() => require('./timeslot.model').Timeslot, {
    foreignKey: 'timeslotId',
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  timeslot!: import('./timeslot.model').Timeslot;
}

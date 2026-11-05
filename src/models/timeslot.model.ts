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
  HasMany,
} from 'sequelize-typescript';

import { TimeslotCreationAttributes } from '../types/Timeslot';

@Table({
  tableName: 'timeslots',
  underscored: true,
  timestamps: true,
})
export class Timeslot extends Model<Timeslot, TimeslotCreationAttributes> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  timeslot_id!: number;

  @AllowNull(false)
  @Column({ type: DataType.DATEONLY, field: 'selected_date' })
  selectedDate!: string;

  @AllowNull(false)
  @Column({ type: DataType.TIME, field: 'start_time' })
  startTime!: string;

  @AllowNull(false)
  @Column({ type: DataType.TIME, field: 'end_time' })
  endTime!: string;

  @Default(false)
  @AllowNull(false)
  @Column(DataType.BOOLEAN)
  blocked!: boolean;

  @CreatedAt
  @Column({ field: 'created_at' })
  createdAt!: Date;

  @UpdatedAt
  @Column({ field: 'updated_at' })
  updatedAt!: Date;

  @HasMany(() => require('./consultation.model').Consultation, {
    foreignKey: 'timeslotId',
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  consultations!: import('./consultation.model').Consultation[];
}

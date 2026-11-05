import {
  AllowNull,
  AutoIncrement,
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  DeletedAt,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';
import { ActionItemCreationAttributes } from '../types/ActionItem';
import { WorkSprint } from './worksprint.model';

@Table({
  tableName: 'action_items',
  timestamps: true,
  paranoid: true,
  underscored: true,
})
export class ActionItem extends Model<
  ActionItem,
  ActionItemCreationAttributes
> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  action_item_id!: number;

  @ForeignKey(() => WorkSprint)
  @AllowNull(true)
  @Column({ type: DataType.INTEGER, field: 'work_sprint_id' })
  workSprintId!: number | null;

  @AllowNull(false)
  @Column(DataType.STRING)
  title!: string;

  @AllowNull(false)
  @Column(DataType.TEXT)
  description!: string;

  @AllowNull(true)
  @Column({ type: DataType.DATE, field: 'occurred_at' })
  occurredAt!: Date | null;

  @AllowNull(true)
  @Column({ type: DataType.DATE, field: 'completed_at' })
  completedAt!: Date | null;

  @AllowNull(true)
  @Column({ type: DataType.DATE, field: 'due_at' })
  dueAt!: Date | null;

  @CreatedAt
  @Column({ type: DataType.DATE, field: 'created_at' })
  createdAt!: Date;

  @UpdatedAt
  @Column({ type: DataType.DATE, field: 'updated_at' })
  updatedAt!: Date;

  @DeletedAt
  @AllowNull(true)
  @Column({ type: DataType.DATE, field: 'deleted_at' })
  deletedAt!: Date | null;

  @BelongsTo(() => WorkSprint, {
    foreignKey: 'workSprintId',
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  })
  workSprint?: WorkSprint;
}

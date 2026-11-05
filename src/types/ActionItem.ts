export interface ActionItemCreationAttributes {
  workSprintId?: number | null;
  title: string;
  description: string;
  occurredAt?: Date | null;
  completedAt?: Date | null;
  dueAt?: Date | null;
  deletedAt?: Date | null;
}

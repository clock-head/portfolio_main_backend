export interface ConsultationPayload {
  consultation_id?: number;
  userId: number;
  timeslotId: number;
  resolutionStatus: string;
  hasRescheduled: boolean;
  chargeAmount: number;
  isPaid: boolean;
  notes: string;
}

export interface ConsultationCreationAttributes {
  consultation_id?: number;
  userId: number;
  timeslotId: number;
  resolutionStatus:
    | 'pending'
    | 'confirmed'
    | 'superseded'
    | 'cancelled'
    | 'resolved'
    | 'open';
  hasRescheduled: boolean;
  chargeAmount: number;
  isPaid: boolean;
  notes?: string | null;
}

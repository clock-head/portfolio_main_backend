export interface ConsultationPayload {
  consultation_id?: number;
  userId: number;
  timeslotId: number;
  resolutionStatus: string;
  chargeAmount: number;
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

  chargeAmount: number;

  notes?: string | null;
  adminId?: number;
}

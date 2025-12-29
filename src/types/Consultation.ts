export interface ConsultationPayload {
  userId: number;
  consultantId: number;
  selectedDate: string;
  startTime: string;
  endTime: string;
  status: string;
  resolutionStatus: string;
  hasRescheduled: boolean;
  chargeAmount: number;
  isPaid: boolean;
  notes: string;
}

export interface ConsultationCreationAttributes {
  userId: number;
  consultantId: number;
  selectedDate: string;
  startTime: string;
  endTime: string;
  resolutionStatus: 'pending' | 'confirmed' | 'cancelled' | 'resolved' | 'open';
  hasRescheduled: boolean;
  chargeAmount: number;
  isPaid: boolean;
  notes: string;
}

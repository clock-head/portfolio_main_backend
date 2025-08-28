export interface ConsultationPayload {
  userId: number;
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
  selectedDate: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'confirmed' | 'attended' | 'cancelled';
  resolutionStatus: string;
  hasRescheduled: boolean;
  chargeAmount: number;
  isPaid: boolean;
  notes: string;
}

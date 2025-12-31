
export interface Plan {
  id: string;
  name: string;
  price: number;
  durationInDays: number;
  description: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

export enum SubscriptionStatus {
  Active = 'active',
  Expired = 'expired',
  Pending = 'pending',
}

export enum PaymentStatus {
  Paid = 'paid',
  Unpaid = 'unpaid',
}

export interface Subscription {
  id: string;
  clientId: string;
  planId: string;
  activationDate: string;
  expirationDate: string;
  status: SubscriptionStatus;
  paymentStatus: PaymentStatus;
}

export type TrackingStatus = 'waiting' | 'inTransit' | 'outForDelivery' | 'delivered' | 'returned' | 'exception';
export type TrackingEventKind = TrackingStatus | 'pickedUp' | 'arrived' | 'departed' | 'scan';

export type TrackingLookupState = 'pending' | 'unavailable';

export interface TrackingEvent {
  kind: TrackingEventKind;
  city: string | null;
  date: string | null;
  time: string | null;
}

export interface TrackingSnapshot {
  status: TrackingStatus;
  events: TrackingEvent[];
}

export interface TrackingChange {
  id: string;
  courier: string;
  previousCourier: string | null;
  trackingNumber: string;
  createdAt: string;
}

export interface OrderTracking {
  courier: string | null;
  trackingNumber: string;
  state: 'manual' | 'inactive' | 'pending' | 'unavailable' | 'tracked';
  snapshot: TrackingSnapshot | null;
  lastUpdatedAt: string | null;
  changes: TrackingChange[];
}

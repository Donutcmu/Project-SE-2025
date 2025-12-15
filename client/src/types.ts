export interface Event {
    id: string;
    name: string;
    date: string;
    createdAt: string;
    updatedAt: string;
    _count?: {
        attendees: number;
    };
}

export interface Attendee {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    status: 'registered' | 'checked_in' | 'cancelled';
    checkInAt?: string;
    eventId: string;
    createdAt: string;
}

export interface AttendeeResponse {
    attendees: Attendee[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

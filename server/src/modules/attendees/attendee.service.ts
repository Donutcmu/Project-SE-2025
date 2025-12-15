import { AttendeeRepository, AttendeeFilters } from './attendee.repository';
import type { Attendee } from '@prisma/client';

export class AttendeeService {
    private attendeeRepository: AttendeeRepository;

    constructor() {
        this.attendeeRepository = new AttendeeRepository();
    }

    async registerAttendee(eventId: string, data: { email: string; firstName: string; lastName: string }) {
        // Check if already exists (Optional, as DB enforces unique, but good for friendly error)
        const existing = await this.attendeeRepository.findByEmailAndEvent(data.email, eventId);
        if (existing) {
            throw new Error('Attendee already registered for this event');
        }

        return this.attendeeRepository.create({
            ...data,
            eventId,
            status: 'registered',
        });
    }

    async checkIn(eventId: string, attendeeId: string) {
        const attendee = await this.attendeeRepository.findById(attendeeId);
        if (!attendee || attendee.eventId !== eventId) {
            throw new Error('Attendee not found for this event');
        }

        if (attendee.status === 'checked_in') {
            // Idempotent: success
            return attendee;
        }

        if (attendee.status === 'cancelled') {
            throw new Error('Cancelled attendees cannot check in');
        }

        return this.attendeeRepository.updateStatus(attendeeId, 'checked_in', new Date());
    }

    async getAttendees(eventId: string, filters: AttendeeFilters) {
        return this.attendeeRepository.findByEventId(eventId, filters);
    }

    async getAttendee(eventId: string, attendeeId: string) {
        const attendee = await this.attendeeRepository.findById(attendeeId);
        if (attendee && attendee.eventId === eventId) return attendee;
        return null;
    }
}

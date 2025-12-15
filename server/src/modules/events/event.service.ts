import { EventRepository } from './event.repository';
import type { Event } from '@prisma/client';

export class EventService {
    private eventRepository: EventRepository;

    constructor() {
        this.eventRepository = new EventRepository();
    }

    async createEvent(name: string, date: string): Promise<Event> {
        const eventDate = new Date(date);
        return this.eventRepository.create({ name, date: eventDate });
    }

    async getEvents(): Promise<Event[]> {
        return this.eventRepository.findAll();
    }

    async getEventById(id: string): Promise<Event | null> {
        return this.eventRepository.findById(id);
    }

    async updateEvent(id: string, name: string, date: string): Promise<Event> {
        const eventDate = new Date(date);
        return this.eventRepository.update(id, { name, date: eventDate });
    }
}

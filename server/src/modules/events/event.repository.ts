import { prisma } from '../../prisma';
import type { Event } from '@prisma/client';

export class EventRepository {
    async create(data: { name: string; date: Date }): Promise<Event> {
        return prisma.event.create({
            data,
        });
    }

    async findAll(): Promise<Event[]> {
        return prisma.event.findMany({
            orderBy: { date: 'asc' },
            include: {
                _count: {
                    select: { attendees: true },
                },
            },
        });
    }

    async findById(id: string): Promise<Event | null> {
        return prisma.event.findUnique({
            where: { id },
        });
    }

    async update(id: string, data: { name?: string; date?: Date }): Promise<Event> {
        return prisma.event.update({
            where: { id },
            data,
        });
    }
}

import { prisma } from '../../prisma';
import type { Attendee, Prisma } from '@prisma/client';

export interface AttendeeFilters {
    search?: string;
    status?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
}

export class AttendeeRepository {
    async create(data: Prisma.AttendeeUncheckedCreateInput): Promise<Attendee> {
        return prisma.attendee.create({
            data,
        });
    }

    async findByEventId(eventId: string, filters: AttendeeFilters) {
        const { search, status, page = 1, limit = 10, sortBy = 'createdAt', sortDir = 'desc' } = filters;
        const skip = (page - 1) * limit;

        const where: Prisma.AttendeeWhereInput = {
            eventId,
            ...(status ? { status } : {}),
            ...(search
                ? {
                    OR: [
                        { email: { contains: search } }, // Case insensitive usually requires mode: 'insensitive' in Postgres, SQLite is default case-insensitive for ASCII
                        { firstName: { contains: search } },
                        { lastName: { contains: search } },
                    ],
                }
                : {}),
        };

        const [total, attendees] = await prisma.$transaction([
            prisma.attendee.count({ where }),
            prisma.attendee.findMany({
                where,
                skip,
                take: limit,
                orderBy: { [sortBy]: sortDir },
            }),
        ]);

        return { total, attendees, page, limit, totalPages: Math.ceil(total / limit) };
    }

    async findById(id: string): Promise<Attendee | null> {
        return prisma.attendee.findUnique({
            where: { id },
        });
    }

    async findByEmailAndEvent(email: string, eventId: string): Promise<Attendee | null> {
        return prisma.attendee.findUnique({
            where: {
                eventId_email: {
                    eventId,
                    email,
                },
            },
        });
    }

    async updateStatus(id: string, status: string, checkInAt?: Date): Promise<Attendee> {
        return prisma.attendee.update({
            where: { id },
            data: {
                status,
                checkInAt,
            },
        });
    }
}

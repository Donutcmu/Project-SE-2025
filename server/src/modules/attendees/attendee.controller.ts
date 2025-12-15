import type { Request, Response } from 'express';
import { AttendeeService } from './attendee.service';
import { z } from 'zod';

const attendeeService = new AttendeeService();

const registerSchema = z.object({
    email: z.string().email(),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
});

const querySchema = z.object({
    page: z.string().optional().transform(val => val ? parseInt(val) : 1),
    limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
    search: z.string().optional(),
    status: z.string().optional(),
    sortBy: z.string().optional(),
    sortDir: z.enum(['asc', 'desc']).optional(),
});

export const register = async (req: Request, res: Response) => {
    try {
        const { eventId } = req.params;
        if (!eventId) {
            res.status(400).json({ error: 'Event ID required' });
            return;
        }
        const data = registerSchema.parse(req.body);
        const attendee = await attendeeService.registerAttendee(eventId, data);
        res.status(201).json(attendee);
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: error.issues });
            return;
        }
        if (error.message === 'Attendee already registered for this event') {
            res.status(409).json({ error: error.message });
            return;
        }
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const checkIn = async (req: Request, res: Response) => {
    try {
        const { eventId, attendeeId } = req.params;
        if (!eventId || !attendeeId) {
            res.status(400).json({ error: 'Event ID and Attendee ID required' });
            return;
        }
        const attendee = await attendeeService.checkIn(eventId, attendeeId);
        res.json(attendee);
    } catch (error: any) {
        if (error.message === 'Attendee not found for this event') {
            res.status(404).json({ error: error.message });
            return;
        }
        if (error.message === 'Cancelled attendees cannot check in') {
            res.status(400).json({ error: error.message });
            return;
        }
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const listAttendees = async (req: Request, res: Response) => {
    try {
        const { eventId } = req.params;
        if (!eventId) {
            res.status(400).json({ error: 'Event ID required' });
            return;
        }
        const filters = querySchema.parse(req.query);
        const result = await attendeeService.getAttendees(eventId, filters);
        res.json(result);
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: error.issues });
            return;
        }
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

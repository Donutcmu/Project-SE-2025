import type { Request, Response } from 'express';
import { EventService } from './event.service';
import { z } from 'zod';

const eventService = new EventService();

const createEventSchema = z.object({
    name: z.string().min(1, "Name is required"),
    date: z.string().datetime(),
});

export const createEvent = async (req: Request, res: Response) => {
    try {
        const validatedData = createEventSchema.parse(req.body);
        const event = await eventService.createEvent(validatedData.name, validatedData.date);
        res.status(201).json(event);
    } catch (error: any) { // Cast error to any to avoid strict type checks on ZodError for now
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: error.issues });
            return;
        }
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const getEvents = async (req: Request, res: Response) => {
    try {
        const events = await eventService.getEvents();
        res.json(events);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const getEvent = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        if (!id) {
            res.status(400).json({ error: 'Event ID required' });
            return;
        }
        const event = await eventService.getEventById(id);
        if (!event) {
            res.status(404).json({ error: 'Event not found' });
            return;
        }
        res.json(event);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export const updateEvent = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        if (!id) {
            res.status(400).json({ error: 'Event ID required' });
            return;
        }
        const validatedData = createEventSchema.parse(req.body); // Reusing schema for now, might want partial for patch but this is PUT

        const event = await eventService.updateEvent(id, validatedData.name, validatedData.date);
        res.json(event);
    } catch (error: any) {
        if (error instanceof z.ZodError) {
            res.status(400).json({ error: error.issues });
            return;
        }
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

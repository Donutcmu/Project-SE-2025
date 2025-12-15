import { Router } from 'express';
import * as eventController from './modules/events/event.controller';
import * as attendeeController from './modules/attendees/attendee.controller';

const router = Router();

// Event Routes
router.post('/events', eventController.createEvent);
router.get('/events', eventController.getEvents);
router.get('/events/:id', eventController.getEvent);
router.put('/events/:id', eventController.updateEvent);

// Attendee Routes
router.get('/events/:eventId/attendees', attendeeController.listAttendees);
router.post('/events/:eventId/attendees', attendeeController.register);
router.post('/events/:eventId/attendees/:attendeeId/checkin', attendeeController.checkIn);

export default router;

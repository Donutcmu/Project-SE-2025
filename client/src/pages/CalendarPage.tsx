import { useEffect, useState } from 'react';
import { api } from '../api';
import { Link } from 'react-router-dom';

interface Event {
    id: string;
    name: string;
    date: string;
    _count?: {
        attendees: number;
    };
}

export default function CalendarPage() {
    const [events, setEvents] = useState<Event[]>([]);
    const [viewDate, setViewDate] = useState(new Date());

    useEffect(() => {
        api.get('/events').then(setEvents).catch(console.error);
    }, []);

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const days = new Date(year, month + 1, 0).getDate();
        const firstDay = new Date(year, month, 1).getDay();
        return { days, firstDay };
    };

    const { days, firstDay } = getDaysInMonth(viewDate);
    const monthName = viewDate.toLocaleString('default', { month: 'long', year: 'numeric' });

    const changeMonth = (offset: number) => {
        setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1));
    };

    const isSameDay = (d1: Date, d2: Date) => {
        return d1.getFullYear() === d2.getFullYear() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getDate() === d2.getDate();
    };

    const getEventsForDay = (day: number) => {
        const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
        return events.filter(e => isSameDay(new Date(e.date), date));
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Event Calendar</h1>
                <div className="inline-flex rounded-lg border border-slate-200 bg-white shadow-sm p-1">
                    <button onClick={() => changeMonth(-1)} className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <span className="flex items-center justify-center min-w-[150px] px-4 text-sm font-bold text-slate-800 border-x border-slate-100">
                        {monthName}
                    </span>
                    <button onClick={() => changeMonth(1)} className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
                <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                            {day}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-7 bg-slate-200 gap-px">
                    {Array.from({ length: firstDay }).map((_, i) => (
                        <div key={`empty-${i}`} className="min-h-[120px] bg-slate-50 opacity-50"></div>
                    ))}

                    {Array.from({ length: days }).map((_, i) => {
                        const day = i + 1;
                        const dayEvents = getEventsForDay(day);
                        const today = new Date();
                        const currentDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
                        const isToday = isSameDay(today, currentDay);
                        const isPast = currentDay < new Date(today.setHours(0, 0, 0, 0));

                        return (
                            <div key={day} className={`min-h-[120px] p-2 bg-white transition-colors hover:bg-slate-50 flex flex-col group ${isToday ? 'bg-indigo-50/30 ring-1 ring-inset ring-indigo-500/20' : ''}`}>
                                <div className="mb-2 flex justify-between items-start">
                                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium ${isToday
                                            ? 'bg-indigo-600 text-white shadow-md'
                                            : isPast ? 'text-slate-400' : 'text-slate-700 bg-slate-100 group-hover:bg-indigo-50 group-hover:text-indigo-700'
                                        }`}>
                                        {day}
                                    </span>
                                    {dayEvents.length > 0 && (
                                        <span className="text-[10px] font-bold text-slate-400">{dayEvents.length}</span>
                                    )}
                                </div>
                                <div className="flex-1 space-y-1 overflow-y-auto max-h-[80px] custom-scrollbar">
                                    {dayEvents.map(event => (
                                        <Link
                                            key={event.id}
                                            to={`/events/${event.id}`}
                                            className="block truncate rounded px-2 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 border border-indigo-100/50 hover:bg-indigo-100 hover:border-indigo-200 transition-all shadow-sm"
                                            title={event.name}
                                        >
                                            {event.name}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

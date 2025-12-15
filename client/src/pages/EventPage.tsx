import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import type { Event, Attendee, AttendeeResponse } from '../types';

export default function EventPage() {
    const { id } = useParams<{ id: string }>();
    const [event, setEvent] = useState<Event | null>(null);
    const [attendees, setAttendees] = useState<Attendee[]>([]);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // Edit Form
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState('');
    const [editDate, setEditDate] = useState('');

    // Registration Form
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');

    useEffect(() => {
        if (id) {
            loadEvent();
            loadAttendees();
        }
    }, [id, search, page]);

    const loadEvent = async () => {
        try {
            const data = await api.get(`/events/${id}`);
            setEvent(data);
        } catch (err) {
            console.error(err);
        }
    };

    const loadAttendees = async () => {
        try {
            const data: AttendeeResponse = await api.get(`/events/${id}/attendees`, { search, page, limit: 10 });
            setAttendees(data.attendees);
            setTotalPages(data.totalPages);
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!event) return;
        try {
            const updated = await api.put(`/events/${event.id}`, { name: editName, date: editDate });
            setEvent(updated);
            setIsEditing(false);
            alert('Event updated successfully');
        } catch (err: any) {
            alert(err.message);
        }
    };

    const openEdit = () => {
        if (event) {
            setEditName(event.name);
            setEditDate(new Date(event.date).toISOString().slice(0, 16));
            setIsEditing(true);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post(`/events/${id}/attendees`, { email, firstName, lastName });
            setEmail(''); setFirstName(''); setLastName('');
            loadAttendees();
            alert('Registered successfully');
        } catch (err: any) {
            alert(err.message);
        }
    };

    const handleCheckIn = async (attendeeId: string) => {
        try {
            await api.post(`/events/${id}/attendees/${attendeeId}/checkin`);
            loadAttendees();
        } catch (err: any) {
            alert(err.message);
        }
    };

    if (!event) return <div className="flex h-screen items-center justify-center text-slate-500">Loading...</div>;

    return (
        <div className="container mx-auto px-4 py-8 max-w-5xl">
            <Link to="/" className="mb-6 inline-flex items-center text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors">
                <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                Back to Events
            </Link>

            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">{event.name}</h1>
                    <div className="mt-2 flex items-center text-slate-500">
                        <svg className="mr-2 h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        {new Date(event.date).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })}
                    </div>
                </div>
                <button onClick={openEdit} className="inline-flex items-center justify-center rounded-lg bg-white border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all">
                    Edit Event
                </button>
            </div>

            {isEditing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl ring-1 ring-slate-900/5 sm:p-8">
                        <h2 className="mb-6 text-xl font-bold text-slate-900">Edit Event Details</h2>
                        <form onSubmit={handleUpdate} className="space-y-5">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">Event Name</label>
                                <input className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all" value={editName} onChange={e => setEditName(e.target.value)} required />
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">Date & Time</label>
                                <input type="datetime-local" className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all" value={editDate} onChange={e => setEditDate(e.target.value)} required />
                            </div>
                            <div className="mt-8 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsEditing(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors">Cancel</button>
                                <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid gap-8 lg:grid-cols-3 mb-8">
                <div className="lg:col-span-1">
                    <div className="rounded-xl bg-indigo-600 text-white p-6 shadow-lg shadow-indigo-200 overflow-hidden relative">
                        <div className="relative z-10">
                            <h2 className="text-lg font-medium text-indigo-100 mb-1">Total Attendees</h2>
                            <p className="text-5xl font-extrabold tracking-tight">{attendees.length}</p>
                            <p className="mt-4 text-sm text-indigo-200">Registered for this event</p>
                        </div>
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>
                        <div className="absolute bottom-0 left-0 -mb-4 -ml-4 h-32 w-32 rounded-full bg-black/10 blur-2xl"></div>
                    </div>

                    <div className="mt-6 rounded-xl bg-white p-6 shadow-md border border-slate-100">
                        <h2 className="mb-4 text-lg font-bold text-slate-900">Register Attendee</h2>
                        <form onSubmit={handleRegister} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <input placeholder="First Name" className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none" value={firstName} onChange={e => setFirstName(e.target.value)} required />
                                <input placeholder="Last Name" className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none" value={lastName} onChange={e => setLastName(e.target.value)} required />
                            </div>
                            <input type="email" placeholder="Email Address" className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none" value={email} onChange={e => setEmail(e.target.value)} required />
                            <button className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 transition-all">Add Attendee</button>
                        </form>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <div className="rounded-xl bg-white shadow-md border border-slate-100 overflow-hidden">
                        <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <h2 className="text-lg font-bold text-slate-900">Guest List</h2>
                            <div className="relative">
                                <input
                                    placeholder="Search attendees..."
                                    className="w-full sm:w-64 rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                                    value={search}
                                    onChange={e => { setSearch(e.target.value); setPage(1); }}
                                />
                                <svg className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-3">Name</th>
                                        <th className="px-6 py-3">Email</th>
                                        <th className="px-6 py-3">Status</th>
                                        <th className="px-6 py-3 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {attendees.map(att => (
                                        <tr key={att.id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="px-6 py-4 font-medium text-slate-900">{att.firstName} {att.lastName}</td>
                                            <td className="px-6 py-4 text-slate-500">{att.email}</td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${att.status === 'checked_in'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-amber-100 text-amber-800'
                                                    }`}>
                                                    {att.status === 'checked_in' && <svg className="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                                                    {att.status.replace('_', ' ')}
                                                </span>
                                                {att.checkInAt && <div className="mt-1 text-xs text-slate-400">{new Date(att.checkInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {att.status !== 'checked_in' && att.status !== 'cancelled' && (
                                                    <button
                                                        onClick={() => handleCheckIn(att.id)}
                                                        className="inline-flex items-center rounded-md border border-indigo-600 bg-white px-3 py-1 text-xs font-medium text-indigo-600 shadow-sm hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all"
                                                    >
                                                        Check In
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {attendees.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                                                <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center">
                                                    <svg className="h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                                </div>
                                                <p className="font-medium">No attendees found</p>
                                                <p className="text-sm mt-1">Try adjusting your search or add a new attendee.</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <div className="border-t border-slate-100 bg-slate-50 px-6 py-3 flex items-center justify-between">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage(p => p - 1)}
                                className="inline-flex items-center rounded border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Previous
                            </button>
                            <span className="text-sm text-slate-600">Page {page} of {totalPages}</span>
                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage(p => p + 1)}
                                className="inline-flex items-center rounded border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

import React, { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import type {
    DateSelectArg,
    EventClickArg,
    EventInput
} from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

export const CalendarCustom: React.FC = () => {
    // Define state with the EventInput type from FullCalendar
    const [currentEvents, setCurrentEvents] = useState<EventInput[]>([
        {
            id: '1',
            title: 'Project Setup & Kickoff',
            start: new Date().toISOString().replace(/T.*$/, ''), // Today's date
            backgroundColor: '#6366f1',
            borderColor: '#6366f1',
        },
    ]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newEventData, setNewEventData] = useState({
        title: '',
        start: '',
        end: '',
        color: '#6366f1',
        allDay: true,
    });
    const [calendarApiRef, setCalendarApiRef] = useState<any>(null);

    // ADD EVENT
    const handleDateSelect = (selectInfo: DateSelectArg) => {
        setCalendarApiRef(selectInfo.view.calendar);

        // Setup initial modal form data from selection
        setNewEventData({
            title: '',
            start: selectInfo.startStr.slice(0, 16), // Slice correctly formats for datetime-local if needed
            end: selectInfo.endStr ? selectInfo.endStr.slice(0, 16) : '',
            color: '#6366f1',
            allDay: selectInfo.allDay,
        });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        if (calendarApiRef) {
            calendarApiRef.unselect(); // clear date selection
        }
    };

    const handleSaveEvent = (e: React.FormEvent) => {
        e.preventDefault();

        if (newEventData.title && calendarApiRef) {
            const newEvent: EventInput = {
                id: String(Date.now()),
                title: newEventData.title,
                start: newEventData.start,
                end: newEventData.end,
                allDay: newEventData.allDay,
                backgroundColor: newEventData.color,
                borderColor: newEventData.color,
            };

            // Update local state
            setCurrentEvents((prev) => [...prev, newEvent]);
            // Update the calendar UI immediately
            calendarApiRef.addEvent(newEvent);
        }
        handleCloseModal();
    };

    // DELETE EVENT
    const handleEventClick = (clickInfo: EventClickArg) => {
        if (
            window.confirm(
                `Are you sure you want to delete the event '${clickInfo.event.title}'?`
            )
        ) {
            clickInfo.event.remove();
            setCurrentEvents((prev) =>
                prev.filter((event) => event.id !== clickInfo.event.id)
            );
        }
    };

    // HANDLE EVENT DROP / RESIZE (Editing time/date)
    const handleEventChange = (changeInfo: any) => {
        console.log('Event updated:', changeInfo.event.toPlainObject());
        // Here you would typically send an API request to update your database
    };

    return (
        <div className="calendar-container">
            <div className="calendar-card">
                <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    headerToolbar={{
                        left: 'prev,next today',
                        center: 'title',
                        right: 'dayGridMonth,timeGridWeek,timeGridDay',
                    }}
                    initialView="dayGridMonth"
                    editable={true}
                    selectable={true}
                    selectMirror={true}
                    dayMaxEvents={4}
                    initialEvents={currentEvents}
                    select={handleDateSelect}
                    eventClick={handleEventClick}
                    eventChange={handleEventChange}
                    height="100%"
                />
            </div>

            {isModalOpen && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h2 className="modal-header">Create New Event</h2>
                        <form onSubmit={handleSaveEvent}>
                            <label>Title</label>
                            <input
                                type="text"
                                required
                                value={newEventData.title}
                                onChange={e => setNewEventData({ ...newEventData, title: e.target.value })}
                                placeholder="Enter task or event title"
                                autoFocus
                            />

                            <label>Start</label>
                            <input
                                type={newEventData.allDay ? "date" : "datetime-local"}
                                required
                                value={newEventData.start}
                                onChange={e => setNewEventData({ ...newEventData, start: e.target.value })}
                            />

                            <label>End</label>
                            <input
                                type={newEventData.allDay ? "date" : "datetime-local"}
                                value={newEventData.end}
                                onChange={e => setNewEventData({ ...newEventData, end: e.target.value })}
                            />

                            <label>Event Color</label>
                            <input
                                type="color"
                                value={newEventData.color}
                                onChange={e => setNewEventData({ ...newEventData, color: e.target.value })}
                                style={{ padding: '0.2rem', height: '45px', cursor: 'pointer' }}
                            />

                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Create Event
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CalendarCustom;
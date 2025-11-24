import React, { useMemo } from 'react';
import {
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameDay,
  differenceInMinutes,
  startOfDay,
  set,
  addMinutes
} from 'date-fns';
import { CalendarEvent } from '../types';
import { toWallTime, fromWallTime } from '../utils/timezone';
import { getEventsForRange } from '../utils/recurrence';

interface WeekViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onDateClick: (date: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
  onEventUpdate: (event: CalendarEvent) => void;
  timezone: string;
  draftEvent?: CalendarEvent | null;
}

export const WeekView: React.FC<WeekViewProps> = ({
  currentDate,
  events,
  onDateClick,
  onEventClick,
  onEventUpdate,
  timezone,
  draftEvent
}) => {
  const startDate = startOfWeek(currentDate);
  const endDate = endOfWeek(currentDate);
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const nowZoned = toWallTime(new Date(), timezone);

  const visibleEvents = useMemo(() => {
    return getEventsForRange(events, startDate, endDate, timezone);
  }, [events, startDate, endDate, timezone]);

  const getEventStyle = (event: CalendarEvent) => {
    const zonedStart = toWallTime(event.start, timezone);
    const zonedEnd = toWallTime(event.end, timezone);
    const startMinutes = differenceInMinutes(zonedStart, startOfDay(zonedStart));
    const durationMinutes = differenceInMinutes(zonedEnd, zonedStart);
    
    return {
      top: `${(startMinutes / 60) * 60}px`,
      height: `${Math.max((durationMinutes / 60) * 60, 20)}px`,
    };
  };

  const handleDragStart = (e: React.DragEvent, event: CalendarEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetY = e.clientY - rect.top;

    const data = {
        id: event.id,
        offsetY: offsetY
    };
    e.dataTransfer.setData('application/json', JSON.stringify(data));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, day: Date) => {
    e.preventDefault();
    try {
        const data = JSON.parse(e.dataTransfer.getData('application/json'));
        const eventId = data.id;
        const offsetY = data.offsetY;

        const event = events.find(ev => ev.id === eventId);
        
        if (event) {
            const rect = e.currentTarget.getBoundingClientRect();
            const y = e.clientY - rect.top;
            const correctedY = y - offsetY;
            const minutesFromMidnight = Math.max(0, Math.floor(correctedY));
            const snappedMinutes = Math.round(minutesFromMidnight / 30) * 30;
            
            const currentZonedStart = toWallTime(event.start, timezone);
            const currentZonedEnd = toWallTime(event.end, timezone);
            const duration = differenceInMinutes(currentZonedEnd, currentZonedStart);
            
            const newZonedStart = set(day, {
                hours: Math.floor(snappedMinutes / 60),
                minutes: snappedMinutes % 60
            });
            
            const newZonedEnd = addMinutes(newZonedStart, duration);
            
            onEventUpdate({
                ...event,
                start: fromWallTime(newZonedStart, timezone).toISOString(),
                end: fromWallTime(newZonedEnd, timezone).toISOString()
            });
        }
    } catch (err) {
        console.error("Failed to parse drop data", err);
    }
  };

  const handleGridClick = (e: React.MouseEvent, day: Date) => {
    if (e.target !== e.currentTarget) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    
    const minutesFromMidnight = Math.max(0, Math.floor(y));
    const snappedMinutes = Math.floor(minutesFromMidnight / 30) * 30;

    const clickedDate = set(day, {
        hours: Math.floor(snappedMinutes / 60),
        minutes: snappedMinutes % 60,
        seconds: 0,
        milliseconds: 0
    });
    
    onDateClick(clickedDate);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white dark:bg-gray-900 transition-colors duration-200">
      {/* Scrollable Container for both Header and Grid */}
      <div className="flex-1 overflow-auto no-scrollbar relative">
         <div className="min-w-[700px] flex flex-col h-full"> {/* min-w enforces scroll on mobile */}
            
            {/* Header Row (Sticky Top) */}
            <div className="flex border-b border-gray-200 dark:border-gray-700 pl-14 pr-2 sticky top-0 bg-white dark:bg-gray-900 z-20">
                {days.map((day) => {
                const isTodayZoned = isSameDay(day, nowZoned);
                return (
                    <div
                        key={day.toString()}
                        className="flex-1 py-3 text-center border-l border-gray-100 dark:border-gray-800"
                    >
                        <div className={`text-xs font-semibold uppercase mb-1 ${isTodayZoned ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
                            {format(day, 'EEE')}
                        </div>
                        <div className={`text-xl inline-flex items-center justify-center w-10 h-10 rounded-full ${
                            isTodayZoned ? 'bg-blue-600 text-white' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer'
                        }`}
                        onClick={() => onDateClick(day)}
                        >
                            {format(day, 'd')}
                        </div>
                    </div>
                );
                })}
            </div>

            {/* Time Grid */}
            <div className="flex relative min-h-[1440px]" style={{ height: '1440px' }}>
                {/* Time Column (Sticky Left) */}
                <div className="w-14 flex-shrink-0 flex flex-col border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 sticky left-0 z-10 transition-colors duration-200">
                    {hours.map((hour) => (
                    <div key={hour} className="h-[60px] text-right pr-2 text-xs text-gray-500 dark:text-gray-400 relative -top-2">
                        {hour === 0 ? '' : format(new Date().setHours(hour, 0, 0, 0), 'h a')}
                    </div>
                    ))}
                </div>

                {/* Days Columns */}
                {days.map((day) => {
                    const dayEvents = visibleEvents.filter((event) => {
                        const zonedStart = toWallTime(event.start, timezone);
                        return isSameDay(zonedStart, day);
                    });
                    
                    let draftEventForDay: CalendarEvent | null = null;
                    if (draftEvent) {
                        const zonedDraftStart = toWallTime(draftEvent.start, timezone);
                        if (isSameDay(zonedDraftStart, day)) {
                            draftEventForDay = draftEvent;
                        }
                    }
                    
                    return (
                    <div 
                        key={day.toString()} 
                        className="flex-1 relative border-r border-gray-100 dark:border-gray-800 cursor-pointer"
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, day)}
                        onClick={(e) => handleGridClick(e, day)}
                    >
                        {hours.map((hour) => (
                        <React.Fragment key={hour}>
                            <div
                            className="absolute w-full border-b border-gray-100 dark:border-gray-800 pointer-events-none"
                            style={{ top: `${hour * 60}px` }}
                            />
                            <div
                            className="absolute w-full border-b border-gray-50 dark:border-gray-800/50 border-dashed pointer-events-none"
                            style={{ top: `${hour * 60 + 30}px` }}
                            />
                        </React.Fragment>
                        ))}

                        {dayEvents.map((event, index) => {
                            const isBeingEdited = draftEvent?.id === event.id;
                            const zonedStart = toWallTime(event.start, timezone);
                            const zonedEnd = toWallTime(event.end, timezone);
                            
                            return (
                                <div
                                    key={`${event.id}-${index}`}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, event)}
                                    onClick={(e) => {
                                    e.stopPropagation();
                                    onEventClick(event);
                                    }}
                                    style={getEventStyle(event)}
                                    className={`absolute inset-x-0.5 md:inset-x-1 rounded p-1 text-xs text-white overflow-hidden cursor-move hover:brightness-95 hover:z-20 transition-all shadow-sm ${event.color} border border-white/20 ${isBeingEdited ? 'ring-2 ring-blue-500 z-30' : ''}`}
                                >
                                    <div className="font-semibold leading-tight flex items-center justify-between">
                                        <span className="truncate">{event.title}</span>
                                        {event.recurrence && <span className="text-[9px] opacity-75">↻</span>}
                                    </div>
                                    <div className="text-[10px] opacity-90 leading-tight mt-0.5 truncate">
                                        {format(zonedStart, 'h:mm a')} - {format(zonedEnd, 'h:mm a')}
                                    </div>
                                </div>
                            );
                        })}

                        {draftEventForDay && draftEventForDay.id === 'draft-new-event' && (
                            <div
                                style={getEventStyle(draftEventForDay)}
                                className={`absolute inset-x-0.5 md:inset-x-1 rounded p-1 text-xs text-white overflow-hidden pointer-events-none z-30 ${draftEventForDay.color}`}
                            >
                                <div className="font-semibold leading-tight">{draftEventForDay.title}</div>
                                <div className="text-[10px] opacity-90 leading-tight mt-0.5">
                                {format(toWallTime(draftEventForDay.start, timezone), 'h:mm a')}
                                </div>
                            </div>
                        )}
                    </div>
                    );
                })}
            </div>
         </div>
      </div>
    </div>
  );
};
import React, { useMemo } from 'react';
import {
  format,
  isSameDay,
  differenceInMinutes,
  startOfDay,
  set,
  addMinutes,
  startOfDay as getStartOfDay,
  endOfDay as getEndOfDay
} from 'date-fns';
import { CalendarEvent } from '../types';
import { toWallTime, fromWallTime } from '../utils/timezone';
import { getEventsForRange } from '../utils/recurrence';

interface DayViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onDateClick: (date: Date) => void; 
  onEventClick: (event: CalendarEvent) => void;
  onEventUpdate: (event: CalendarEvent) => void;
  timezone: string;
  draftEvent?: CalendarEvent | null;
}

export const DayView: React.FC<DayViewProps> = ({
  currentDate,
  events,
  onDateClick,
  onEventClick,
  onEventUpdate,
  timezone,
  draftEvent
}) => {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  
  const visibleEvents = useMemo(() => {
    const start = getStartOfDay(currentDate);
    const end = getEndOfDay(currentDate);
    return getEventsForRange(events, start, end, timezone);
  }, [events, currentDate, timezone]);

  const dayEvents = visibleEvents.filter((event) => {
      const zonedStart = toWallTime(event.start, timezone);
      return isSameDay(zonedStart, currentDate);
  });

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

  const handleDrop = (e: React.DragEvent) => {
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
            
            const newZonedStart = set(currentDate, {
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

  const handleGridClick = (e: React.MouseEvent) => {
    if (e.target !== e.currentTarget) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    
    const minutesFromMidnight = Math.max(0, Math.floor(y));
    const snappedMinutes = Math.floor(minutesFromMidnight / 30) * 30;

    const clickedDate = set(currentDate, {
        hours: Math.floor(snappedMinutes / 60),
        minutes: snappedMinutes % 60,
        seconds: 0,
        milliseconds: 0
    });
    
    onDateClick(clickedDate);
  };

  let draftEventForDay: CalendarEvent | null = null;
  if (draftEvent) {
      const zonedDraftStart = toWallTime(draftEvent.start, timezone);
      if (isSameDay(zonedDraftStart, currentDate)) {
          draftEventForDay = draftEvent;
      }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white dark:bg-gray-900 transition-colors duration-200">
      {/* Header */}
      <div className="pl-16 md:pl-20 py-4 border-b border-gray-200 dark:border-gray-700">
         <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">{format(currentDate, 'EEEE')}</div>
         <div className="text-3xl font-normal text-gray-800 dark:text-white">{format(currentDate, 'd')}</div>
         <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">{timezone.replace(/_/g, ' ')}</div>
      </div>

      <div className="flex-1 overflow-y-auto relative no-scrollbar">
        <div className="flex relative min-h-[1440px]" style={{ height: '1440px' }}>
          {/* Time Column */}
          <div className="w-16 md:w-20 flex-shrink-0 flex flex-col border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 sticky left-0 z-10 transition-colors duration-200">
            {hours.map((hour) => (
              <div key={hour} className="h-[60px] text-right pr-2 md:pr-4 text-xs text-gray-500 dark:text-gray-400 relative -top-2">
                {hour === 0 ? '' : format(new Date().setHours(hour, 0, 0, 0), 'h a')}
              </div>
            ))}
          </div>

          {/* Events Area */}
          <div 
            className="flex-1 relative cursor-pointer"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={handleGridClick}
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
              const zonedStart = toWallTime(event.start, timezone);
              const zonedEnd = toWallTime(event.end, timezone);
              const isBeingEdited = draftEvent?.id === event.id;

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
                    className={`absolute left-2 right-4 rounded-md p-2 text-white overflow-hidden cursor-move hover:brightness-95 shadow-sm border-l-4 border-white/30 ${event.color} ${isBeingEdited ? 'ring-2 ring-blue-500 z-30' : ''}`}
                >
                    <div className="font-semibold text-sm flex items-center justify-between">
                        <span className="truncate">{event.title}</span>
                        {event.recurrence && <span className="text-[10px] opacity-75">↻</span>}
                    </div>
                    <div className="text-xs opacity-90 mt-1 truncate">
                        {format(zonedStart, 'h:mm a')} - {format(zonedEnd, 'h:mm a')}
                    </div>
                    {event.description && <div className="text-xs mt-2 opacity-80 truncate hidden md:block">{event.description}</div>}
                </div>
              );
            })}
            
             {draftEventForDay && draftEventForDay.id === 'draft-new-event' && (
                <div
                    style={getEventStyle(draftEventForDay)}
                    className={`absolute left-2 right-4 rounded-md p-2 text-white overflow-hidden pointer-events-none z-30 ${draftEventForDay.color}`}
                >
                     <div className="font-semibold text-sm">{draftEventForDay.title}</div>
                    <div className="text-xs opacity-90 mt-1">
                        {format(toWallTime(draftEventForDay.start, timezone), 'h:mm a')}
                    </div>
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};
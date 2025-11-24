import React, { useMemo } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  format,
  set,
  getHours,
  getMinutes,
  differenceInMinutes,
  addMinutes
} from 'date-fns';
import { CalendarEvent } from '../types';
import { toWallTime, fromWallTime } from '../utils/timezone';
import { getEventsForRange } from '../utils/recurrence';

interface MonthViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onDateClick: (date: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
  onEventUpdate: (event: CalendarEvent) => void;
  timezone: string;
  draftEvent?: CalendarEvent | null;
}

export const MonthView: React.FC<MonthViewProps> = ({
  currentDate,
  events,
  onDateClick,
  onEventClick,
  onEventUpdate,
  timezone,
  draftEvent
}) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const nowZoned = toWallTime(new Date(), timezone);

  const visibleEvents = useMemo(() => {
    return getEventsForRange(events, startDate, endDate, timezone);
  }, [events, startDate, endDate, timezone]);

  const handleDragStart = (e: React.DragEvent, event: CalendarEvent) => {
    const data = {
        id: event.id,
        offsetY: 0 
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
        const event = events.find(ev => ev.id === eventId);
        
        if (event) {
            const currentZonedStart = toWallTime(event.start, timezone);
            const currentZonedEnd = toWallTime(event.end, timezone);
            const duration = differenceInMinutes(currentZonedEnd, currentZonedStart);
            
            const newZonedStart = set(day, {
                hours: getHours(currentZonedStart),
                minutes: getMinutes(currentZonedStart)
            });
            
            const newZonedEnd = addMinutes(newZonedStart, duration);
            
            onEventUpdate({
                ...event,
                start: fromWallTime(newZonedStart, timezone).toISOString(),
                end: fromWallTime(newZonedEnd, timezone).toISOString()
            });
        }
    } catch (err) {
        console.error("Failed to parse drag data", err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 transition-colors duration-200">
      {/* Weekday Headers */}
      <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 z-10">
        {weekDays.map((day) => (
          <div key={day} className="py-2 text-center text-[10px] md:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            <span className="hidden md:inline">{day}</span>
            <span className="md:hidden">{day.charAt(0)}</span>
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="flex-1 grid grid-cols-7 grid-rows-5 md:grid-rows-6">
        {days.map((day, idx) => {
          const dayEvents = visibleEvents.filter((event) => {
             const zonedStart = toWallTime(event.start, timezone);
             return isSameDay(zonedStart, day);
          });
          
          let isDraftDay = false;
          if (draftEvent) {
             const zonedDraftStart = toWallTime(draftEvent.start, timezone);
             isDraftDay = isSameDay(zonedDraftStart, day);
          }

          const isCurrentMonth = isSameMonth(day, monthStart);
          const isTodayDate = isSameDay(day, nowZoned);

          return (
            <div
              key={day.toString()}
              className={`min-h-[60px] md:min-h-[80px] border-b border-r border-gray-100 dark:border-gray-800 p-0.5 md:p-1 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer flex flex-col gap-0.5 md:gap-1 ${
                !isCurrentMonth ? 'bg-gray-50/50 dark:bg-gray-800/30' : ''
              } ${isDraftDay ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''}`}
              onClick={() => onDateClick(day)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, day)}
            >
              <div className="text-center mb-0.5">
                <span
                  className={`text-[10px] md:text-xs font-medium w-5 h-5 md:w-6 md:h-6 inline-flex items-center justify-center rounded-full ${
                    isTodayDate
                      ? 'bg-blue-600 text-white'
                      : !isCurrentMonth
                      ? 'text-gray-400 dark:text-gray-600'
                      : 'text-gray-700 dark:text-gray-300'
                  } ${isDraftDay && !isTodayDate ? 'bg-blue-200 text-blue-700 dark:bg-blue-900 dark:text-blue-200' : ''}`}
                >
                  {format(day, 'd')}
                </span>
              </div>
              
              <div className="flex-1 flex flex-col gap-0.5 md:gap-1 overflow-hidden">
                {dayEvents.slice(0, 4).map((event, index) => {
                    const zonedStart = toWallTime(event.start, timezone);
                    return (
                        <div
                            key={`${event.id}-${index}`}
                            draggable
                            onDragStart={(e) => handleDragStart(e, event)}
                            onClick={(e) => {
                            e.stopPropagation();
                            onEventClick(event);
                            }}
                            className={`hidden md:block text-xs px-1.5 py-0.5 rounded truncate font-medium text-white cursor-move hover:opacity-90 ${event.color} ${draftEvent?.id === event.id ? 'ring-2 ring-blue-500' : ''}`}
                            title={`${event.title} (${format(zonedStart, 'HH:mm')})`}
                        >
                            <span className="font-semibold mr-1 text-[10px]">{format(zonedStart, 'h:mma').toLowerCase()}</span>
                            {event.title}
                            {event.recurrence && <span className="ml-1 opacity-75">↻</span>}
                        </div>
                    );
                })}
                {/* Mobile Dots */}
                <div className="md:hidden flex flex-wrap justify-center gap-0.5 content-start">
                    {dayEvents.slice(0, 6).map((event, i) => (
                        <div key={i} className={`w-1.5 h-1.5 rounded-full ${event.color.replace('bg-', 'bg-')}`} />
                    ))}
                    {dayEvents.length > 6 && <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />}
                </div>

                {dayEvents.length > 4 && (
                   <div className="hidden md:block text-[10px] text-gray-500 dark:text-gray-400 pl-1 font-medium hover:text-gray-700 dark:hover:text-gray-200">
                     {dayEvents.length - 4} more...
                   </div>
                )}
                
                {isDraftDay && draftEvent?.id === 'draft-new-event' && (
                     <>
                        <div className="hidden md:block text-xs px-1.5 py-0.5 rounded truncate font-medium text-blue-700 dark:text-blue-200 border border-blue-400 border-dashed bg-blue-100 dark:bg-blue-900/50">
                             <span className="font-semibold mr-1 text-[10px]">
                               {format(toWallTime(draftEvent.start, timezone), 'h:mma').toLowerCase()}
                             </span>
                             {draftEvent.title}
                        </div>
                        <div className="md:hidden w-1.5 h-1.5 mx-auto rounded-full border border-blue-500 bg-transparent" />
                    </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
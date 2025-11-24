import React, { useState, useEffect } from 'react';
import { X, Trash2, Calendar as CalendarIcon, Download, Repeat, AlignLeft, Clock } from 'lucide-react';
import { format, addHours } from 'date-fns';
import { CalendarEvent, RecurrenceFrequency } from '../types';
import { downloadICS } from '../utils/ics';
import { toWallTime, fromWallTime } from '../utils/timezone';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: CalendarEvent) => void;
  onDelete: (id: string) => void;
  initialDate?: Date;
  existingEvent?: CalendarEvent | null;
  timezone: string;
}

const COLORS = [
  'bg-blue-500', 'bg-red-500', 'bg-green-500', 'bg-yellow-500', 
  'bg-purple-500', 'bg-indigo-500', 'bg-pink-500', 'bg-gray-500'
];

export const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialDate,
  existingEvent,
  timezone
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  
  // Recurrence State
  const [isRecurring, setIsRecurring] = useState(false);
  const [freq, setFreq] = useState<RecurrenceFrequency>('weekly');
  const [interval, setInterval] = useState(1);
  const [recurrenceEnd, setRecurrenceEnd] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (existingEvent) {
        const zonedStart = toWallTime(existingEvent.start, timezone);
        const zonedEnd = toWallTime(existingEvent.end, timezone);

        setTitle(existingEvent.title);
        setDescription(existingEvent.description);
        setStart(format(zonedStart, "yyyy-MM-dd'T'HH:mm"));
        setEnd(format(zonedEnd, "yyyy-MM-dd'T'HH:mm"));
        setColor(existingEvent.color);

        if (existingEvent.recurrence) {
          setIsRecurring(true);
          setFreq(existingEvent.recurrence.frequency);
          setInterval(existingEvent.recurrence.interval);
          if (existingEvent.recurrence.until) {
             const zonedUntil = toWallTime(existingEvent.recurrence.until, timezone);
             setRecurrenceEnd(format(zonedUntil, "yyyy-MM-dd"));
          } else {
             setRecurrenceEnd('');
          }
        } else {
          setIsRecurring(false);
          setFreq('weekly');
          setInterval(1);
          setRecurrenceEnd('');
        }
      } else {
        let startDate = initialDate || new Date();
        
        if (!initialDate) {
            const nowZoned = toWallTime(new Date(), timezone);
            nowZoned.setMinutes(0, 0, 0);
            startDate = addHours(nowZoned, 1);
        }

        const endDate = addHours(startDate, 1);

        setTitle('');
        setDescription('');
        setStart(format(startDate, "yyyy-MM-dd'T'HH:mm"));
        setEnd(format(endDate, "yyyy-MM-dd'T'HH:mm"));
        setColor(COLORS[0]);
        
        setIsRecurring(false);
        setFreq('weekly');
        setInterval(1);
        setRecurrenceEnd('');
      }
    }
  }, [isOpen, existingEvent, initialDate, timezone]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = title.trim() || '(No Title)';
    
    if (!start || !end) return;

    const utcStart = fromWallTime(start, timezone);
    const utcEnd = fromWallTime(end, timezone);

    let recurrence = undefined;
    if (isRecurring) {
      recurrence = {
        frequency: freq,
        interval: Number(interval),
        until: recurrenceEnd ? fromWallTime(recurrenceEnd + 'T23:59:59', timezone).toISOString() : undefined
      };
    }

    onSave({
      id: existingEvent?.id || crypto.randomUUID(),
      title: finalTitle,
      description,
      start: utcStart.toISOString(),
      end: utcEnd.toISOString(),
      color,
      recurrence
    });
    onClose();
  };

  const handleDelete = () => {
    if (existingEvent && window.confirm("Are you sure you want to delete this event?")) {
        onDelete(existingEvent.id);
        onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm p-0 md:p-4 animate-fade-in">
      {/* 
        Container: 
        - Mobile: Full width, fills height (minus some top margin usually), rounded top
        - Desktop: Centered, max width, max height with internal scroll
      */}
      <div className="bg-white dark:bg-gray-900 w-full h-[95vh] md:h-auto md:max-h-[85vh] md:max-w-lg rounded-t-2xl md:rounded-xl shadow-2xl flex flex-col overflow-hidden transition-all">
        
        {/* Header - Fixed */}
        <div className="px-4 py-3 flex justify-between items-center border-b border-gray-100 dark:border-gray-800 flex-shrink-0 bg-white dark:bg-gray-900 z-10">
          <button
              onClick={onClose}
              className="p-2 -ml-2 text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
              type="button"
            >
              <X size={20} />
          </button>
          
          <div className="flex gap-1 items-center">
             {existingEvent && (
               <>
                <button
                  onClick={() => downloadICS(existingEvent)}
                  className="p-2 text-gray-500 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors hidden sm:block"
                  title="Download .ics"
                  type="button"
                >
                  <Download size={18} />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-2 text-gray-500 dark:text-gray-300 hover:text-red-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                  title="Delete event"
                  type="button"
                >
                  <Trash2 size={18} />
                </button>
              </>
            )}
            <button
                type="button"
                onClick={handleSubmit}
                className="ml-2 px-6 py-1.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 font-medium transition-colors shadow-sm text-sm"
            >
                Save
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-0">
          <form onSubmit={handleSubmit} className="p-5 pb-10 space-y-6">
            
            {/* Title Input */}
            <div>
              <input
                type="text"
                placeholder="Add title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-2xl font-normal text-gray-900 dark:text-white bg-transparent border-0 border-b-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 focus:ring-0 px-0 py-2 placeholder-gray-400 transition-colors"
                autoFocus
              />
            </div>

            {/* Details Grid */}
            <div className="space-y-5">
                
                {/* Time Section */}
                <div className="flex gap-4">
                    <div className="w-5 pt-3 text-gray-400">
                        <Clock size={20} />
                    </div>
                    <div className="flex-1 space-y-2 pt-1">
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="flex-1 relative">
                                <input
                                    type="datetime-local"
                                    value={start}
                                    onChange={(e) => setStart(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-0 rounded-md text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 py-2 px-3"
                                    required
                                />
                            </div>
                            <div className="hidden sm:flex items-center text-gray-400">-</div>
                            <div className="flex-1 relative">
                                <input
                                    type="datetime-local"
                                    value={end}
                                    onChange={(e) => setEnd(e.target.value)}
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-0 rounded-md text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 py-2 px-3"
                                    required
                                />
                            </div>
                        </div>
                        <div className="text-xs text-gray-400 pl-1">{timezone.replace(/_/g, ' ')}</div>
                    </div>
                </div>

                {/* Recurrence Section */}
                <div className="flex gap-4">
                    <div className="w-5 pt-1 text-gray-400">
                        <Repeat size={20} />
                    </div>
                    <div className="flex-1">
                        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                            <input 
                                type="checkbox" 
                                checked={isRecurring} 
                                onChange={(e) => setIsRecurring(e.target.checked)}
                                className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                            />
                            <span>Repeat event</span>
                        </label>
                        
                        {isRecurring && (
                        <div className="mt-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 grid grid-cols-2 gap-3 animate-fade-in">
                            <div className="col-span-2 sm:col-span-1">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Frequency</label>
                                <select 
                                    value={freq} 
                                    onChange={(e) => setFreq(e.target.value as RecurrenceFrequency)}
                                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-xs rounded-md p-2"
                                >
                                    <option value="daily">Daily</option>
                                    <option value="weekly">Weekly</option>
                                    <option value="monthly">Monthly</option>
                                    <option value="yearly">Yearly</option>
                                </select>
                            </div>
                            <div className="col-span-2 sm:col-span-1">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Every</label>
                                <div className="flex items-center gap-2">
                                    <input 
                                        type="number" 
                                        min="1" 
                                        value={interval} 
                                        onChange={(e) => setInterval(Number(e.target.value))}
                                        className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-xs rounded-md p-2"
                                    />
                                    <span className="text-xs text-gray-500">{freq.slice(0, -2)}(s)</span>
                                </div>
                            </div>
                            <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-500 mb-1">Ends On (Optional)</label>
                                <input 
                                    type="date"
                                    value={recurrenceEnd}
                                    onChange={(e) => setRecurrenceEnd(e.target.value)}
                                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-xs rounded-md p-2"
                                />
                            </div>
                        </div>
                        )}
                    </div>
                </div>

                {/* Color Section */}
                <div className="flex gap-4 items-start pt-1">
                    <div className="w-5 pt-1 flex justify-center text-gray-400">
                        <div className={`w-4 h-4 rounded-full ${color} shadow-sm`}></div>
                    </div>
                    <div className="flex-1 flex flex-wrap gap-2">
                        {COLORS.map((c) => (
                            <button
                            key={c}
                            type="button"
                            onClick={() => setColor(c)}
                            className={`w-6 h-6 rounded-full ${c} ${color === c ? 'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-gray-900 scale-110' : 'hover:scale-110 opacity-70 hover:opacity-100'} transition-all`}
                            />
                        ))}
                    </div>
                </div>

                {/* Description Section */}
                <div className="flex gap-4 pt-1">
                     <div className="w-5 pt-1 text-gray-400">
                        <AlignLeft size={20} />
                     </div>
                     <div className="flex-1">
                        <textarea
                            placeholder="Add description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full bg-gray-50 dark:bg-gray-800 border-0 rounded-lg text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 block p-3 min-h-[100px] resize-none"
                        />
                     </div>
                </div>

            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
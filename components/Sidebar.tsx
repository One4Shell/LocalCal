import React, { useRef, useMemo } from 'react';
import { Plus, Download, Upload, Globe, X } from 'lucide-react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths } from 'date-fns';
import { CalendarEvent } from '../types';
import { downloadDatabase } from '../utils/ics';
import { toWallTime } from '../utils/timezone';

interface SidebarProps {
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  isOpen: boolean;
  onClose: () => void;
  onCreateEvent: () => void;
  events: CalendarEvent[];
  onImportEvents: (events: CalendarEvent[]) => void;
  timezone: string;
  onTimezoneChange: (tz: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentDate,
  setCurrentDate,
  isOpen,
  onClose,
  onCreateEvent,
  events,
  onImportEvents,
  timezone,
  onTimezoneChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const supportedTimezones = useMemo(() => {
    // Cast to any to bypass TS error if ES2022 lib is missing
    const intl = Intl as any;
    if (intl.supportedValuesOf) {
      return intl.supportedValuesOf('timeZone') as string[];
    }
    return [Intl.DateTimeFormat().resolvedOptions().timeZone, 'UTC'];
  }, []);

  const miniMonthStart = startOfMonth(currentDate);
  const miniDays = eachDayOfInterval({
    start: startOfWeek(miniMonthStart),
    end: endOfWeek(endOfMonth(miniMonthStart))
  });

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = event.target?.result as string;
          const parsed = JSON.parse(json);
          if (Array.isArray(parsed)) {
            if (parsed.length > 0 && !parsed[0].id) {
               throw new Error("Invalid format");
            }
            onImportEvents(parsed);
            alert(`Successfully imported ${parsed.length} events.`);
          }
        } catch (err) {
          alert('Failed to parse JSON file.');
          console.error(err);
        }
      };
      reader.readAsText(file);
    }
  };

  const nowZoned = toWallTime(new Date(), timezone);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={onClose}
        />
      )}

      {/* Sidebar / Drawer */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 
        transform transition-transform duration-300 ease-in-out shadow-xl md:shadow-none
        md:relative md:transform-none md:w-64
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:hidden'}
      `}>
        <div className="p-4 flex flex-col h-full overflow-y-auto">
          {/* Mobile Header in Drawer */}
          <div className="flex justify-between items-center mb-6 md:hidden">
            <span className="text-xl font-semibold text-gray-800 dark:text-gray-100">LocalCal</span>
            <button onClick={onClose} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                <X size={20} />
            </button>
          </div>

          <button
            onClick={() => { onCreateEvent(); onClose(); }}
            className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 hover:shadow-md transition-all text-gray-700 dark:text-gray-200 font-medium py-3 px-6 rounded-full flex items-center justify-center gap-2 shadow-sm mb-6 flex-shrink-0"
          >
            <Plus className="text-google-red" />
            <span>Create</span>
          </button>

          {/* Mini Calendar */}
          <div className="mb-6 flex-shrink-0">
            <div className="flex justify-between items-center mb-4 px-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{format(currentDate, 'MMMM yyyy')}</span>
              <div className="flex gap-1">
                <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-gray-600 dark:text-gray-400">
                   <span className="text-xs">▼</span>
                </button>
                <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded text-gray-600 dark:text-gray-400 rotate-180">
                   <span className="text-xs">▼</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-y-2 text-center text-xs text-gray-600 dark:text-gray-400">
              {['S','M','T','W','T','F','S'].map(d => <span key={d} className="text-gray-400 dark:text-gray-500 w-8 h-8 flex items-center justify-center">{d}</span>)}
              {miniDays.map((day, idx) => (
                <button
                  key={idx}
                  onClick={() => { setCurrentDate(day); onClose(); }} // Close drawer on date select on mobile
                  className={`w-8 h-8 flex items-center justify-center rounded-full transition-colors ${
                    !isSameMonth(day, currentDate) ? 'text-gray-300 dark:text-gray-600' : 'text-gray-700 dark:text-gray-300'
                  } ${
                    isSameDay(day, currentDate)
                      ? 'bg-blue-100 text-blue-700 font-bold dark:bg-blue-900 dark:text-blue-200'
                      : isSameDay(day, nowZoned)
                      ? 'bg-blue-600 text-white dark:bg-blue-600 dark:text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {format(day, 'd')}
                </button>
              ))}
            </div>
          </div>
          
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6 space-y-4 flex-1">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <Globe size={14} />
                  <span>Timezone</span>
                </div>
                <select
                  value={timezone}
                  onChange={(e) => onTimezoneChange(e.target.value)}
                  className="w-full text-xs p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {supportedTimezones.map((tz) => (
                    <option key={tz} value={tz}>{tz.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>

              <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 mt-6">Data Management</h3>
              
              <button
                onClick={() => downloadDatabase(events)}
                className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 w-full p-2 rounded-md transition-colors"
              >
                <Download size={18} />
                Backup Data (.json)
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 w-full p-2 rounded-md transition-colors"
              >
                <Upload size={18} />
                Restore Data
              </button>
              <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImport}
                  accept=".json"
                  className="hidden"
              />
          </div>

          <div className="mt-4 text-xs text-gray-400 dark:text-gray-600">
             <p>LocalCal v1.1</p>
          </div>
        </div>
      </aside>
    </>
  );
};
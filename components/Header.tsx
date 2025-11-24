import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Menu, Calendar, Moon, Sun, MoreVertical, Check } from 'lucide-react';
import { format, addMonths, subMonths, addWeeks, subWeeks, addDays, subDays } from 'date-fns';
import { ViewMode } from '../types';

interface HeaderProps {
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  toggleSidebar: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentDate,
  setCurrentDate,
  viewMode,
  setViewMode,
  toggleSidebar,
  theme,
  toggleTheme
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handlePrev = () => {
    if (viewMode === 'month') setCurrentDate(subMonths(currentDate, 1));
    if (viewMode === 'week') setCurrentDate(subWeeks(currentDate, 1));
    if (viewMode === 'day') setCurrentDate(subDays(currentDate, 1));
  };

  const handleNext = () => {
    if (viewMode === 'month') setCurrentDate(addMonths(currentDate, 1));
    if (viewMode === 'week') setCurrentDate(addWeeks(currentDate, 1));
    if (viewMode === 'day') setCurrentDate(addDays(currentDate, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
    setIsMobileMenuOpen(false);
  };

  const handleViewChange = (mode: ViewMode) => {
    setViewMode(mode);
    setIsMobileMenuOpen(false);
  };

  const getTitle = () => {
    if (viewMode === 'day') return format(currentDate, 'MMMM d, yyyy');
    return format(currentDate, 'MMMM yyyy');
  };

  return (
    <header className="h-16 border-b border-gray-200 dark:border-gray-700 flex items-center px-3 md:px-4 justify-between bg-white dark:bg-gray-900 flex-shrink-0 z-20 relative transition-colors duration-200">
      {/* Left Section: Sidebar & Logo */}
      <div className="flex items-center gap-2 md:gap-4 shrink-0">
        <button onClick={toggleSidebar} className="p-2 -ml-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-600 dark:text-gray-300">
          <Menu size={24} />
        </button>
        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
           <Calendar className="text-blue-600 hidden md:block" size={32} />
           <span className="text-lg md:text-xl font-medium tracking-tight text-gray-600 dark:text-gray-200 truncate">LocalCal</span>
        </div>
      </div>

      {/* Center Section: Navigation */}
      <div className="flex items-center justify-center gap-1 md:gap-4 flex-1 mx-2 min-w-0">
        <div className="hidden md:block shrink-0">
            <button
            onClick={handleToday}
            className="border border-gray-300 dark:border-gray-600 px-3 py-1 md:px-4 md:py-2 rounded-md text-xs md:text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200"
            >
            Today
            </button>
        </div>
        
        <div className="flex items-center shrink-0">
          <button onClick={handlePrev} className="p-1 md:p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-600 dark:text-gray-300">
            <ChevronLeft size={20} />
          </button>
          <button onClick={handleNext} className="p-1 md:p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full text-gray-600 dark:text-gray-300">
            <ChevronRight size={20} />
          </button>
        </div>
        <h2 className="text-sm md:text-xl font-normal text-gray-700 dark:text-gray-200 whitespace-nowrap overflow-hidden text-ellipsis ml-1">
          {getTitle()}
        </h2>
      </div>

      {/* Right Section: Desktop Actions */}
      <div className="hidden md:flex items-center gap-2 md:gap-4 shrink-0">
         <button 
           onClick={toggleTheme} 
           className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
           title="Toggle theme"
         >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
         </button>
      
        <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-md flex">
          {(['day', 'week', 'month'] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-3 py-1.5 rounded text-sm font-medium capitalize transition-all ${
                viewMode === mode
                  ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200/50 dark:hover:bg-gray-700/50'
              }`}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1, mode === 'month' ? 5 : 3)}
            </button>
          ))}
        </div>
      </div>

      {/* Right Section: Mobile Menu Button */}
      <div className="md:hidden shrink-0">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 -mr-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
          >
              <MoreVertical size={24} />
          </button>
      </div>

      {/* Mobile Right Menu Dropdown */}
      {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <div 
                className="fixed inset-0 z-40 bg-transparent" 
                onClick={() => setIsMobileMenuOpen(false)}
            />
            {/* Menu */}
            <div className="absolute top-14 right-2 z-50 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-2 animate-fade-in flex flex-col">
                
                {/* View Switcher Mobile */}
                <div className="px-2 py-1 border-b border-gray-100 dark:border-gray-700 mb-1">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-2 mb-2 uppercase tracking-wider">View</p>
                    <div className="flex flex-col gap-1">
                        {(['day', 'week', 'month'] as ViewMode[]).map((mode) => (
                            <button
                            key={mode}
                            onClick={() => handleViewChange(mode)}
                            className={`px-3 py-2 text-left rounded-md text-sm font-medium capitalize transition-all flex justify-between items-center ${
                                viewMode === mode
                                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                            >
                            {mode}
                            {viewMode === mode && <Check size={14} />}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Actions Mobile */}
                <div className="flex flex-col p-1">
                    <button
                        onClick={handleToday}
                        className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md w-full text-left"
                    >
                        <Calendar size={16} />
                        Go to Today
                    </button>
                    <button
                        onClick={() => { toggleTheme(); setIsMobileMenuOpen(false); }}
                        className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md w-full text-left"
                    >
                        {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                        {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                    </button>
                </div>
            </div>
          </>
      )}
    </header>
  );
};

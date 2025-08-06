import React, { useMemo, useState } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import { useApp } from '../../context/AppContext';
import { formatCurrencyWithSymbol } from '../../utils/currency';
import { getCategoryIcon } from '../../constants/categories';
import TransactionForm from '../forms/TransactionForm';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

const CalendarView = () => {
  const { transactions, currency } = useApp();
  const [selectedDate, setSelectedDate] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [currentView, setCurrentView] = useState('month');
  const [currentDate, setCurrentDate] = useState(new Date());

  // Convert transactions to calendar events
  const events = useMemo(() => {
    return transactions.map(transaction => ({
      id: transaction.id,
      title: `${getCategoryIcon(transaction.category)} ${transaction.description}`,
      start: new Date(transaction.date),
      end: new Date(transaction.date),
      resource: transaction,
      className: transaction.type
    }));
  }, [transactions]);

  const handleSelectSlot = ({ start }) => {
    setSelectedDate(moment(start).format('YYYY-MM-DD'));
    setSelectedTransaction(null);
    setIsFormOpen(true);
  };

  const handleSelectEvent = (event) => {
    setSelectedTransaction(event.resource);
    setIsFormOpen(true);
  };

  const handleNavigate = (newDate, view, action) => {
    setCurrentDate(newDate);
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
  };

  const eventStyleGetter = (event) => {
    const backgroundColor = event.resource.type === 'income' ? '#10b981' : '#ef4444';
    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.8,
        border: 'none',
        display: 'block'
      }
    };
  };

  const CustomEvent = ({ event }) => (
    <div className="p-1">
      <div className="text-xs font-medium text-white truncate">
        {event.title}
      </div>
      <div className="text-xs text-white opacity-90">
        {event.resource.type === 'income' ? '+' : '-'}
        {formatCurrencyWithSymbol(event.resource.amount, currency)}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Calendar */}
      <div className="card p-6" style={{ height: '700px' }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          onNavigate={handleNavigate}
          onView={handleViewChange}
          view={currentView}
          date={currentDate}
          selectable
          eventPropGetter={eventStyleGetter}
          components={{
            event: CustomEvent
          }}
          views={['month', 'week', 'day']}
          popup
          step={60}
          showMultiDayTimes
          className="text-gray-900 dark:text-white"
          style={{ height: '600px' }}
        />
      </div>

      {/* Transaction Form Modal */}
      <TransactionForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedTransaction(null);
          setSelectedDate(null);
        }}
        transaction={selectedTransaction}
        initialDate={selectedDate}
      />
    </div>
  );
};

export default CalendarView;

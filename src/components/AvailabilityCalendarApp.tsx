"use client";

import React, { useState, useMemo } from "react";
import { format, parse, startOfWeek, getDay, isSameDay, parseISO, addMonths, subMonths, addWeeks, subWeeks, addDays, subDays, endOfWeek } from "date-fns";
import { enUS } from "date-fns/locale";
import { Calendar as CalendarIcon, X } from "lucide-react";

import { Calendar, dateFnsLocalizer, Views, EventProps } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const locales = {
  "en-US": enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales,
});

// Mock Data
const INVENTORY_MOCK = [
  { date: "2025-04-01", price: 45, booked: true, avatar: "https://i.pravatar.cc/150?u=1" },
  { date: "2025-04-09", price: 30, booked: false },
  { date: "2025-04-10", price: 30, booked: false },
  { date: "2025-04-11", price: 30, booked: false },
  { date: "2025-04-12", price: 30, booked: false },
  { date: "2025-04-13", price: 28, originalPrice: 30, discounted: true },
  { date: "2025-04-14", price: 30, booked: false },
  { date: "2025-04-15", price: 30, booked: false },
  { date: "2025-04-16", price: 30, booked: false },
];

const BARS_MOCK = [
  { id: "1", label: "Canon EOS R6 — Apr 6-10", start: "2025-04-08", end: "2025-04-13", color: "bg-[#a882ff]" },
  { id: "2", label: "", start: "2025-04-09", end: "2025-04-11", color: "bg-[#fbb9b9]" },
  { id: "3", label: "", start: "2025-04-09", end: "2025-04-14", color: "bg-[#8b91a3]" },
  { id: "4", label: "Canon EOS R6 — Apr 6-10", start: "2025-04-09T02:00:00", end: "2025-04-09T03:30:00", color: "bg-[#6be0b5]", allDay: false },
  { id: "5", label: "DJI Mavic Pro", start: "2025-04-11T13:00:00", end: "2025-04-11T16:00:00", color: "bg-[#f2a856]", allDay: false },
];

const CustomEventComponent = ({ event }: EventProps<any>) => {
  if (event.isPrice) {
    return (
      <div className="flex flex-col items-center justify-center p-0.5 w-full bg-transparent mt-4">
        {event.avatar && <img src={event.avatar} alt="User" className="w-6 h-6 rounded-full object-cover mb-1" />}
        {event.booked && <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-[2px] rounded-full mb-1">Booked</span>}
        <span className={`text-xs font-semibold ${event.booked ? 'text-neutral-800' : 'text-[#5438d4]'}`}>{event.title}/day</span>
        {event.discounted && <span className="text-[10px] text-neutral-400 line-through">${event.originalPrice}/day</span>}
      </div>
    );
  }

  return (
    <div className={`flex items-center px-2 py-1 rounded shadow-sm w-full h-full min-h-[22px] ${event.color}`}>
      <span className="text-[11px] font-semibold text-white whitespace-nowrap overflow-hidden text-ellipsis">
        {event.title}
      </span>
    </div>
  );
};

export function AvailabilityCalendarApp({ onClose }: { onClose?: () => void }) {
  const [listingType, setListingType] = useState<"individual" | "all">("individual");
  const [viewMode, setViewMode] = useState<any>(Views.MONTH);
  const [date, setDate] = useState<Date>(new Date(2025, 3, 1)); // April 2025 map

  const isBarView = listingType === "all";

  // Navigation Handlers
  const handlePrevious = () => {
    if (viewMode === Views.MONTH) setDate(prev => subMonths(prev, 1));
    else if (viewMode === Views.WEEK) setDate(prev => subWeeks(prev, 1));
    else setDate(prev => subDays(prev, 1));
  };
  const handleNext = () => {
    if (viewMode === Views.MONTH) setDate(prev => addMonths(prev, 1));
    else if (viewMode === Views.WEEK) setDate(prev => addWeeks(prev, 1));
    else setDate(prev => addDays(prev, 1));
  };

  const getHeaderTitle = () => {
    if (viewMode === Views.MONTH) return format(date, "MMMM, yyyy");
    if (viewMode === Views.WEEK) return `${format(startOfWeek(date), "MMM d")} - ${format(endOfWeek(date), "MMM d, yyyy")}`;
    return format(date, "EEEE, MMMM d, yyyy");
  };

  // Convert Mocks to RBC Events
  const events = useMemo(() => {
    if (isBarView) {
      return BARS_MOCK.map(b => ({
        ...b,
        title: b.label,
        start: parseISO(b.start),
        end: b.allDay === false ? parseISO(b.end) : addDays(parseISO(b.end), 1),
        allDay: b.allDay !== false,
      }));
    } else {
      return INVENTORY_MOCK.map(m => ({
        id: m.date,
        title: "$" + m.price,
        originalPrice: m.originalPrice,
        discounted: m.discounted,
        booked: m.booked,
        avatar: m.avatar,
        start: parseISO(m.date),
        end: parseISO(m.date),
        allDay: true,
        isPrice: true,
      }));
    }
  }, [isBarView]);

  return (
    <div className="flex flex-col w-full h-full text-neutral-900 font-sans max-h-[90vh] overflow-y-auto bg-white">
      {/* Structural Overrides to coerce RBC into sleek Tailwind designs */}
      <style dangerouslySetInnerHTML={{ __html: `
        .rbc-month-view { border-radius: 0.5rem; border: 1px solid #e5e5e5; overflow: hidden; background: white; }
        .rbc-header { padding: 12px 0; font-size: 10px; font-weight: 600; text-transform: uppercase; color: #a3a3a3; border-bottom: 1px solid #f5f5f5; border-left: none; }
        .rbc-month-row { border-top: none; }
        .rbc-day-bg + .rbc-day-bg { border-left: 1px solid #f5f5f5; }
        .rbc-day-bg { transition: background 0.15s ease; }
        .rbc-day-bg:hover { background-color: #f9fafb; }
        .rbc-today { background-color: #f8f7ff !important; }
        .rbc-date-cell { padding: 4px 8px; font-size: 14px; font-weight: 500; color: #171717; text-align: left; }
        .rbc-off-range-bg { background-color: #fafafa; }
        .rbc-off-range { color: #d4d4d4; }
        .rbc-event { background: transparent; padding: 0; outline: none; border: none; }
        .rbc-event-allday { margin-bottom: 4px; }
        .rbc-row-segment .rbc-event-content { display: block; overflow: visible; }
        /* Week/Day Overrides */
        .rbc-time-view { border-radius: 0.5rem; border: 1px solid #e5e5e5; background: white; }
        .rbc-time-header { border-bottom: 1px solid #f5f5f5; }
        .rbc-time-header-content { border-left: 1px solid #f5f5f5; }
        .rbc-time-content { border-top: 1px solid #f5f5f5; }
        .rbc-timeslot-group { border-bottom: 1px solid #f5f5f5; min-height: 80px; }
        .rbc-time-gutter .rbc-timeslot-group { border-bottom: none; font-size: 11px; color: #a3a3a3; font-weight: 500; display: flex; align-items: flex-start; justify-content: center; padding-top: 8px; }
      `}} />

      {/* Header */}
      <div className="flex flex-row items-start justify-between p-4 md:p-6 pb-4">
        <div className="flex gap-3 md:gap-4 items-start">
          <div className="p-2 border rounded-xl border-neutral-200 shrink-0">
            <CalendarIcon className="w-5 h-5 text-neutral-600" />
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="text-lg md:text-xl font-semibold leading-tight">Availability calendar</h2>
            <p className="text-xs md:text-sm text-neutral-500">Create your company profile for free in less than 5 minutes.</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 text-neutral-400 hover:text-neutral-800 rounded-full hover:bg-neutral-100 transition-colors shrink-0">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="h-px bg-neutral-100 w-full" />

      {/* Filters */}
      <div className="p-4 md:p-6 pb-2 flex flex-wrap items-center gap-4">
        <Select value={listingType} onValueChange={(v) => setListingType(v as "individual" | "all")}>
          <SelectTrigger className="w-full md:w-44 bg-white border-neutral-200 h-10 rounded-xl font-medium">
            <SelectValue placeholder="Listing type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="individual">Individual listing</SelectItem>
            <SelectItem value="all">All listing</SelectItem>
          </SelectContent>
        </Select>

        {!isBarView && (
          <Select defaultValue="gear">
            <SelectTrigger className="w-full md:w-44 bg-white border-neutral-200 h-10 rounded-xl font-medium">
              <SelectValue placeholder="Gear name" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gear">Gear name</SelectItem>
            </SelectContent>
          </Select>
        )}

        <div className="flex items-center space-x-2 ml-0 md:ml-2">
          <Checkbox id="default-calendar" className="rounded-[4px] border-neutral-300" />
          <Label htmlFor="default-calendar" className="text-sm font-medium text-neutral-600 cursor-pointer">
            Save as default calendar
          </Label>
        </div>
      </div>

      {/* Time Tabs & Calendar Controls */}
      <div className="px-4 md:px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* @ts-expect-error shadcn ToggleGroup type mismatch for single type */}
        <ToggleGroup type="single" value={viewMode as any} onValueChange={(v) => { if (v) setViewMode(v as any); }} className="bg-white border rounded-lg p-0 h-10 divide-x divide-neutral-200 flex-shrink-0 self-start md:self-auto">
          <ToggleGroupItem value={Views.MONTH} className="rounded-none data-[state=on]:bg-neutral-100 h-full px-3 md:px-4 text-xs md:text-sm font-medium data-[state=on]:text-black text-neutral-500">
            Monthly
          </ToggleGroupItem>
          <ToggleGroupItem value={Views.WEEK} className="rounded-none data-[state=on]:bg-neutral-100 h-full px-3 md:px-4 text-xs md:text-sm font-medium data-[state=on]:text-black text-neutral-500">
            Weekly
          </ToggleGroupItem>
          <ToggleGroupItem value={Views.DAY} className="rounded-none data-[state=on]:bg-neutral-100 h-full px-3 md:px-4 text-xs md:text-sm font-medium data-[state=on]:text-black text-neutral-500">
            Daily
          </ToggleGroupItem>
        </ToggleGroup>

        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <span className="font-bold text-[17px]">
            {getHeaderTitle()}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrevious} className="h-10 rounded-lg px-3 md:px-4 border-neutral-200 text-neutral-700">Previous</Button>
            <Button variant="outline" onClick={handleNext} className="h-10 rounded-lg px-3 md:px-4 border-neutral-200 text-neutral-700">Next</Button>
          </div>
        </div>
      </div>

      {/* React Big Calendar Grid Area */}
      <div className="px-4 md:px-6 pb-6 w-full flex-grow">
          <div className="w-full bg-white relative" style={{ height: "600px", minWidth: viewMode !== Views.DAY ? "850px" : 'none' }}>
            <Calendar
              localizer={localizer}
              events={events}
              view={viewMode}
              date={date}
              onNavigate={(d) => setDate(d)}
              onView={(v) => setViewMode(v)}
              toolbar={false} // Hidden as we use custom header controls above
              components={{
                event: CustomEventComponent,
              }}
              step={60}
              timeslots={1}
              popup
              selectable
            />
          </div>
      </div>

      {/* Footer */}
      <div className="mt-auto border-t border-neutral-100 p-6 flex flex-col-reverse md:flex-row justify-center gap-4 py-8 bg-white shrink-0">
        <Button variant="outline" onClick={onClose} className="w-full md:w-56 h-12 rounded-xl border-neutral-200 text-neutral-700 font-medium whitespace-nowrap">
          Cancel
        </Button>
        <Button className="w-full md:w-56 h-12 rounded-xl bg-[#5438d4] hover:bg-[#462bc2] text-white font-medium whitespace-nowrap">
          Okay
        </Button>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { AvailabilityCalendarApp } from "./AvailabilityCalendarApp";

export function AvailabilityCalendarModal() {
  const [open, setOpen] = useState(true); // Open by default for preview

  return (
    <div className="flex items-center justify-center min-vh-100 p-8 h-screen bg-neutral-100">
      <Dialog open={open} onOpenChange={setOpen}>
        {/* @ts-expect-error shadcn asChild prop type mismatch */}
        <DialogTrigger asChild>
          <Button variant="outline">Open Calendar</Button>
        </DialogTrigger>
        <DialogContent className="!w-[95vw] !max-w-5xl p-0 overflow-hidden bg-white gap-0 border-none shadow-2xl rounded-xl">
          <AvailabilityCalendarApp onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

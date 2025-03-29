"use client";

import * as React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { FiCalendar } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerProps {
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
  label: string;
  required?: boolean;
  error?: string;
}

export function DatePicker({ date, setDate, label, required, error }: DatePickerProps) {
  return (
    <div className="relative">
      <label className="block text-sm font-medium text-white/80 mb-1">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <Popover>
        <PopoverTrigger asChild>
          <div className="relative cursor-pointer">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiCalendar className="h-5 w-5 text-white/60 group-hover:text-white transition-colors duration-300" />
            </div>
            <div className="block w-full pl-10 pr-3 py-3 border border-white/20 rounded-lg bg-white/10 text-white placeholder-white/50
              focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent hover:bg-white/20
              transition-all duration-300">
              {date ? (
                format(date, 'PPP', { locale: fr })
              ) : (
                <span className="text-white/50">Select a date</span>
              )}
            </div>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-white/10 backdrop-blur-lg border border-white/20">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            initialFocus
            locale={fr}
            className="rounded-lg bg-transparent text-white"
          />
        </PopoverContent>
      </Popover>
      <AnimatePresence>
        {error && (
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -bottom-6 left-0 text-sm text-red-400"
          >
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

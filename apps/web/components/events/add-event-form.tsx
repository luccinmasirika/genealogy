"use client";

import * as React from "react";
import { useState } from "react";
import { FiCalendar, FiMapPin, FiUsers, FiFileText, FiTag } from "react-icons/fi";
import { motion } from "framer-motion";
import { DatePicker } from "@/components/family-tree/date-picker";

type Event = {
  title: string;
  date: Date | undefined;
  location: string;
  participants: string[];
  type: "birthday" | "wedding" | "anniversary" | "other";
  description: string;
};

type AddEventFormProps = {
  onSubmit: (event: Event) => void;
  onCancel: () => void;
};

export function AddEventForm({ onSubmit, onCancel }: AddEventFormProps) {
  const [event, setEvent] = useState<Event>({
    title: "",
    date: undefined,
    location: "",
    participants: [],
    type: "other",
    description: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof Event, string>>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    const newErrors: Partial<Record<keyof Event, string>> = {};
    
    if (!event.title) newErrors.title = "Title is required";
    if (!event.date) newErrors.date = "Date is required";
    if (!event.location) newErrors.location = "Location is required";
    if (event.participants.length === 0) newErrors.participants = "At least one participant is required";
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(event);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEvent(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleParticipantChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const participants = e.target.value.split(",").map(p => p.trim()).filter(Boolean);
    setEvent(prev => ({ ...prev, participants }));
    setErrors(prev => ({ ...prev, participants: "" }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Title and Type */}
      <div className="grid grid-cols-2 gap-6">
        <div className="relative">
          <label className="block text-sm font-medium text-white/80 mb-1">
            Title <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiFileText className="h-5 w-5 text-white/60" />
            </div>
            <input
              type="text"
              name="title"
              value={event.title}
              onChange={handleChange}
              required
              className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-white/20 rounded-lg
                text-white placeholder-white/60 focus:outline-none focus:ring-2
                focus:ring-white/50 focus:border-transparent hover:bg-white/20
                transition-all duration-300"
              placeholder="Family Reunion"
            />
          </div>
          {errors.title && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -bottom-6 left-0 text-sm text-red-400"
            >
              {errors.title}
            </motion.span>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-white/80 mb-1">
            Event Type <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiTag className="h-5 w-5 text-white/60" />
            </div>
            <select
              name="type"
              value={event.type}
              onChange={handleChange}
              required
              className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-white/20 rounded-lg
                text-white focus:outline-none focus:ring-2 focus:ring-white/50
                focus:border-transparent hover:bg-white/20 transition-all duration-300"
            >
              <option value="birthday" className="bg-gray-900">Birthday</option>
              <option value="wedding" className="bg-gray-900">Wedding</option>
              <option value="anniversary" className="bg-gray-900">Anniversary</option>
              <option value="other" className="bg-gray-900">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Date and Location */}
      <div className="grid grid-cols-2 gap-6">
        <DatePicker
          date={event.date}
          setDate={(date) => {
            setEvent(prev => ({ ...prev, date }));
            setErrors(prev => ({ ...prev, date: "" }));
          }}
          label="Event Date"
          required
          error={errors.date}
        />

        <div className="relative">
          <label className="block text-sm font-medium text-white/80 mb-1">
            Location <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiMapPin className="h-5 w-5 text-white/60" />
            </div>
            <input
              type="text"
              name="location"
              value={event.location}
              onChange={handleChange}
              required
              className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-white/20 rounded-lg
                text-white placeholder-white/60 focus:outline-none focus:ring-2
                focus:ring-white/50 focus:border-transparent hover:bg-white/20
                transition-all duration-300"
              placeholder="City, Country"
            />
          </div>
          {errors.location && (
            <motion.span
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -bottom-6 left-0 text-sm text-red-400"
            >
              {errors.location}
            </motion.span>
          )}
        </div>
      </div>

      {/* Participants */}
      <div className="relative">
        <label className="block text-sm font-medium text-white/80 mb-1">
          Participants <span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiUsers className="h-5 w-5 text-white/60" />
          </div>
          <input
            type="text"
            name="participants"
            value={event.participants.join(", ")}
            onChange={handleParticipantChange}
            required
            className="block w-full pl-10 pr-3 py-3 bg-white/10 border border-white/20 rounded-lg
              text-white placeholder-white/60 focus:outline-none focus:ring-2
              focus:ring-white/50 focus:border-transparent hover:bg-white/20
              transition-all duration-300"
            placeholder="Enter names separated by commas"
          />
        </div>
        {errors.participants && (
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute -bottom-6 left-0 text-sm text-red-400"
          >
            {errors.participants}
          </motion.span>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-white/80 mb-1">
          Description
        </label>
        <textarea
          name="description"
          value={event.description}
          onChange={handleChange}
          rows={4}
          className="block w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg
            text-white placeholder-white/60 focus:outline-none focus:ring-2
            focus:ring-white/50 focus:border-transparent hover:bg-white/20
            transition-all duration-300"
          placeholder="Add event details..."
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end space-x-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-white/80 hover:text-white hover:bg-white/10
            rounded-lg transition-all duration-300"
        >
          Cancel
        </button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          className="flex items-center px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600
            hover:from-indigo-600 hover:to-purple-700 rounded-lg text-white shadow-lg
            transition-all duration-300"
        >
          Create Event
        </motion.button>
      </div>
    </form>
  );
}

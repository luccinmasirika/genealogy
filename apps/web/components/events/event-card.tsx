"use client";

import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { motion } from "framer-motion";
import { FiCalendar, FiMapPin, FiUsers } from "react-icons/fi";

type EventCardProps = {
  event: {
    title: string;
    date: Date;
    location: string;
    participants: string[];
    type: string;
    description: string;
  };
};

export function EventCard({ event }: EventCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 overflow-hidden
        hover:bg-white/20 transition-all duration-300 group"
    >
      {/* Header */}
      <div className="p-6 border-b border-white/10">
        <h3 className="text-xl font-semibold text-white mb-2">{event.title}</h3>
        <span className="inline-block px-3 py-1 rounded-full text-sm bg-indigo-500/20 text-indigo-300">
          {event.type}
        </span>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        <div className="flex items-center text-white/80">
          <FiCalendar className="w-5 h-5 mr-3 text-indigo-400" />
          <span>{format(event.date, 'PPP', { locale: fr })}</span>
        </div>

        <div className="flex items-center text-white/80">
          <FiMapPin className="w-5 h-5 mr-3 text-indigo-400" />
          <span>{event.location}</span>
        </div>

        <div className="flex items-start text-white/80">
          <FiUsers className="w-5 h-5 mr-3 mt-1 text-indigo-400" />
          <div className="flex flex-wrap gap-2">
            {event.participants.map((participant, index) => (
              <span
                key={index}
                className="px-2 py-1 rounded-lg bg-white/10 text-sm"
              >
                {participant}
              </span>
            ))}
          </div>
        </div>

        {event.description && (
          <p className="text-white/60 text-sm mt-4 line-clamp-3">
            {event.description}
          </p>
        )}
      </div>
    </motion.div>
  );
}

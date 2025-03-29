"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FiPlus } from "react-icons/fi";
import { Modal } from "@/components/ui/modal";
import { AddEventForm } from "@/components/events/add-event-form";
import { EventCard } from "@/components/events/event-card";

// Exemple d'événements (à remplacer par les données réelles)
const sampleEvents = [
  {
    title: "Anniversaire de Marie",
    date: new Date("2025-04-15"),
    location: "Paris, France",
    participants: ["Marie", "Jean", "Sophie"],
    type: "birthday",
    description: "Célébration du 30ème anniversaire de Marie"
  },
  {
    title: "Mariage de Pierre et Anna",
    date: new Date("2025-06-20"),
    location: "Lyon, France",
    participants: ["Pierre", "Anna", "Famille"],
    type: "wedding",
    description: "Cérémonie de mariage suivie d'une réception"
  },
  {
    title: "Réunion de Famille",
    date: new Date("2025-07-10"),
    location: "Bordeaux, France",
    participants: ["Toute la famille"],
    type: "other",
    description: "Grande réunion familiale annuelle"
  }
];

export default function EventsPage() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [events, setEvents] = useState(sampleEvents);

  const handleAddEvent = (event: any) => {
    setEvents(prev => [...prev, event]);
    setIsAddModalOpen(false);
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Family Events</h1>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600
            hover:from-indigo-600 hover:to-purple-700 rounded-lg text-white shadow-lg
            transition-all duration-300"
        >
          <FiPlus className="w-5 h-5 mr-2" />
          Add Event
        </motion.button>
      </div>

      {/* Event List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event, index) => (
          <EventCard key={index} event={event} />
        ))}
      </div>

      {/* Add Event Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Family Event"
        size="lg"
      >
        <AddEventForm
          onSubmit={handleAddEvent}
          onCancel={() => setIsAddModalOpen(false)}
        />
      </Modal>
    </div>
  );
}

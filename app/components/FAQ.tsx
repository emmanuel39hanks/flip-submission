"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDownIcon } from "@heroicons/react/24/outline";

const faqs = [
    {
        question: "What games does Flip support?",
        answer: "Flip currently supports VALORANT, CS2, League of Legends, DOTA 2, and PUBG. We're continuously adding more titles based on data availability from official esports feeds."
    },
    {
        question: "How accurate are the AI predictions?",
        answer: "Our AI models are trained on thousands of professional matches and achieve 85%+ accuracy on tendency predictions. The recommendations are backed by statistical evidence from real match data."
    },
    {
        question: "How fast is the data updated?",
        answer: "We process official match data within 5 minutes of game completion. Live match data is available in real-time during supported tournaments."
    },
    {
        question: "Is my scouting data private?",
        answer: "Yes, absolutely. All workspaces are team-based with role-based access control. Your scouting reports and strategies are encrypted and never shared with other teams."
    },
    {
        question: "What's included in the free tier?",
        answer: "The free tier includes basic team analysis, 5 scouting reports per month, and access to public match data. Pro teams get unlimited reports, AI insights, and priority data access."
    },
    {
        question: "Can I integrate Flip with Discord?",
        answer: "Yes! Flip integrates with Discord to send tactical callouts and insights directly to your team's voice or text channels during live matches."
    },
];

export default function FAQ() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const toggleFAQ = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section id="faq" className="py-24 px-6 lg:px-8 bg-[#0D0D0D]">
            <div className="max-w-3xl mx-auto">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-16"
                >
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                        Questions you might have
                    </h2>
                </motion.div>

                {/* FAQ List */}
                <div className="space-y-3">
                    {faqs.map((faq, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <button
                                onClick={() => toggleFAQ(index)}
                                className={`w-full text-left p-5 rounded-xl border transition-all ${openIndex === index
                                        ? "bg-[#1A1A1A] border-[rgba(255,255,255,0.15)]"
                                        : "bg-transparent border-[rgba(255,255,255,0.08)] hover:bg-[#1A1A1A]"
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <h3 className="font-semibold text-white pr-4">
                                        {faq.question}
                                    </h3>
                                    <ChevronDownIcon
                                        className={`w-5 h-5 text-[#6B7280] transition-transform flex-shrink-0 ${openIndex === index ? "rotate-180" : ""
                                            }`}
                                    />
                                </div>

                                <AnimatePresence>
                                    {openIndex === index && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="overflow-hidden"
                                        >
                                            <p className="text-[#9CA3AF] text-sm leading-relaxed mt-4 pr-8">
                                                {faq.answer}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </button>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}

import { useState } from "react";
import { MotionConfig } from "framer-motion";

import { HeroSection } from "./components/HeroSection";
import { LandingNavbar } from "./components/LandingNavbar";
import { LoginModal } from "./components/LoginModal";
import { HowItWorksSection } from "./components/HowItWorksSection";
import { WhyUsSection } from "./components/WhyUsSection";
import { AboutSection } from "./components/AboutSection";
import { HowLessonsGoSection } from "./components/HowLessonsGoSection";
import { WeAndChildrenSection } from "./components/WeAndChildrenSection";
import { NewsSection } from "./components/NewsSection";
import { FormatsSection } from "./components/FormatsSection";
import { LandingFooter } from "./components/LandingFooter";
import { BookingModal } from "./components/BookingModal";
import { BookingPreset, TariffModal } from "./components/TariffModal";

export default function LandingPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [tariffNumber, setTariffNumber] = useState<number | null>(null);
  const [bookingPreset, setBookingPreset] = useState<BookingPreset | null>(
    null,
  );

  const openBooking = (preset: BookingPreset | null) => {
    setTariffNumber(null);
    setBookingPreset(preset);
    setIsBookingOpen(true);
  };

  return (
    // reducedMotion="user": framer drops transform animations (keeps fades)
    // for visitors with prefers-reduced-motion.
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip font-sans text-gray-800 bg-canvas">
        <LoginModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
        <BookingModal
          isOpen={isBookingOpen}
          preset={bookingPreset}
          onClose={() => setIsBookingOpen(false)}
        />
        <TariffModal
          isOpen={tariffNumber !== null}
          tariffNumber={tariffNumber}
          onBook={(preset) => openBooking(preset)}
          onClose={() => setTariffNumber(null)}
        />
        <LandingNavbar
          onBook={() => openBooking(null)}
          onOpenModal={() => setIsModalOpen(true)}
        />
        <HeroSection onBook={() => openBooking(null)} />
        {/* The page covers the bottom of the sea with rounded corners. */}
        <div className="relative z-10 -mt-9 rounded-t-[36px] bg-canvas md:-mt-12 md:rounded-t-[48px]">
          <WhyUsSection />

          <AboutSection />
          <HowLessonsGoSection />

          <HowItWorksSection onOpenModal={() => openBooking(null)} />
          <WeAndChildrenSection />

          <NewsSection />
          <FormatsSection
            onOpenModal={() => openBooking(null)}
            onOpenTariff={setTariffNumber}
          />
          <LandingFooter />
        </div>
      </div>
    </MotionConfig>
  );
}

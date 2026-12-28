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
import { DepthGauge } from "./ocean/DepthGauge";
import { Ocean } from "./ocean/Ocean";
import { SwimLane } from "./ocean/SeaFriend";
import { SpeechWarmup } from "./ocean/SpeechWarmup";
import "./ocean/ocean.css";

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
      <div className="ocean-page min-h-screen overflow-x-clip font-sans text-gray-800 bg-[#071d4a]">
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
        {/* Under the hero the page is one sea, down to the sand. */}
        <Ocean>
          <WhyUsSection />
          <SwimLane back size="w-52 md:w-80" who="submarine" />
          <AboutSection />
          <SpeechWarmup />
          <HowLessonsGoSection />
          <SwimLane
            fish="seahorse"
            seconds={44}
            size="w-52 md:w-80"
            start={0.45}
            who="whale"
          />
          <HowItWorksSection onOpenModal={() => openBooking(null)} />
          <SwimLane
            back
            seconds={38}
            size="w-28 md:w-40"
            start={0.5}
            who="puffer"
          />
          <WeAndChildrenSection />
          <SwimLane
            seconds={48}
            size="w-28 md:w-40"
            start={0.42}
            who="octopus"
          />
          <NewsSection />
          <FormatsSection
            onOpenModal={() => openBooking(null)}
            onOpenTariff={setTariffNumber}
          />
          <LandingFooter />
        </Ocean>
        <DepthGauge />
      </div>
    </MotionConfig>
  );
}

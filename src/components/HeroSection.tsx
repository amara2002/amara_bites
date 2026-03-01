import heroImage from "@/assets/hero-food.jpeg";
import { motion } from "framer-motion";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden rounded-2xl mx-auto">
      <div className="relative h-[340px] sm:h-[400px] md:h-[440px]">
        <img
          src={heroImage}
          alt="Delicious food spread"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 hero-overlay" />
        <div className="relative z-10 flex h-full flex-col items-start justify-end p-6 sm:p-10 md:p-14">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-primary-foreground leading-tight max-w-lg">
              Delicious food,
              <br />
              <span className="text-gradient">delivered fast.</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-primary-foreground/80 max-w-md">
              Your favorite restaurants and cuisines, delivered to your door in minutes.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

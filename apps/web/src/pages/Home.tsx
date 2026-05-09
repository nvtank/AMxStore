import HeroSection from '../components/sections/HeroSection';
import FeaturedProducts from '../components/sections/FeaturedProducts';
import AboutSection from '../components/sections/AboutSection';
import StatsSection from '../components/sections/StatsSection';
import BrandsSection from '../components/sections/BrandsSection';
import TestimonialsSection from '../components/sections/TestimonialsSection';
import ContactSection from '../components/sections/ContactSection';
import FAQSection from '../components/sections/FAQSection';
import NewsletterSection from '../components/sections/NewsletterSection';

export default function Home() {
  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -my-8">
      <HeroSection />
      <FeaturedProducts />
      <AboutSection />
      <BrandsSection />
      <StatsSection />
      <TestimonialsSection />
      <FAQSection />
      <ContactSection />
      <NewsletterSection />
    </div>
  );
}

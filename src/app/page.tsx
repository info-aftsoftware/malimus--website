import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Mevzuat from "@/components/Mevzuat";
import About from "@/components/About";
import WhyUs from "@/components/WhyUs";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <main>
      <Hero />
      <Services />
      <Mevzuat />
      <About />
      <WhyUs />
      <Contact />
    </main>
  );
}

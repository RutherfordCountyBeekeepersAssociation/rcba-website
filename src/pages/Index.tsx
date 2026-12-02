import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { BeeSchool2027Banner } from "@/components/BeeSchool2027Banner";

import { About } from "@/components/About";
import { Meetings } from "@/components/Meetings";
import { Membership } from "@/components/Membership";
import { Resources } from "@/components/Resources";
import { Contact } from "@/components/Contact";
import { Donate } from "@/components/Donate";
import { Footer } from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <BeeSchool2027Banner />
      <Hero />
      
      <About />
      <Meetings />
      <Membership />
      <Resources />
      <Contact />
      <Donate />
      <Footer />
    </div>
  );
};

export default Index;

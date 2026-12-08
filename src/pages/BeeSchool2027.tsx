import { Link, useSearchParams } from "react-router-dom";
import { ArrowDown, CalendarDays, Check, Clock, ExternalLink, Home, Leaf, MapPin, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/Footer";
import { BeeSchoolRegistration } from "@/components/BeeSchoolRegistration";
import { BeeSchoolRegistrationForm } from "@/components/BeeSchoolRegistrationForm";
import { SCHOOL_2027 } from "@/lib/bee-school-2027";
import { getSeatsMessage, useBeeSchoolSeats } from "@/lib/bee-school-seats";
import heroImage from "@/assets/hero-bees.jpg";

const benefits = [
  "Beekeeping mentorship for one year",
  "Hands-on labs that follow up the classroom sessions",
  "Coordinated student handbook",
  "Student notes flash drive",
  "Link to shared student files, learning resources, and practice tests",
  "Tote bag of helpful information to get started",
  "Raffle of valuable beekeeping items",
  "Annual membership in RCBA and the NC State Beekeepers Association",
];

const facts = [
  { icon: CalendarDays, label: "Class dates", value: "Saturdays, Jan. 16, 23, 30 and Feb. 6, 2027", note: `Make-up day (if needed): Saturday, ${SCHOOL_2027.makeupDate}` },
  { icon: Clock, label: "Time", value: SCHOOL_2027.time, note: `${SCHOOL_2027.classroomHours} classroom hours` },
  { icon: MapPin, label: "Location", value: SCHOOL_2027.location },
  { icon: Leaf, label: "Hands-on Field Day", value: "Spring 2027", note: "Date to be announced" },
  { icon: Wallet, label: "Individual tuition", value: `$${SCHOOL_2027.individualPrice} per person` },
  { icon: Users, label: "Family tuition", value: `$${SCHOOL_2027.familyPrice} for ${SCHOOL_2027.familySize} people`, note: "Two immediate family members" },
];

const BeeSchool2027 = () => {
  const seats = useBeeSchoolSeats();
  const seatsMessage = getSeatsMessage(seats);
  const [searchParams] = useSearchParams();
  const useNativeForm = searchParams.get("form") === "new";
  return (
  <div className="min-h-screen bg-background">
    <nav aria-label="School page navigation" className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-foreground">RCBA</Link>
        <Button asChild variant="ghost" size="icon">
          <Link to="/" aria-label="Home" title="Home"><Home className="h-5 w-5" /></Link>
        </Button>
      </div>
    </nav>
    <main>
      <section className="relative overflow-hidden py-12 md:py-20">
        <img src={heroImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-background/90" />
        <div className="container mx-auto px-4 relative max-w-5xl">
          <h1 className="text-4xl md:text-6xl font-bold leading-tight max-w-4xl">RCBA Certified Beekeeping School 2027</h1>
          <p className="text-lg md:text-xl text-muted-foreground mt-6 max-w-2xl leading-relaxed">Four Saturdays of learning, a spring field day, and a community to support your start in beekeeping.</p>
          <p className={`mt-4 text-base md:text-lg font-semibold ${seatsMessage.tone === "urgent" ? "text-secondary" : "text-foreground/80"}`}>
            {seatsMessage.text}
          </p>
          <Button asChild size="lg" className="mt-6">
            <a href="#registration">Register Now <ArrowDown aria-hidden="true" /></a>
          </Button>
        </div>
      </section>
      <section aria-label="School quick facts" className="border-y border-border bg-card py-10 md:py-12">
        <div className="container mx-auto px-4 max-w-5xl grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
          {facts.map(({ icon: Icon, label, value, note }) => (
            <div key={label} className="flex items-start gap-3 min-w-0">
              <Icon className="h-5 w-5 text-secondary mt-1 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="text-sm text-muted-foreground mb-1">{label}</h2>
                <p className="font-semibold leading-relaxed">{value}</p>
                {note && <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{note}</p>}
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-5">About the course</h2>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">{SCHOOL_2027.classroomHours} hours of intensive classroom sessions led by experienced instructors who are NC Certified, Journeyman, and Master beekeepers, plus a hands-on field day. The NC Certified Beekeepers Written Exam is given on the last day of class.</p>
          <h2 className="text-3xl md:text-4xl font-bold mt-12 mb-6">What tuition includes</h2>
          <ul className="grid md:grid-cols-2 gap-x-10 gap-y-5">
            {benefits.map((benefit) => <li key={benefit} className="flex gap-3 leading-relaxed"><Check className="h-5 w-5 text-secondary shrink-0 mt-1" aria-hidden="true" /><span>{benefit}</span></li>)}
          </ul>
        </div>
      </section>
      <section aria-labelledby="class-location" className="border-t border-border bg-secondary/5 py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-5xl grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-8 lg:gap-10 items-center">
          <div className="min-w-0">
            <h2 id="class-location" className="text-3xl md:text-4xl font-bold mb-5">Class location</h2>
            <p className="font-semibold text-lg">{SCHOOL_2027.location}</p>
            <p className="mt-2 leading-relaxed">{SCHOOL_2027.building}<br /><strong>Room {SCHOOL_2027.room}</strong></p>
            <p className="mt-3 text-muted-foreground leading-relaxed">{SCHOOL_2027.address}</p>
            <Button asChild variant="outline" className="mt-6">
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SCHOOL_2027.mapAddress)}`} target="_blank" rel="noopener noreferrer">Get Directions <ExternalLink aria-hidden="true" /></a>
            </Button>
          </div>
          <iframe
            src={`https://www.google.com/maps?q=${encodeURIComponent(SCHOOL_2027.mapAddress)}&output=embed`}
            title="Class location: Isothermal Community College, 286 ICC Loop Rd"
            className="block w-full h-80 md:h-96 border border-border rounded-lg"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
      {useNativeForm ? <BeeSchoolRegistrationForm /> : <BeeSchoolRegistration />}
      <section className="bg-secondary/10 border-t border-border py-10 md:py-12">
        <div className="container mx-auto px-4 max-w-5xl">
          <p className="text-xl leading-relaxed max-w-3xl">We strive to give our students a great experience and a good start in beekeeping, followed by friendly, experienced guidance.</p>
          <p className="mt-5 text-muted-foreground">Questions? Email <a href="mailto:rutherfordcountyncbeekeepers@gmail.com?subject=Attn%3A%20Bee%20School" className="text-foreground underline underline-offset-4 hover:text-secondary break-all">rutherfordcountyncbeekeepers@gmail.com</a>, Attn: Bee School</p>
        </div>
      </section>
    </main>
    <Footer />
  </div>
  );
};

export default BeeSchool2027;
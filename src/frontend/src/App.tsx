import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronRight,
  Clock,
  MapPin,
  Menu,
  Phone,
  Scissors,
  Shield,
  Star,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Booking } from "./backend.d";
import { Variant_cancelled_pending_completed_confirmed } from "./backend.d";
import {
  useCreateBooking,
  useGetAllBarbers,
  useGetAllServices,
} from "./hooks/useQueries";
import AdminPage from "./pages/AdminPage";

const STATIC_SERVICES = [
  {
    id: 1n,
    name: "Shave with Cut",
    description:
      "Classic hot-towel shave combined with a precision haircut. A timeless grooming experience.",
    price: 70n,
    duration: 45n,
    image: "/assets/generated/service-haircut.dim_600x400.jpg",
  },
  {
    id: 2n,
    name: "Haircut",
    description:
      "Precision cut tailored to your face shape, finished with styling to perfection.",
    price: 100n,
    duration: 30n,
    image: "/assets/generated/service-beard.dim_600x400.jpg",
  },
  {
    id: 3n,
    name: "Beard Trim",
    description:
      "Expert beard sculpting and shaping with straight-razor cleanup and beard oil treatment.",
    price: 50n,
    duration: 20n,
    image: "/assets/generated/service-shave.dim_600x400.jpg",
  },
  {
    id: 4n,
    name: "Facial",
    description:
      "Deep cleanse facial with steaming, exfoliation, and nourishing mask for glowing skin.",
    price: 1000n,
    duration: 60n,
    image: "/assets/generated/service-facial.dim_600x400.jpg",
  },
  {
    id: 5n,
    name: "Hair Spa",
    description:
      "Rejuvenating hair spa treatment to nourish, strengthen, and add shine to your hair.",
    price: 0n,
    duration: 60n,
    image: "/assets/generated/service-haircut.dim_600x400.jpg",
  },
];

const STATIC_BARBERS = [
  {
    id: 1n,
    name: "Mustakim Shaikh",
    bio: "Master barber with years of experience in precision cuts and traditional shaves. Mustakim brings artistry and passion to every service.",
    specialties: ["Classic Cuts", "Hot Shaves", "Beard Sculpting"],
    image:
      "/assets/uploads/screenshot_2026-03-24-15-44-28-15_1c337646f29875672b5a61192b9010f9-019d1f5a-fb66-74d9-931e-c4023df1596a-1.jpg",
  },
  {
    id: 2n,
    name: "Sabir",
    bio: "Sabir specializes in modern styles and creative designs. His attention to detail and friendly approach make every visit memorable.",
    specialties: ["Modern Styles", "Hair Designs", "Fades"],
    image:
      "/assets/uploads/img-20260324-wa0001-019d1f5f-2356-730d-bd9c-9e1327c49956-1.jpg",
  },
  {
    id: 3n,
    name: "Sahil",
    bio: "Expert in hair spa treatments and facials. Sahil combines traditional techniques with modern trends for outstanding results.",
    specialties: ["Hair Spa", "Facials", "Styling"],
    image:
      "/assets/uploads/screenshot_2026-03-24-15-43-48-11_1c337646f29875672b5a61192b9010f9-019d1f62-ef78-748d-aaba-2eab7f78ac92-1.jpg",
  },
];

function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let hour = 8; hour <= 21; hour++) {
    for (const min of [0, 30]) {
      if (hour === 21 && min === 30) break;
      const h12 = hour % 12 === 0 ? 12 : hour % 12;
      const ampm = hour < 12 ? "AM" : "PM";
      const minStr = min === 0 ? "00" : "30";
      slots.push(`${h12}:${minStr} ${ampm}`);
    }
  }
  return slots;
}

const TIME_SLOTS = generateTimeSlots();

function formatPrice(price: bigint, name: string): string {
  if (name === "Hair Spa") return "On Consultation";
  if (name === "Facial") return "From Rs. 1000";
  return `Rs. ${price.toString()}`;
}

function StarRating() {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className="w-3 h-3 fill-gold text-gold" />
      ))}
    </div>
  );
}

function Navbar({ onAdminClick }: { onAdminClick: () => void }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const navLinks = [
    { label: "Home", href: "#home" },
    { label: "Services", href: "#services" },
    { label: "Stylists", href: "#stylists" },
    { label: "Appointments", href: "#booking" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/95 backdrop-blur-sm shadow-md border-b border-border"
          : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <a href="#home" className="flex flex-col items-center gap-0.5">
            <StarRating />
            <div className="text-center">
              <span className="font-display font-bold text-lg text-gold leading-none tracking-widest">
                5 STAR
              </span>
              <div className="text-xs tracking-[0.3em] text-muted-foreground font-sans uppercase">
                SALOON
              </div>
            </div>
          </a>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                data-ocid={`nav.${link.label.toLowerCase()}.link`}
                className="text-sm tracking-wider uppercase text-muted-foreground hover:text-gold transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            <Button
              data-ocid="nav.admin.button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-gold"
              onClick={onAdminClick}
            >
              <Shield className="w-4 h-4" />
            </Button>
            <Button
              data-ocid="nav.book_now.primary_button"
              asChild
              className="bg-gold text-white hover:bg-gold-light rounded-full px-6 font-sans font-semibold tracking-wider text-sm"
            >
              <a href="#booking">BOOK NOW</a>
            </Button>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="md:hidden text-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-border pb-4"
            >
              <div className="flex flex-col gap-4 pt-4">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="text-sm tracking-wider uppercase text-muted-foreground hover:text-gold transition-colors"
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    document
                      .querySelector("#booking")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="bg-gold text-white hover:bg-gold-light rounded-full w-full font-sans font-semibold tracking-wider text-sm mt-2 inline-flex items-center justify-center px-4 py-2"
                >
                  BOOK NOW
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}

function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage:
            "url('/assets/generated/hero-barbershop.dim_1920x1080.jpg')",
        }}
      />
      {/* Light overlay for white theme */}
      <div className="absolute inset-0 bg-white/70" />
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-transparent to-white/80" />

      <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="flex justify-center mb-6">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-6 h-6 fill-gold text-gold" />
              ))}
            </div>
          </div>
          <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-8xl text-foreground uppercase tracking-tight leading-none mb-4">
            ELEVATE
            <br />
            <span className="text-gold">YOUR STYLE.</span>
          </h1>
          <p className="font-display text-xl sm:text-2xl text-foreground/80 uppercase tracking-wider mb-4">
            THE ULTIMATE SALOON EXPERIENCE.
          </p>
          <p className="font-sans text-base text-muted-foreground mb-10 max-w-lg mx-auto">
            Premium Cuts, Shaves, &amp; Services — Parvin Nagar, Amravati.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              data-ocid="hero.book_appointment.primary_button"
              asChild
              size="lg"
              className="bg-gold text-white hover:bg-gold-light rounded-full px-10 py-6 font-sans font-bold tracking-widest text-sm shadow-gold"
            >
              <a href="#booking">BOOK APPOINTMENT</a>
            </Button>
            <Button
              data-ocid="hero.explore_services.secondary_button"
              asChild
              variant="outline"
              size="lg"
              className="rounded-full px-10 py-6 font-sans font-bold tracking-widest text-sm border-foreground/30 text-foreground hover:bg-gold/10 hover:border-gold"
            >
              <a href="#services">EXPLORE SERVICES</a>
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2 }}
      >
        <ChevronRight className="w-6 h-6 text-gold rotate-90" />
      </motion.div>
    </section>
  );
}

function ServicesSection() {
  const { data: backendServices } = useGetAllServices();

  const services =
    backendServices && backendServices.length > 0
      ? backendServices.map((s, i) => ({
          ...s,
          image: STATIC_SERVICES[i % STATIC_SERVICES.length].image,
        }))
      : STATIC_SERVICES;

  return (
    <section id="services" className="py-24 bg-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-12 bg-gold" />
            <span className="text-gold font-sans text-sm tracking-widest uppercase">
              What We Offer
            </span>
            <div className="h-px w-12 bg-gold" />
          </div>
          <h2 className="font-display font-bold text-4xl sm:text-5xl text-foreground uppercase tracking-tight">
            OUR PREMIUM SERVICES
          </h2>
        </motion.div>

        <div
          data-ocid="services.list"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6"
        >
          {services.map((service, index) => (
            <motion.div
              key={service.id.toString()}
              data-ocid={`services.item.${index + 1}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-card rounded-xl overflow-hidden group hover:shadow-gold transition-all duration-300 hover:-translate-y-1 border border-border"
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={service.image}
                  alt={service.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card/60 to-transparent" />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-display font-bold text-base text-foreground uppercase tracking-wide">
                    {service.name}
                  </h3>
                </div>
                <p className="text-muted-foreground text-xs font-sans mb-3 leading-relaxed">
                  {service.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-gold font-sans font-bold text-sm">
                    {formatPrice(service.price, service.name)}
                  </span>
                  <Button
                    data-ocid={`services.book.button.${index + 1}`}
                    asChild
                    size="sm"
                    className="bg-gold text-white hover:bg-gold-light rounded-full px-3 font-sans font-semibold text-xs tracking-wider"
                  >
                    <a href="#booking">BOOK</a>
                  </Button>
                </div>
                <div className="flex items-center gap-1 text-muted-foreground text-xs mt-2">
                  <Clock className="w-3 h-3" />
                  <span>{service.duration.toString()} min</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BookingSection() {
  const { data: services } = useGetAllServices();
  const { data: barbers } = useGetAllBarbers();
  const createBooking = useCreateBooking();

  const displayServices =
    services && services.length > 0 ? services : STATIC_SERVICES;
  const displayBarbers =
    barbers && barbers.length > 0 ? barbers : STATIC_BARBERS;

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    serviceId: "",
    barberId: "",
    preferredDate: "",
    preferredTime: "",
    notes: "",
  });
  const [success, setSuccess] = useState(false);

  function handleChange(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !form.customerName ||
      !form.customerPhone ||
      !form.serviceId ||
      !form.barberId ||
      !form.preferredDate ||
      !form.preferredTime
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }
    const booking: Booking = {
      customerName: form.customerName,
      phone: form.customerPhone,
      email: form.customerEmail,
      serviceId: BigInt(form.serviceId),
      barberId: BigInt(form.barberId),
      preferredDate: form.preferredDate,
      preferredTime: form.preferredTime,
      notes: form.notes,
      state: Variant_cancelled_pending_completed_confirmed.pending,
    };
    try {
      await createBooking.mutateAsync(booking);
      setSuccess(true);
      setForm({
        customerName: "",
        customerPhone: "",
        customerEmail: "",
        serviceId: "",
        barberId: "",
        preferredDate: "",
        preferredTime: "",
        notes: "",
      });
      toast.success("Booking confirmed! We'll see you soon.");
    } catch {
      toast.error("Failed to submit booking. Please try again.");
    }
  }

  return (
    <section id="booking" className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: Heading */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px w-12 bg-gold" />
              <span className="text-gold font-sans text-sm tracking-widest uppercase">
                Reserve Your Spot
              </span>
            </div>
            <h2 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-foreground uppercase leading-tight mb-6">
              READY FOR YOUR NEXT
              <br />
              <span className="text-gold">LOOK?</span>
              <br />
              SECURE YOUR SPOT.
            </h2>
            <p className="font-sans text-muted-foreground text-base leading-relaxed mb-8">
              Book your appointment online in seconds. Choose your service, pick
              your barber, and select a time that works for you.
            </p>
            <div className="flex flex-col gap-4">
              {[
                { icon: Clock, text: "Open Mon 8AM–2PM, Tue–Sun 8AM–10PM" },
                { icon: Star, text: "5-star rated barbers" },
                { icon: Scissors, text: "Premium grooming services" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-gold" />
                  </div>
                  <span className="font-sans text-sm text-muted-foreground">
                    {text}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-card rounded-2xl p-8 border border-border shadow-md"
          >
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  data-ocid="booking.success_state"
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12"
                >
                  <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-6">
                    <Star className="w-8 h-8 text-gold fill-gold" />
                  </div>
                  <h3 className="font-display font-bold text-2xl text-foreground uppercase mb-3">
                    BOOKING CONFIRMED!
                  </h3>
                  <p className="font-sans text-muted-foreground mb-6">
                    We'll see you soon at 5 Star Saloon, Amravati.
                  </p>
                  <Button
                    onClick={() => setSuccess(false)}
                    className="bg-gold text-white hover:bg-gold-light rounded-full px-8 font-sans font-semibold tracking-wider"
                  >
                    Book Another
                  </Button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground text-xs uppercase tracking-wider font-sans mb-1.5 block">
                        Full Name *
                      </Label>
                      <Input
                        data-ocid="booking.name.input"
                        placeholder="Your Name"
                        value={form.customerName}
                        onChange={(e) =>
                          handleChange("customerName", e.target.value)
                        }
                        className="bg-secondary border-border font-sans"
                        required
                      />
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs uppercase tracking-wider font-sans mb-1.5 block">
                        Phone *
                      </Label>
                      <Input
                        data-ocid="booking.phone.input"
                        placeholder="Your phone number"
                        value={form.customerPhone}
                        onChange={(e) =>
                          handleChange("customerPhone", e.target.value)
                        }
                        className="bg-secondary border-border font-sans"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-sans mb-1.5 block">
                      Email
                    </Label>
                    <Input
                      data-ocid="booking.email.input"
                      type="email"
                      placeholder="your@email.com"
                      value={form.customerEmail}
                      onChange={(e) =>
                        handleChange("customerEmail", e.target.value)
                      }
                      className="bg-secondary border-border font-sans"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground text-xs uppercase tracking-wider font-sans mb-1.5 block">
                        Service *
                      </Label>
                      <Select
                        value={form.serviceId}
                        onValueChange={(v) => handleChange("serviceId", v)}
                      >
                        <SelectTrigger
                          data-ocid="booking.service.select"
                          className="bg-secondary border-border font-sans"
                        >
                          <SelectValue placeholder="Choose service" />
                        </SelectTrigger>
                        <SelectContent>
                          {displayServices.map((s) => (
                            <SelectItem
                              key={s.id.toString()}
                              value={s.id.toString()}
                            >
                              {s.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs uppercase tracking-wider font-sans mb-1.5 block">
                        Barber *
                      </Label>
                      <Select
                        value={form.barberId}
                        onValueChange={(v) => handleChange("barberId", v)}
                      >
                        <SelectTrigger
                          data-ocid="booking.barber.select"
                          className="bg-secondary border-border font-sans"
                        >
                          <SelectValue placeholder="Choose barber" />
                        </SelectTrigger>
                        <SelectContent>
                          {displayBarbers.map((b) => (
                            <SelectItem
                              key={b.id.toString()}
                              value={b.id.toString()}
                            >
                              {b.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground text-xs uppercase tracking-wider font-sans mb-1.5 block">
                        Date *
                      </Label>
                      <Input
                        data-ocid="booking.date.input"
                        type="date"
                        value={form.preferredDate}
                        onChange={(e) =>
                          handleChange("preferredDate", e.target.value)
                        }
                        className="bg-secondary border-border font-sans"
                        required
                      />
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs uppercase tracking-wider font-sans mb-1.5 block">
                        Time *
                      </Label>
                      <Select
                        value={form.preferredTime}
                        onValueChange={(v) => handleChange("preferredTime", v)}
                      >
                        <SelectTrigger
                          data-ocid="booking.time.select"
                          className="bg-secondary border-border font-sans"
                        >
                          <SelectValue placeholder="Choose time" />
                        </SelectTrigger>
                        <SelectContent className="max-h-56">
                          {TIME_SLOTS.map((slot) => (
                            <SelectItem key={slot} value={slot}>
                              {slot}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label className="text-muted-foreground text-xs uppercase tracking-wider font-sans mb-1.5 block">
                      Notes
                    </Label>
                    <Textarea
                      data-ocid="booking.notes.textarea"
                      placeholder="Any special requests or preferences..."
                      value={form.notes}
                      onChange={(e) => handleChange("notes", e.target.value)}
                      className="bg-secondary border-border font-sans resize-none h-20"
                    />
                  </div>

                  <Button
                    data-ocid="booking.confirm.submit_button"
                    type="submit"
                    disabled={createBooking.isPending}
                    className="w-full bg-gold text-white hover:bg-gold-light rounded-full py-6 font-sans font-bold tracking-widest text-sm shadow-gold"
                  >
                    {createBooking.isPending
                      ? "CONFIRMING..."
                      : "CONFIRM BOOKING"}
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function StylistsSection() {
  const { data: backendBarbers } = useGetAllBarbers();

  const barbers =
    backendBarbers && backendBarbers.length > 0
      ? backendBarbers.map((b, i) => ({
          ...b,
          image: STATIC_BARBERS[i % STATIC_BARBERS.length].image,
        }))
      : STATIC_BARBERS;

  return (
    <section id="stylists" className="py-24 bg-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-12 bg-gold" />
            <span className="text-gold font-sans text-sm tracking-widest uppercase">
              The Team
            </span>
            <div className="h-px w-12 bg-gold" />
          </div>
          <h2 className="font-display font-bold text-4xl sm:text-5xl text-foreground uppercase tracking-tight">
            MEET OUR STYLISTS
          </h2>
        </motion.div>

        <div
          data-ocid="stylists.list"
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {barbers.map((barber, index) => (
            <motion.div
              key={barber.id.toString()}
              data-ocid={`stylists.item.${index + 1}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
              className="group text-center bg-card rounded-2xl p-8 border border-border hover:shadow-gold transition-all duration-300"
            >
              <div className="relative w-40 h-40 mx-auto mb-6 rounded-full overflow-hidden border-2 border-gold/40 group-hover:border-gold transition-colors duration-300">
                <img
                  src={barber.image}
                  alt={barber.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <h3 className="font-display font-bold text-xl text-foreground uppercase tracking-wide mb-3">
                {barber.name}
              </h3>
              <p className="font-sans text-muted-foreground text-sm leading-relaxed mb-4 max-w-xs mx-auto">
                {barber.bio}
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {barber.specialties.map((spec) => (
                  <Badge
                    key={spec}
                    variant="outline"
                    className="border-gold/40 text-gold font-sans text-xs tracking-wider"
                  >
                    {spec}
                  </Badge>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contact" className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-12 bg-gold" />
            <span className="text-gold font-sans text-sm tracking-widest uppercase">
              Find Us
            </span>
            <div className="h-px w-12 bg-gold" />
          </div>
          <h2 className="font-display font-bold text-4xl sm:text-5xl text-foreground uppercase tracking-tight">
            VISIT US
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Location & Hours */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-card rounded-2xl p-8 border border-border"
          >
            <div className="flex items-start gap-4 mb-8">
              <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center shrink-0 mt-1">
                <MapPin className="w-5 h-5 text-gold" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-foreground uppercase tracking-wide mb-2">
                  Our Address
                </h3>
                <p className="font-sans text-muted-foreground">
                  Parvin Nagar, 5 Star Saloon
                  <br />
                  Amravati, Maharashtra
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-gold/10 flex items-center justify-center shrink-0 mt-1">
                <Clock className="w-5 h-5 text-gold" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-foreground uppercase tracking-wide mb-3">
                  Hours
                </h3>
                <div className="space-y-2">
                  {[
                    { day: "Monday", hours: "8:00 AM – 2:00 PM" },
                    { day: "Tuesday – Sunday", hours: "8:00 AM – 10:00 PM" },
                  ].map(({ day, hours }) => (
                    <div
                      key={day}
                      className="flex justify-between gap-8 font-sans text-sm"
                    >
                      <span className="text-muted-foreground">{day}</span>
                      <span className="text-foreground font-medium">
                        {hours}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Contact Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-card rounded-2xl p-8 border border-border"
          >
            <h3 className="font-display font-bold text-2xl text-foreground uppercase tracking-wide mb-8">
              CONTACT DETAILS
            </h3>

            <div className="space-y-6">
              <a
                href="tel:9767739527"
                className="flex items-center gap-4 group"
              >
                <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center shrink-0 group-hover:bg-gold/20 transition-colors">
                  <Phone className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <p className="font-sans text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                    Phone 1
                  </p>
                  <p className="font-sans text-foreground font-medium group-hover:text-gold transition-colors">
                    9767739527
                  </p>
                </div>
              </a>

              <a
                href="tel:7219839471"
                className="flex items-center gap-4 group"
              >
                <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center shrink-0 group-hover:bg-gold/20 transition-colors">
                  <Phone className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <p className="font-sans text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                    Phone 2
                  </p>
                  <p className="font-sans text-foreground font-medium group-hover:text-gold transition-colors">
                    7219839471
                  </p>
                </div>
              </a>
            </div>

            <div className="mt-10">
              <Button
                data-ocid="contact.book.primary_button"
                asChild
                className="bg-gold text-white hover:bg-gold-light rounded-full px-8 py-5 font-sans font-bold tracking-widest text-sm shadow-gold"
              >
                <a href="#booking">BOOK AN APPOINTMENT</a>
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-secondary border-t border-border py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6">
          {/* Logo */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-4 h-4 fill-gold text-gold" />
              ))}
            </div>
            <span className="font-display font-bold text-xl text-gold tracking-widest">
              5 STAR
            </span>
            <span className="text-xs tracking-[0.4em] text-muted-foreground uppercase">
              SALOON
            </span>
          </div>

          <div className="flex flex-wrap gap-6 justify-center">
            {["Home", "Services", "Stylists", "Appointments", "Contact"].map(
              (link) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase()}`}
                  className="font-sans text-xs text-muted-foreground hover:text-gold tracking-widest uppercase transition-colors"
                >
                  {link}
                </a>
              ),
            )}
          </div>

          <div className="h-px w-full bg-border" />

          <p className="font-sans text-xs text-muted-foreground text-center">
            &copy; {year} 5 Star Saloon, Amravati. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold hover:text-gold-light transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [showAdmin, setShowAdmin] = useState(false);

  useEffect(() => {
    const path = window.location.pathname;
    if (path === "/admin") {
      setShowAdmin(true);
    }
  }, []);

  if (showAdmin) {
    return (
      <AdminPage
        onBack={() => {
          window.history.pushState({}, "", "/");
          setShowAdmin(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen">
      <Toaster position="top-right" />
      <Navbar
        onAdminClick={() => {
          window.history.pushState({}, "", "/admin");
          setShowAdmin(true);
        }}
      />
      <main>
        <HeroSection />
        <ServicesSection />
        <BookingSection />
        <StylistsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}

import { IconType } from "react-icons";
import {
  FaCarSide,
  FaWrench,
  FaSnowflake,
  FaSprayCanSparkles,
  FaCarBurst,
  FaOilCan,
  FaCarBattery,
  FaRoad,
  FaGaugeHigh,
} from "react-icons/fa6";
import type { ServiceType } from "@shared/schema";

export type ServiceKey = ServiceType;

export type ServiceItem = {
  key: ServiceKey;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  Icon: IconType;
  features: string[];
  included: string[];
  highlight?: string;
};

export const services: ServiceItem[] = [
  {
    key: "Mechanical Service",
    slug: "mechanical-service",
    title: "Mechanical Service",
    tagline: "Complete engine & drivetrain care",
    description:
      "Comprehensive mechanical diagnostics and repairs—engine, suspension, brakes, and everything in between.",
    Icon: FaWrench,
    features: [
      "Full inspection & diagnostics",
      "OEM-grade parts",
      "Transparent estimates",
      "Road-test after service",
    ],
    included: [
      "Computerized engine diagnostics",
      "Suspension & steering inspection",
      "Clutch & transmission check",
      "Fluid level checks and top-up",
      "Final road-test verification",
    ],
    highlight: "Most Popular",
  },
  {
    key: "AC Service",
    slug: "ac-service",
    title: "AC Service",
    tagline: "Ice-cold cooling, all summer",
    description:
      "Stay cool year-round with performance checks, leak tests, and AC system maintenance.",
    Icon: FaSnowflake,
    features: [
      "Cooling performance test",
      "Leak detection",
      "Filter cleaning/replacement",
      "Gas top-up",
    ],
    included: [
      "Vent temperature measurement",
      "Compressor & condenser inspection",
      "Refrigerant leak detection",
      "Cabin filter cleaning/replacement",
      "Gas top-up or full recharge",
    ],
  },
  {
    key: "Denting",
    slug: "denting",
    title: "Denting",
    tagline: "Dents erased like they never happened",
    description:
      "Precision dent removal for panels and bodywork—restore shape and strength with finesse.",
    Icon: FaCarBurst,
    features: [
      "Panel inspection",
      "Paint-safe processes",
      "Structural alignment checks",
      "Perfect finish prep",
    ],
    included: [
      "Damage assessment with photos",
      "Paintless dent removal where possible",
      "Panel beating & realignment",
      "Rust treatment on affected areas",
      "Surface prep for paint",
    ],
  },
  {
    key: "Painting",
    slug: "painting",
    title: "Painting",
    tagline: "Showroom finish, factory-grade match",
    description:
      "Premium paint matching and refinishing for a showroom-quality look with durable protection.",
    Icon: FaSprayCanSparkles,
    features: [
      "Exact color matching",
      "Clear-coat protection",
      "Polish & finish",
      "Panel-by-panel refinishing",
    ],
    included: [
      "Computerized color matching",
      "Primer & base-coat application",
      "Bake booth curing",
      "Clear-coat & polishing",
      "Final quality inspection",
    ],
  },
  {
    key: "Brake Inspection",
    slug: "brake-inspection",
    title: "Brake Inspection",
    tagline: "Stop with total confidence",
    description:
      "Safety-first checks for pads, discs, fluid, and braking response—drive with confidence.",
    Icon: FaCarSide,
    features: [
      "Pad/disc wear check",
      "Brake fluid test",
      "Noise & vibration analysis",
      "Safety recommendations",
    ],
    included: [
      "All four wheels off & measured",
      "Pad thickness & disc condition report",
      "Brake fluid moisture test",
      "Handbrake adjustment check",
      "Replacement cost estimate upfront",
    ],
    highlight: "Safety Check",
  },
  {
    key: "Oil Change",
    slug: "oil-change",
    title: "Oil Change",
    tagline: "Fresh oil in under an hour",
    description:
      "Clean, correct-grade oil and filter replacement to keep your engine smooth and protected.",
    Icon: FaOilCan,
    features: [
      "Oil & filter replacement",
      "Fluid top-ups",
      "Reset service indicator",
      "Quick turnaround",
    ],
    included: [
      "Manufacturer-grade engine oil",
      "Genuine oil filter replacement",
      "Coolant & washer fluid top-up",
      "20-point visual health check",
      "Service indicator reset",
    ],
  },
  {
    key: "Battery Check",
    slug: "battery-check",
    title: "Battery Check",
    tagline: "No more morning surprises",
    description:
      "Battery health test and charging system check to prevent surprises on the road.",
    Icon: FaCarBattery,
    features: [
      "Voltage & load test",
      "Alternator check",
      "Terminal cleaning",
      "Replacement advice",
    ],
    included: [
      "Battery voltage & cold-crank test",
      "Alternator charging output check",
      "Terminal & clamp cleaning",
      "Parasitic drain check if needed",
      "Honest replace/keep advice",
    ],
  },
  {
    key: "Wheel Alignment",
    slug: "wheel-alignment",
    title: "Wheel Alignment",
    tagline: "Straight tracking, longer tyre life",
    description:
      "Improve handling and tire life with precise wheel alignment and balancing checks.",
    Icon: FaRoad,
    features: [
      "Steering alignment check",
      "Tire wear analysis",
      "Balancing inspection",
      "Test drive verification",
    ],
    included: [
      "Toe/camber/caster measurement",
      "Alignment to factory spec",
      "Wheel balancing check",
      "Tyre pressure & wear review",
      "Post-service road test",
    ],
  },
  {
    key: "Car Modification",
    slug: "car-modification",
    title: "Car Modification",
    tagline: "Make your car truly yours",
    description:
      "Performance upgrades, lighting, audio, alloys, wraps, and accessories—installed cleanly and safely by specialists.",
    Icon: FaGaugeHigh,
    features: [
      "Alloy wheels & tyre upgrades",
      "LED/HID lighting upgrades",
      "Audio & infotainment installs",
      "Body kits, wraps & accessories",
    ],
    included: [
      "Consultation on legal, safe upgrade options",
      "Alloy wheels & low-profile tyre fitting",
      "Ambient & LED headlamp upgrades",
      "Android stereo / speaker / DSP installs",
      "Seat covers, wraps, PPF & detailing add-ons",
      "Post-install electrical safety check",
    ],
    highlight: "New",
  },
];

export const serviceBySlug = (slug: string): ServiceItem | undefined =>
  services.find((s) => s.slug === slug);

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
} from "react-icons/fa6";
import type { ServiceType } from "@shared/schema";

export type ServiceKey =
  | ServiceType
  | "Brake Inspection"
  | "Oil Change"
  | "Battery Check"
  | "Wheel Alignment";

export type ServiceItem = {
  key: ServiceKey;
  title: string;
  description: string;
  Icon: IconType;
  features: string[];
  highlight?: string;
  bookableAs?: ServiceType | null;
};

export const services: ServiceItem[] = [
  {
    key: "Mechanical Service",
    title: "Mechanical Service",
    description:
      "Comprehensive mechanical diagnostics and repairs—engine, suspension, brakes, and everything in between.",
    Icon: FaWrench,
    features: ["Full inspection & diagnostics", "OEM-grade parts", "Transparent estimates", "Road-test after service"],
    highlight: "Most Popular",
    bookableAs: "Mechanical Service",
  },
  {
    key: "AC Service",
    title: "AC Service",
    description: "Stay cool year-round with performance checks, leak tests, and AC system maintenance.",
    Icon: FaSnowflake,
    features: ["Cooling performance test", "Leak detection", "Filter cleaning/replacement", "Gas top-up"],
    bookableAs: "AC Service",
  },
  {
    key: "Denting",
    title: "Denting",
    description: "Precision dent removal for panels and bodywork—restore shape and strength with finesse.",
    Icon: FaCarBurst,
    features: ["Panel inspection", "Paint-safe processes", "Structural alignment checks", "Perfect finish prep"],
    bookableAs: "Denting",
  },
  {
    key: "Painting",
    title: "Painting",
    description: "Premium paint matching and refinishing for a showroom-quality look with durable protection.",
    Icon: FaSprayCanSparkles,
    features: ["Exact color matching", "Clear-coat protection", "Polish & finish", "Panel-by-panel refinishing"],
    bookableAs: "Painting",
  },
  {
    key: "Brake Inspection",
    title: "Brake Inspection",
    description: "Safety-first checks for pads, discs, fluid, and braking response—drive with confidence.",
    Icon: FaCarSide,
    features: ["Pad/disc wear check", "Brake fluid test", "Noise & vibration analysis", "Safety recommendations"],
    highlight: "Safety Check",
    bookableAs: null,
  },
  {
    key: "Oil Change",
    title: "Oil Change",
    description: "Clean, correct-grade oil and filter replacement to keep your engine smooth and protected.",
    Icon: FaOilCan,
    features: ["Oil & filter replacement", "Fluid top-ups", "Reset service indicator", "Quick turnaround"],
    bookableAs: null,
  },
  {
    key: "Battery Check",
    title: "Battery Check",
    description: "Battery health test and charging system check to prevent surprises on the road.",
    Icon: FaCarBattery,
    features: ["Voltage & load test", "Alternator check", "Terminal cleaning", "Replacement advice"],
    bookableAs: null,
  },
  {
    key: "Wheel Alignment",
    title: "Wheel Alignment",
    description: "Improve handling and tire life with precise wheel alignment and balancing checks.",
    Icon: FaRoad,
    features: ["Steering alignment check", "Tire wear analysis", "Balancing inspection", "Test drive verification"],
    bookableAs: null,
  },
];

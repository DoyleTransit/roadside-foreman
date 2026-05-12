import {
  AlertTriangle,
  BookOpen,
  ClipboardCheck,
  History,
  MessageSquareText,
  ShieldAlert,
  Truck,
  Wrench,
} from "lucide-react";

export const coreActions = [
  {
    title: "Start Diagnosis",
    description: "Tell the Foreman what is happening. No truck setup required.",
    href: "/diagnose",
    icon: MessageSquareText,
    primary: true,
  },
  {
    title: "DOT / Pre-Trip Check",
    description: "Work through lights, air, tires, leaks, and obvious stop-now risks.",
    href: "/diagnose?mode=dot",
    icon: ClipboardCheck,
  },
  {
    title: "Look Up A Fix",
    description: "Problem-first cards and guides for common roadside issues.",
    href: "/knowledge",
    icon: BookOpen,
  },
  {
    title: "Saved Cases",
    description: "Repair history, notes, and what fixed it last time.",
    href: "/cases",
    icon: History,
  },
];

export const prioritySystems = [
  "Air brakes / air leaks",
  "Lights / wiring / grounds",
  "DOT / pre-trip",
  "Batteries / no-start",
  "Coolant / overheating",
  "Wheel ends / tires",
  "Driveline / vibration",
];

export const safetyLabels = [
  {
    label: "Check Before Moving",
    tone: "Some basic checks should happen before this truck moves again.",
  },
  {
    label: "Shop Move Only",
    tone: "If conditions stay stable, this may be a short-distance shop move only.",
  },
  {
    label: "Park And Inspect",
    tone: "This needs hands-on inspection before trusting it.",
  },
  {
    label: "Stop-Now Risk",
    tone: "Get parked safely and do not ignore this condition.",
  },
];

export const sampleKnowledge = [
  {
    title: "Air dryer keeps purging",
    category: "Air brakes",
    format: "Troubleshooting card",
    risk: "Park And Inspect",
  },
  {
    title: "Trailer marker lights are dead",
    category: "Lights / wiring",
    format: "Troubleshooting card",
    risk: "Check Before Moving",
  },
  {
    title: "Wheel seal leaking again",
    category: "Wheel ends",
    format: "Guide",
    risk: "Park And Inspect",
  },
  {
    title: "Click but no crank",
    category: "Batteries / no-start",
    format: "Troubleshooting card",
    risk: "Check Before Moving",
  },
];

export const adminColumns = [
  {
    title: "Active Now",
    icon: ShieldAlert,
    cases: [
      "User is still answering air pressure questions",
      "Lighting issue with active replies",
    ],
  },
  {
    title: "Waiting For Review",
    icon: AlertTriangle,
    cases: [
      "Wheel-end heat reported after a stop",
      "Air loss unclear after first checks",
    ],
  },
];

export const quickStats = [
  { label: "Guest replies", value: "4" },
  { label: "Signup credit", value: "1" },
  { label: "Outcome bonus", value: "+1" },
];

export const truckMemoryPrompts = [
  { icon: Truck, text: "Attach this case to a truck after the diagnosis earns trust." },
  { icon: Wrench, text: "Use messy outcome notes to spot repeat failures later." },
];

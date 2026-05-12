type Classification = {
  systemCategory: string;
  safetyLabel?: "check_before_moving" | "shop_move_only" | "park_and_inspect" | "stop_now_risk";
  escalationRecommended: boolean;
};

const highRiskTerms = [
  "brake",
  "air leak",
  "air loss",
  "won't build air",
  "wont build air",
  "will not build",
  "won't build",
  "wont build",
  "not build past",
  "won't air up",
  "wont air up",
  "air dryer",
  "steer",
  "steering",
  "wheel seal",
  "wheel end",
  "hub hot",
  "bearing",
  "smoke",
  "burning",
  "overheat",
  "overheating",
  "tire blow",
  "sidewall",
  "u joint",
  "u-joint",
  "driveline",
];

export function classifyCase(text: string): Classification {
  const lower = text.toLowerCase();

  let systemCategory = "general troubleshooting";
  if (lower.includes("air") || lower.includes("dryer") || lower.includes("brake")) {
    systemCategory = "air brakes";
  } else if (lower.includes("light") || lower.includes("marker") || lower.includes("fuse") || lower.includes("ground")) {
    systemCategory = "lights / wiring";
  } else if (lower.includes("coolant") || lower.includes("overheat") || lower.includes("radiator")) {
    systemCategory = "coolant / overheating";
  } else if (lower.includes("battery") || lower.includes("crank") || lower.includes("start")) {
    systemCategory = "batteries / no-start";
  } else if (lower.includes("wheel") || lower.includes("seal") || lower.includes("hub") || lower.includes("bearing")) {
    systemCategory = "wheel ends / tires";
  } else if (lower.includes("u-joint") || lower.includes("u joint") || lower.includes("vibration") || lower.includes("driveline")) {
    systemCategory = "driveline / vibration";
  }

  const escalationRecommended = highRiskTerms.some((term) => lower.includes(term));
  const stopNow =
    lower.includes("smoke") ||
    lower.includes("burning") ||
    lower.includes("steering") ||
    lower.includes("hub hot") ||
    lower.includes("wheel loose");

  return {
    systemCategory,
    escalationRecommended,
    safetyLabel: stopNow
      ? "stop_now_risk"
      : escalationRecommended
        ? "park_and_inspect"
        : "check_before_moving",
  };
}

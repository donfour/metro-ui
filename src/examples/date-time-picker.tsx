"use client";
import { useState } from "react";
import { DateTimePicker } from "@/components/ui/date-time-picker";
export default function Example() {
  const [time, set] = useState("10:30");
  return <DateTimePicker value={time} kind="time" onChange={set} />;
}

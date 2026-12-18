import {
  AlarmClock,
  Calculator,
  Camera,
  CloudSun,
  Settings,
  CalendarDays,
  NotebookPen,
  Images,
} from "lucide-react";
import { message, mail, people, headphones } from "../glyphs";

export const apps = {
  Phone: (
    <svg viewBox="0 0 64 64" fill="currentColor">
      <path d="M5 9 14 1Q16-1 18 2L28 17Q30 20 27 22L21 27Q26 37 37 43L42 37Q44 34 47 36L62 46Q65 48 63 50L55 59Q48 65 36 59Q16 49 5 28Q-1 16 5 9" />
    </svg>
  ),
  Messaging: message,
  People: people,
  Mail: mail,
  Calendar: <CalendarDays />,
  Camera: <Camera />,
  Music: headphones,
  Photos: <Images />,
  Weather: <CloudSun />,
  Notes: <NotebookPen />,
  Calculator: <Calculator />,
  Clock: <AlarmClock />,
  Settings: <Settings />,
};
export type AppName = keyof typeof apps;
export const colors: Partial<Record<AppName, string>> = {
  Notes: "#843fa6",
  Clock: "#e76400",
};
export const friends = [
  ["Maya Chen", "1534528741775-53994a69daeb", "Meet you at the lake?", "6:23"],
  [
    "Alex Lee",
    "1507003211169-0a1dd7228f2d",
    "Just sent over the photos.",
    "5:40",
  ],
  ["Priya Wilson", "1531123897727-8f129e1688ce", "See you at seven!", "4:35"],
  [
    "Leo James",
    "1500648767791-00dcc994a43e",
    "That track was brilliant.",
    "3:18",
  ],
  [
    "Olivia Park",
    "1494790108377-be9c29b29330",
    "Thanks for the coffee.",
    "2:10",
  ],
  ["Noah Kim", "1506794778202-cad84cf45f1d", "On my way", "12:45"],
  ["Sofia Reed", "1508214751196-bcfd4ca60f91", "Lunch on Friday?", "11:20"],
  [
    "Evan Brooks",
    "1531427186611-ecfd6d936c79",
    "See you at the trailhead.",
    "9:15",
  ],
].map(([name, id, body, time]) => ({
  name,
  portrait: import.meta.env.BASE_URL + "phone-assets/" + id + ".jpg",
  body,
  time,
}));
// Keep thread IDs stable while displaying the People list alphabetically.
export const contactIds = friends.map((_, i) => i);
export const peopleByName = [...contactIds].sort((a, b) =>
  friends[a].name.localeCompare(friends[b].name),
);
export const mailItems = [
  [
    "Field Notes",
    "Weekend in the Cascades",
    "Pack your hiking boots. We'll meet at the north trailhead at 8 on Saturday.",
  ],
  [
    "Olivia Park",
    "Prints are ready",
    "The gallery prints are ready for collection. I saved you a copy of the lake panorama.",
  ],
  [
    "Maya Chen",
    "Dinner plans",
    "Reservation confirmed for 7 tonight. See you there!",
  ],
  ["Studio", "Review", "Let's go over the new photo series tomorrow."],
  ["Alex Lee", "The playlist", "I added a few songs for the drive."],
];
export const units = (fahrenheit: boolean, c = 22) =>
  Math.round(fahrenheit ? c * 1.8 + 32 : c) + "°";
export const initialPhotos = ["peaks", "lake", "waves"].map(
  (name) => import.meta.env.BASE_URL + name + ".jpg",
);
export type Screen =
  | AppName
  | "Start"
  | "Apps"
  | "Search"
  | "Notifications"
  | "Thread"
  | "Image"
  | "Email";
export const go = (page: Screen, id = 0) => {
  location.hash = page + (id ? "/" + id : "");
};
export function readRoute() {
  const [path, num] = location.hash.slice(1).split("/");
  const valid = [
    ...Object.keys(apps),
    "Apps",
    "Search",
    "Notifications",
    "Thread",
    "Image",
    "Email",
  ];
  return {
    page: (valid.includes(path) ? path : "Start") as Screen,
    id: Number(num) || 0,
  };
}

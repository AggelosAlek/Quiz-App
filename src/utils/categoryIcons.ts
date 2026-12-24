import type { IconType } from "react-icons";
import { IoEarthSharp } from "react-icons/io5";
import { FaBookOpen } from "react-icons/fa6";
import { RiSortNumberAsc } from "react-icons/ri";
import { GrUserManager } from "react-icons/gr";
import { TbPlayFootball } from "react-icons/tb";
import { MdOutlineHexagon } from "react-icons/md";
import { PiNumberSquareFive } from "react-icons/pi";

// The icon names a category's "icon" field can use. A new icon goes here,
// and then the admin form offers it too.
// Kept out of CategoryIcon.tsx because a component file should only export
// components (Vite's fast refresh needs that).
export const CATEGORY_ICONS: Record<string, IconType> = {
  earth: IoEarthSharp,
  book: FaBookOpen,
  logo: MdOutlineHexagon,
  number: RiSortNumberAsc,
  manager: GrUserManager,
  player: TbPlayFootball,
  five: PiNumberSquareFive,
};

export const ICON_NAMES = Object.keys(CATEGORY_ICONS);

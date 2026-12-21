// src/components/CategoryIcon.tsx
import { IoEarthSharp } from "react-icons/io5";
import { FaBookOpen } from "react-icons/fa6";
import { RiSortNumberAsc } from "react-icons/ri";
import { GrUserManager } from "react-icons/gr";
import { TbPlayFootball } from "react-icons/tb";
import { MdOutlineHexagon } from "react-icons/md";
import { PiNumberSquareFive } from "react-icons/pi";

interface CategoryIconProps {
  iconName: string;
}

export function CategoryIcon({ iconName }: CategoryIconProps) {
  switch (iconName) {
    case "earth":
      return <IoEarthSharp />;
    case "book":
      return <FaBookOpen />;
    case "logo":
      return <MdOutlineHexagon />;
    case "number":
      return <RiSortNumberAsc />;
    case "manager":
      return <GrUserManager />;
    case "player":
      return <TbPlayFootball />;
    case "five":
      return <PiNumberSquareFive />;
    default:
      return null;
  }
}

import { Link } from "react-router-dom";
import { PlayIcon } from "./Icons";

export function BrandMark() {
  return (
    <span className="brand__mark" aria-hidden="true">
      <PlayIcon size={16} />
    </span>
  );
}

export default function Brand({ className = "" }) {
  return (
    <Link to="/" className={`brand ${className}`.trim()}>
      <BrandMark />
      <span>
        Ani<span className="brand__accent">Shelf</span>
      </span>
    </Link>
  );
}

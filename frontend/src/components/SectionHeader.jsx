import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function SectionHeader({
  title,
  subtitle,
  to,
  linkLabel = "View all",
  icon,
}) {
  return (
    <div className="section-header">
      <div className="section-header__text">
        <h2>
          {icon && <span className="section-header__icon">{icon}</span>}
          {title}
        </h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {to && (
        <Link to={to} className="section-header__link">
          {linkLabel} <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

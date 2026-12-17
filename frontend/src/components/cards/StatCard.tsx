import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: ReactNode;
}

export default function StatCard({
  title,
  value,
  description,
  icon,
}: StatCardProps) {
  return (
    <article className="stat-card">

      <div className="stat-header">
        <span>{title}</span>

        <div className="stat-icon">
          {icon}
        </div>
      </div>

      <h2 className="stat-value">
        {value}
      </h2>

      <p className="stat-description">
        {description}
      </p>

    </article>
  );
}
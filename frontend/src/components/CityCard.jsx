import { Link } from "react-router-dom";

const TREND_LABEL = { up: "Rising", down: "Falling", flat: "Stable" };
const TREND_ARROW = { up: "↑", down: "↓", flat: "→" };

export default function CityCard({ city }) {
  const { forecast } = city;
  const trend = forecast?.trend || "flat";

  return (
    <Link to={`/cities/${city._id}`} className={`city-card trend-${trend}`}>
      <div className="city-card-head">
        <h3>{city.name}</h3>
        <span className="city-card-state">{city.state}</span>
      </div>

      <div className="city-card-stat">
        <span className="stat-label">{city.latestYear ?? "—"} recorded cases</span>
        <span className="stat-value">{city.latestTotal ?? 0}</span>
      </div>

      {forecast?.nextYear && (
        <p className="trend-line">
          <span className="trend-arrow">{TREND_ARROW[trend]}</span> {TREND_LABEL[trend]} &middot;{" "}
          {forecast.nextYear} forecast {forecast.predictedCases}
        </p>
      )}
    </Link>
  );
}

import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container state-message">
      <h2>404</h2>
      <p>Page not found.</p>
      <Link to="/">Go back home</Link>
    </div>
  );
}

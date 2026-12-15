import { Link } from "react-router-dom";

export default function Brand() {
  return (
    <Link to="/" className="wordmark" aria-label="Cosmovoid home">
      <img width="40" height="40" src="/orbit.svg" alt="" />
      Cosmovoid
    </Link>
  );
}

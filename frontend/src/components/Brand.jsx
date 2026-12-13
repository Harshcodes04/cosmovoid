import { Link } from "react-router-dom";

export default function Brand() {
  return (
    <Link to="/" className="wordmark" aria-label="Cosmovoid home">
      <img width="46" height="42" src="/orbit.svg" alt="" />
      Cosmovoid
    </Link>
  );
}

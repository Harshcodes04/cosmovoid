import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import AppRoutes from "./routes/AppRouter";
import Footer from "./components/Footer";
import Navbar from "./components/NavBar";
import { useAuth } from "./context/useAuth";
import { updateMetadata } from "./seo.mjs";
import "./pages/collections.css";

export default function App() {
  const { pathname, hash } = useLocation();
  const { loading } = useAuth();
  const section = pathname.split("/")[1];
  const auth = ["login", "signup", "forgot-password"].includes(section);

  useLayoutEffect(() => updateMetadata(pathname), [pathname]);

  useLayoutEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  return (
    <div className={!section ? "home" : auth ? "access" : "interior"} data-section={section}>
      {!auth && <Navbar key={pathname} />}
      {auth && loading ? <main className="wrap py-20" role="status">Checking your session…</main> : <AppRoutes />}
      <Footer />
    </div>
  );
}

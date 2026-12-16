import { BrowserRouter } from "react-router-dom";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { AuthProvider } from "./context/authContext.jsx";
import "./index.css";
import App from "./App.jsx";

const app = (
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);

const root = document.getElementById("root");
if (root.dataset.page === location.pathname) hydrateRoot(root, app);
else createRoot(root).render(app);

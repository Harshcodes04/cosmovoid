import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { AuthProvider } from "./context/authContext";
import App from "./App";

export function render(path) {
  return renderToString(
    <StaticRouter location={path}>
      <AuthProvider><App /></AuthProvider>
    </StaticRouter>
  );
}

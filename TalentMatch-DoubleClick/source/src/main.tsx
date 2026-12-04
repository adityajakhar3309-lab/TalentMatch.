import React from "react";
import ReactDOM from "react-dom/client";
import "bootstrap/dist/css/bootstrap-grid.min.css";
import "bootstrap/dist/css/bootstrap-utilities.min.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource-variable/inter/index.css";
import "./styles/tokens.css";
import "./styles/app.css";
import "./styles/motion.css";
import { Motion } from "./components/Motion";
import { AppProvider } from "./state/AppState";
import { ErrorBoundary } from "./components/UI";
import App from "./App";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AppProvider>
        <Motion>
          <App />
        </Motion>
      </AppProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
import "./styles/workspace.css";

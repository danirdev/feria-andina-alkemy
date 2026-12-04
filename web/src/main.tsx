import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { App } from "./App";
import "./index.css";
import { store } from "./store/store";

const raiz = document.getElementById("root");
if (raiz) {
  ReactDOM.createRoot(raiz).render(
    <React.StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
    </React.StrictMode>
  );
}


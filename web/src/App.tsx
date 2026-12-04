import React, { useState } from "react";
import { Catalogo } from "./catalogo/Catalogo";

export function App(): React.ReactElement {
  const [cooperativaId, setCooperativaId] = useState<string>("coop-1");

  return (
    <main>
      <header>
        <h1>Feria Andina</h1>
        <label htmlFor="selector-cooperativa">Cooperativa: </label>
        <select
          id="selector-cooperativa"
          value={cooperativaId}
          onChange={(evento) => setCooperativaId(evento.target.value)}
        >
          <option value="coop-1">Manos de la Quebrada</option>
          <option value="coop-2">Cooperativa Textil Puna</option>
        </select>
      </header>
      <Catalogo cooperativaId={cooperativaId} />
    </main>
  );
}


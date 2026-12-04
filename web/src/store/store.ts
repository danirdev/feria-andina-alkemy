import { configureStore } from "@reduxjs/toolkit";
import carritoReducer from "./carritoSlice";
import catalogoReducer from "./catalogoSlice";
import sesionReducer from "./sesionSlice";

export const store = configureStore({
  reducer: {
    catalogo: catalogoReducer,
    sesion: sesionReducer,
    carrito: carritoReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

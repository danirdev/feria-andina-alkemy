import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Cooperativa, RolUsuario } from "../types/feria";

export interface EstadoSesion {
  rol: RolUsuario;
  cooperativaActivaId: string;
  cooperativas: Cooperativa[];
  cargandoCooperativas: boolean;
}

const estadoInicial: EstadoSesion = {
  rol: "comprador",
  cooperativaActivaId: "coop-1",
  cooperativas: [],
  cargandoCooperativas: false,
};

export const cargarCooperativas = createAsyncThunk<Cooperativa[]>(
  "sesion/cargarCooperativas",
  async () => {
    const respuesta = await fetch("/api/cooperativas");
    if (!respuesta.ok) {
      throw new Error("No se pudieron cargar las cooperativas");
    }
    return (await respuesta.json()) as Cooperativa[];
  }
);

const sesionSlice = createSlice({
  name: "sesion",
  initialState: estadoInicial,
  reducers: {
    cambiarRol(state, action: PayloadAction<RolUsuario>) {
      state.rol = action.payload;
    },
    seleccionarCooperativaActiva(state, action: PayloadAction<string>) {
      state.cooperativaActivaId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(cargarCooperativas.pending, (state) => {
        state.cargandoCooperativas = true;
      })
      .addCase(cargarCooperativas.fulfilled, (state, action) => {
        state.cargandoCooperativas = false;
        state.cooperativas = action.payload;
        if (
          action.payload.length > 0 &&
          !action.payload.some((c) => c.id === state.cooperativaActivaId)
        ) {
          state.cooperativaActivaId = action.payload[0].id;
        }
      })
      .addCase(cargarCooperativas.rejected, (state) => {
        state.cargandoCooperativas = false;
      });
  },
});

export const { cambiarRol, seleccionarCooperativaActiva } = sesionSlice.actions;
export default sesionSlice.reducer;


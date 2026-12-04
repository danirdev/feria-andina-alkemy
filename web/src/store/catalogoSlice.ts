import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { ProductoCatalogo, RespuestaCatalogo } from "../types/producto";

export type EstadoCarga = "inactivo" | "cargando" | "exito" | "error";

export interface EstadoCatalogo {
  items: ProductoCatalogo[];
  pagina: number;
  limite: number;
  total: number;
  estado: EstadoCarga;
  error: string | null;
}

const estadoInicial: EstadoCatalogo = {
  items: [],
  pagina: 1,
  limite: 20,
  total: 0,
  estado: "inactivo",
  error: null,
};

/**
 * Trae una página del catálogo de productos desde GET /api/productos
 * filtrada por cooperativaId.
 */
export const cargarCatalogo = createAsyncThunk<
  RespuestaCatalogo,
  { cooperativaId: string; pagina?: number },
  { rejectValue: string }
>(
  "catalogo/cargar",
  async ({ cooperativaId, pagina = 1 }, { rejectWithValue }) => {
    try {
      const parametros = new URLSearchParams({
        cooperativaId,
        pagina: String(pagina),
      });
      const respuesta = await fetch(`/api/productos?${parametros.toString()}`);

      if (!respuesta.ok) {
        const cuerpo = (await respuesta.json().catch(() => null)) as {
          error?: string;
        } | null;
        return rejectWithValue(
          cuerpo?.error ?? "No se pudo cargar el catálogo de productos"
        );
      }

      const datos = (await respuesta.json()) as RespuestaCatalogo;
      return datos;
    } catch {
      return rejectWithValue("Error de conexión al cargar el catálogo");
    }
  }
);

const catalogoSlice = createSlice({
  name: "catalogo",
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarCatalogo.pending, (state) => {
        state.estado = "cargando";
        state.error = null;
      })
      .addCase(cargarCatalogo.fulfilled, (state, action) => {
        state.estado = "exito";
        state.items = action.payload.items;
        state.pagina = action.payload.pagina;
        state.limite = action.payload.limite;
        state.total = action.payload.total;
      })
      .addCase(cargarCatalogo.rejected, (state, action) => {
        state.estado = "error";
        state.error =
          action.payload ?? "Ocurrió un error al cargar el catálogo";
      });
  },
});

export default catalogoSlice.reducer;


import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ItemCarritoUi, Pedido } from "../types/feria";
import { ProductoCatalogo } from "../types/producto";
import { cargarCatalogo } from "./catalogoSlice";

export interface EstadoCarrito {
  items: ItemCarritoUi[];
  enviando: boolean;
  error: string | null;
  ultimoPedido: Pedido | null;
}

const estadoInicial: EstadoCarrito = {
  items: [],
  enviando: false,
  error: null,
  ultimoPedido: null,
};

export const confirmarPedido = createAsyncThunk<
  Pedido,
  {
    cooperativaId: string;
    compradorNombre: string;
    items: Array<{ productoId: string; cantidad: number }>;
  },
  { rejectValue: string }
>(
  "carrito/confirmarPedido",
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const respuesta = await fetch("/api/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!respuesta.ok) {
        const cuerpo = (await respuesta.json().catch(() => null)) as {
          error?: string;
        } | null;
        return rejectWithValue(
          cuerpo?.error ?? "No se pudo confirmar el pedido"
        );
      }

      const pedido = (await respuesta.json()) as Pedido;
      void dispatch(cargarCatalogo({ cooperativaId: payload.cooperativaId }));
      return pedido;
    } catch {
      return rejectWithValue("Error de conexión al enviar el pedido");
    }
  }
);

const carritoSlice = createSlice({
  name: "carrito",
  initialState: estadoInicial,
  reducers: {
    agregarAlCarrito(state, action: PayloadAction<ProductoCatalogo>) {
      const producto = action.payload;
      if (producto.stock <= 0) {
        return;
      }

      state.error = null;
      state.ultimoPedido = null;

      // Si había items de otra cooperativa, se reinicia el carrito para mantener un pedido por cooperativa
      if (
        state.items.length > 0 &&
        state.items[0].producto.cooperativaId !== producto.cooperativaId
      ) {
        state.items = [];
      }

      const existente = state.items.find((i) => i.producto.id === producto.id);
      if (existente) {
        if (existente.cantidad < producto.stock) {
          existente.cantidad += 1;
        }
      } else {
        state.items.push({ producto, cantidad: 1 });
      }
    },
    actualizarCantidadCarrito(
      state,
      action: PayloadAction<{ productoId: string; cantidad: number }>
    ) {
      const { productoId, cantidad } = action.payload;
      if (cantidad <= 0) {
        state.items = state.items.filter((i) => i.producto.id !== productoId);
        return;
      }
      const item = state.items.find((i) => i.producto.id === productoId);
      if (item) {
        item.cantidad = Math.min(cantidad, item.producto.stock);
      }
    },
    vaciarCarrito(state) {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(confirmarPedido.pending, (state) => {
        state.enviando = true;
        state.error = null;
      })
      .addCase(confirmarPedido.fulfilled, (state, action) => {
        state.enviando = false;
        state.items = [];
        state.ultimoPedido = action.payload;
      })
      .addCase(confirmarPedido.rejected, (state, action) => {
        state.enviando = false;
        state.error = action.payload ?? "No se pudo confirmar el pedido";
      });
  },
});

export const { agregarAlCarrito, actualizarCantidadCarrito, vaciarCarrito } =
  carritoSlice.actions;
export default carritoSlice.reducer;


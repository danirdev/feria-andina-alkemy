import { ProductoCatalogo } from "./producto";

export type RolUsuario = "comprador" | "cooperativa";
export type EstadoPedido = "recibido" | "preparado" | "entregado";

export interface Cooperativa {
  id: string;
  nombre: string;
  region: string;
  descripcion: string;
}

export interface ItemCarritoUi {
  producto: ProductoCatalogo;
  cantidad: number;
}

export interface ItemPedido {
  productoId: string;
  cantidad: number;
  precioUnitario: number;
  descuento: number;
}

export interface Pedido {
  id: string;
  cooperativaId: string;
  compradorNombre: string;
  estado: EstadoPedido;
  items: ItemPedido[];
  total: number;
  creadoEn: string;
  actualizadoEn: string;
}

export interface VentaPorProducto {
  productoId: string;
  nombre: string;
  unidadesVendidas: number;
  totalVendido: number;
}

export interface VentaPorMes {
  mes: string;
  cantidadPedidos: number;
  totalVendido: number;
}

export interface ResumenVentas {
  cooperativaId: string;
  totalRecaudado: number;
  cantidadPedidos: number;
  porProducto: VentaPorProducto[];
  porMes: VentaPorMes[];
}


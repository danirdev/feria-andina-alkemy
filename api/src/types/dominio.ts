export type EstadoPedido = "recibido" | "preparado" | "entregado";

export interface Cooperativa {
  id: string;
  nombre: string;
  region: string;
  descripcion: string;
}

export interface Producto {
  id: string;
  cooperativaId: string;
  nombre: string;
  categoria: string;
  precio: number;
  descuento: number;
  stock: number;
  unidad: string;
}

export interface ProductoCatalogo {
  id: string;
  nombre: string;
  precio: number;
  stock: number;
  unidad: string;
  cooperativaId: string;
}

export interface RespuestaCatalogo {
  items: ProductoCatalogo[];
  pagina: number;
  limite: number;
  total: number;
}

export interface CrearProductoInput {
  nombre: string;
  categoria: string;
  precio: number;
  descuento: number;
  stock: number;
  unidad: string;
}

export interface ActualizarProductoInput {
  nombre?: string;
  categoria?: string;
  precio?: number;
  descuento?: number;
  stock?: number;
  unidad?: string;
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

export interface ItemPedidoEntrada {
  productoId: string;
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

export interface CrearPedidoInput {
  cooperativaId: string;
  compradorNombre: string;
  items: ItemPedidoEntrada[];
}

export class ErrorHttp extends Error {
  readonly status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.status = status;
  }
}


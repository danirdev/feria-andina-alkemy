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


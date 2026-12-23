export type PropiedadCatalogo = {
  id: string;
  titulo: string;
  operacion: "Venta" | "Alquiler";
  zona: string;
  precio: string;
  detalle: string;
  imagen: string;
  slug?: string;
  precioNumerico?: number;
  tipoPropiedad?: string;
  destacada?: boolean;
  descripcion?: string;
  imagenes?: string[];
  regionId?: string;
  estacionamientos?: number;
  amenidades?: string[];
  urlMapa?: string;
};

export const propiedadesDemostracion: PropiedadCatalogo[] = [
  {
    id: "casa-encino",
    slug: "casa-encino",
    titulo: "Casa Encino",
    operacion: "Venta",
    zona: "Lomas del Guijarro",
    precio: "HNL 4,850,000",
    precioNumerico: 4850000,
    tipoPropiedad: "Casa",
    detalle: "4 habitaciones · 3.5 baños · 320 m²",
    imagen: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85",
    destacada: true,
  },
  {
    id: "vertice-10",
    slug: "vertice-10",
    titulo: "Vértice 10",
    operacion: "Venta",
    zona: "Río de Piedras",
    precio: "HNL 5,450,000",
    precioNumerico: 5450000,
    tipoPropiedad: "Apartamento",
    detalle: "2 habitaciones · 2 baños · 118 m²",
    imagen: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "arbol-apartamento",
    slug: "arbol-apartamento",
    titulo: "Árbol Apartamento",
    operacion: "Alquiler",
    zona: "Palmira",
    precio: "HNL 28,000 / mes",
    precioNumerico: 28000,
    tipoPropiedad: "Apartamento",
    detalle: "3 habitaciones · 2.5 baños · 176 m²",
    imagen: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=800&q=85",
  },
];

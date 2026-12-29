export type PropiedadCatalogo = {
  id: string;
  titulo: string;
  operacion: "Venta" | "Alquiler";
  zona: string;
  ubicacion?: string;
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
    ubicacion: "Tegucigalpa Distrito Central Francisco Morazán",
    precio: "HNL 4,850,000",
    precioNumerico: 4850000,
    tipoPropiedad: "Casa",
    detalle: "4 habitaciones · 3.5 baños · 320 m²",
    imagen: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85",
    destacada: true,
    descripcion: "Una residencia contemporánea en Lomas del Guijarro, diseñada para disfrutar amplitud, luz natural y espacios sociales conectados con el jardín. Sus cuatro habitaciones y acabados cálidos la convierten en una casa lista para comenzar una nueva historia.",
    imagenes: [
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&q=90",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=90",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=90",
      "https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1200&q=90",
    ],
    estacionamientos: 2,
    amenidades: ["Cocina equipada", "Terraza", "Jardín privado", "Seguridad 24/7", "Área social", "Acceso controlado"],
    urlMapa: "https://www.google.com/maps/search/?api=1&query=Lomas+del+Guijarro+Tegucigalpa",
  },
  {
    id: "vertice-10",
    slug: "vertice-10",
    titulo: "Vértice 10",
    operacion: "Venta",
    zona: "Río de Piedras",
    ubicacion: "San Pedro Sula Cortés",
    precio: "HNL 5,450,000",
    precioNumerico: 5450000,
    tipoPropiedad: "Apartamento",
    detalle: "2 habitaciones · 2 baños · 118 m²",
    imagen: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=85",
    descripcion: "Apartamento de líneas limpias y ambientes luminosos en Río de Piedras. Una opción práctica para vivir cerca de los principales servicios de San Pedro Sula, con espacios bien distribuidos y una vista que acompaña el día a día.",
    imagenes: [
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=90",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=90",
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=90",
    ],
    estacionamientos: 1,
    amenidades: ["Cocina abierta", "Balcón", "Áreas verdes", "Elevador", "Seguridad 24/7"],
    urlMapa: "https://www.google.com/maps/search/?api=1&query=Rio+de+Piedras+San+Pedro+Sula",
  },
  {
    id: "arbol-apartamento",
    slug: "arbol-apartamento",
    titulo: "Árbol Apartamento",
    operacion: "Alquiler",
    zona: "Palmira",
    ubicacion: "Tegucigalpa Distrito Central Francisco Morazán",
    precio: "HNL 28,000 / mes",
    precioNumerico: 28000,
    tipoPropiedad: "Apartamento",
    detalle: "3 habitaciones · 2.5 baños · 176 m²",
    imagen: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=800&q=85",
    descripcion: "Un apartamento amplio y sereno en Palmira, pensado para quienes quieren vivir cerca de restaurantes, cafés y la energía cultural de Tegucigalpa. Cuenta con espacios cómodos para recibir, trabajar y descansar.",
    imagenes: [
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1600&q=90",
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=90",
      "https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1200&q=90",
    ],
    estacionamientos: 2,
    amenidades: ["Cocina equipada", "Sala familiar", "Balcón", "Estacionamiento", "Acceso controlado"],
    urlMapa: "https://www.google.com/maps/search/?api=1&query=Colonia+Palmira+Tegucigalpa",
  },
];

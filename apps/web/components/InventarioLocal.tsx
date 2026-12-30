"use client";
import {useEffect,useState} from "react";
import {leer,type Casa} from "@/lib/recorrido";
import type {PropiedadCatalogo} from "@/lib/datos-demostracion";
import Contacto from "@/app/propiedades/[slug]/ContactoPropiedad";
import Link from "next/link";

export function useInventario(base:PropiedadCatalogo[]){
 const [casas,set]=useState<Casa[]>();
 useEffect(()=>{
 if(process.env.NEXT_PUBLIC_SUPABASE_URL)return;
 function cargar(){set(leer().casas.filter(c=>c.estado==="Publicada"))}
 cargar();window.addEventListener("storage",cargar);return ()=>window.removeEventListener("storage",cargar)
 },[]);
 return casas||base;
}
export function FichaLocal({slug}:{slug:string}){
 const casa=useInventario([]).find(c=>c.slug===slug);
 return <main className="detalle-propiedad"><Link href="/propiedades">← Volver al catálogo</Link>
 {casa?<><h1>{casa.titulo}</h1><p>{casa.operacion} · {casa.zona}</p><div className="detalle-grid"><div><div className="foto-propiedad" style={{backgroundImage:"url("+casa.imagen+")"}}/><p>{casa.descripcion}</p></div><Contacto propiedadId={casa.id} titulo={casa.titulo} precio={casa.precio}/></div></>:<p>Consultando disponibilidad…</p>}</main>
}

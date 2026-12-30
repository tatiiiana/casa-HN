import {notFound} from "next/navigation";
import Recorrido from "./Recorrido";
import "./recorrido.css";

export default async function Page({searchParams}:{searchParams:Promise<{perfil?:string}>}){
 if(process.env.NEXT_PUBLIC_SUPABASE_URL)notFound();
 return <Recorrido perfil={(await searchParams).perfil}/>;
}

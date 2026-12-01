// Versiones .webp achicadas de public/fotos/ (ver src/lib/fotos.ts). Se arman en cada build:
// el cliente no tiene que hacer nada.
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { todasLasVariantes, type Variante } from '../../lib/fotos';

export const getStaticPaths: GetStaticPaths = async () =>
  (await todasLasVariantes()).map((variante) => ({ params: { nombre: variante.nombre }, props: { variante } }));

export const GET: APIRoute = async ({ props }) => {
  const { archivo, ancho } = props.variante as Variante;
  // autoOrient: las fotos del celu quedan derechas.
  const imagen = await sharp(archivo).autoOrient().resize({ width: ancho, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  return new Response(new Uint8Array(imagen), { headers: { 'Content-Type': 'image/webp' } });
};

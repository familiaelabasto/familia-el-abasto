// Galerías de fotos que arma el admin (src/contenido/galerias/*.json) y que se pueden poner
// en la historia, en la principal, en las páginas y en las notas.
import { getCollection } from 'astro:content';
import { esLaGaleria, mostrar } from './contenido';

export interface FotoDeGaleria {
  src: string;
  /** Descripción para quien no ve la foto. */
  alt: string;
  /** Textos visibles, '' si no hay o si la galería no los muestra. */
  titulo: string;
  descripcion: string;
}

export interface Galeria {
  fotos: FotoDeGaleria[];
  textos: 'no' | 'al-pasar' | 'siempre';
  armado: 'mosaico' | 'grilla' | 'carrusel';
  /** Cuántas se ven en la página; el resto, en la galería a pantalla completa. */
  visibles: number;
}

/**
 * La galería elegida, sin fotos ni textos pendientes. null si no se eligió ninguna,
 * si no existe o si no tiene fotos (en los dos últimos casos avisa en la consola del build).
 */
export async function obtenerGaleria(referencia: string | undefined, donde: string): Promise<Galeria | null> {
  const buscada = mostrar(referencia);
  if (!buscada) return null;
  const entrada = (await getCollection('galerias')).find((g) => esLaGaleria(buscada, g.id, g.data.nombre));
  if (!entrada) {
    console.warn(`[galerias] ${donde}: no existe la galería "${buscada}". Si le cambiaron el nombre, hay que elegirla de nuevo.`);
    return null;
  }
  const { textos, armado, visibles } = entrada.data;
  const conTextos = textos !== 'no';
  const fotos = entrada.data.fotos
    .map((f) => ({
      src: mostrar(f.foto),
      alt: mostrar(f.alt),
      titulo: conTextos ? mostrar(f.titulo) : '',
      descripcion: conTextos ? mostrar(f.descripcion) : '',
    }))
    .filter((f) => f.src);
  if (!fotos.length) {
    console.warn(`[galerias] ${donde}: la galería "${buscada}" no tiene fotos.`);
    return null;
  }
  return { fotos, textos, armado, visibles };
}

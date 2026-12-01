// Colecciones que el admin crea desde Pages CMS (ver .pages.yml):
// - paginas: cada archivo .md es una página nueva del sitio, en /<nombre-del-archivo>
// - blog: cada archivo .md es una nota, en /blog/<nombre-del-archivo>
// - galerias: cada archivo .json es una galería de fotos que se puede poner en distintos lugares
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const textoOpcional = z.string().nullish().transform((v) => v ?? '');

// Galería elegida en una nota o página, y dónde va.
const camposDeGaleria = {
  galeria: textoOpcional,
  galeriaPosicion: z.enum(['arriba', 'final']).catch('final'),
};

// Un valor raro o ausente no corta el build: se usa el de siempre.
const galerias = defineCollection({
  loader: glob({
    pattern: '**/*.json',
    base: './src/contenido/galerias',
    // El id es el nombre del archivo tal cual.
    generateId: ({ entry }) => entry.replace(/\.json$/, ''),
  }),
  schema: z.object({
    nombre: textoOpcional,
    fotos: z
      .array(z.object({ foto: textoOpcional, alt: textoOpcional, titulo: textoOpcional, descripcion: textoOpcional }))
      .nullish()
      .transform((v) => v ?? []),
    textos: z.enum(['no', 'al-pasar', 'siempre']).catch('no'),
    armado: z.enum(['mosaico', 'grilla', 'carrusel']).catch('mosaico'),
    visibles: z.coerce.number().int().min(1).catch(3),
  }),
});

const paginas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/contenido/paginas' }),
  schema: z.object({
    titulo: z.string().min(1),
    descripcion: z.string().min(1),
    imagen: textoOpcional,
    imagenAlt: textoOpcional,
    ...camposDeGaleria,
    enMenu: z.boolean().default(false),
    orden: z.coerce.number().default(0),
    borrador: z.boolean().default(false),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/contenido/blog' }),
  schema: z.object({
    titulo: z.string().min(1),
    descripcion: z.string().min(1),
    fecha: z.coerce.date(),
    // Opcional: cuándo se corrigió la nota. El panel puede guardarla vacía.
    actualizada: z.preprocess((v) => v || undefined, z.coerce.date().optional()),
    imagen: textoOpcional,
    imagenAlt: textoOpcional,
    ...camposDeGaleria,
    borrador: z.boolean().default(false),
  }),
});

export const collections = { paginas, blog, galerias };

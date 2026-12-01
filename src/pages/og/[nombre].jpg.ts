// Imágenes para compartir (og:image) de 1200×630, armadas en el build con sharp.
// /og/<foto>.jpg: la foto de public/fotos/ recortada (sharp elige la zona con más detalle).
// /og/familia-el-abasto.jpg: la imagen por defecto (foto del salón, oscurecida, con el logo del grupo).
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp, { type OverlayOptions } from 'sharp';
import { ANCHO_OG, ALTO_OG, OG_POR_DEFECTO, fotosParaCompartir, fotoPorDefecto, logoDelGrupo } from '../../lib/compartir';
import { colores } from '../../lib/tema';

const PIZARRON = colores['--pizarron'];

export const getStaticPaths: GetStaticPaths = () => [
  { params: { nombre: OG_POR_DEFECTO }, props: { foto: undefined } },
  ...[...fotosParaCompartir()].map(([nombre, foto]) => ({ params: { nombre }, props: { foto } })),
];

const recortar = (foto: string) =>
  sharp(foto).autoOrient().resize(ANCHO_OG, ALTO_OG, { fit: 'cover', position: 'attention' }).removeAlpha();

async function imagenPorDefecto(): Promise<Buffer> {
  const foto = fotoPorDefecto();
  const fondo = foto
    ? await recortar(foto).modulate({ brightness: 0.55, saturation: 0.85 }).toBuffer()
    : await sharp({ create: { width: ANCHO_OG, height: ALTO_OG, channels: 3, background: PIZARRON } }).png().toBuffer();

  const capas: OverlayOptions[] = [
    // Velo del color del pizarrón, más denso al centro, para que el logo se lea sobre cualquier foto.
    {
      input: Buffer.from(
        `<svg width="${ANCHO_OG}" height="${ALTO_OG}"><defs><radialGradient id="v" cx="50%" cy="50%" r="60%">` +
          `<stop offset="0" stop-color="${PIZARRON}" stop-opacity="0.75"/><stop offset="1" stop-color="${PIZARRON}" stop-opacity="0.2"/>` +
          `</radialGradient></defs><rect width="100%" height="100%" fill="url(#v)"/></svg>`,
      ),
    },
  ];
  const logo = logoDelGrupo();
  if (logo) {
    const logoChico = await sharp(logo).resize({ height: 300, fit: 'inside' }).png().toBuffer();
    capas.push({ input: logoChico, gravity: 'center' });
  }
  return sharp(fondo).composite(capas).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}

export const GET: APIRoute = async ({ props }) => {
  const foto = props.foto as string | undefined;
  const imagen = foto ? await recortar(foto).jpeg({ quality: 82, mozjpeg: true }).toBuffer() : await imagenPorDefecto();
  return new Response(new Uint8Array(imagen), { headers: { 'Content-Type': 'image/jpeg' } });
};

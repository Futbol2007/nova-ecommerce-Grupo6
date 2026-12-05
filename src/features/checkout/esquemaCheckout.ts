import { z } from 'zod'

/** Campos que se piden siempre, sea cual sea la entrega. */
const datosComunes = z.object({
  nombre: z.string().trim().min(3, 'Escribe tu nombre (mínimo 3 letras).'),
  correo: z.email('Escribe un correo válido, por ejemplo prueba@correo.com.'),
  ciudad: z.string().trim().min(2, 'Escribe tu ciudad.'),
})

/**
 * Esquema del formulario de compra.
 * La dirección depende del método de entrega: con `discriminatedUnion`, Zod
 * mira `metodoEntrega` y aplica las reglas de esa opción.
 * - domicilio: la dirección es obligatoria.
 * - tienda:    la dirección no se valida.
 */
export const esquemaCheckout = z.discriminatedUnion('metodoEntrega', [
  datosComunes.extend({
    metodoEntrega: z.literal('domicilio'),
    direccion: z.string().trim().min(5, 'Escribe la dirección de entrega.'),
  }),
  datosComunes.extend({
    metodoEntrega: z.literal('tienda'),
    direccion: z.string().optional(),
  }),
])

export type DatosCheckout = z.infer<typeof esquemaCheckout>

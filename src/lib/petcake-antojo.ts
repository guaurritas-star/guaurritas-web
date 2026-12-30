// Galería «Antójate un petcake». Para sumar una foto, agrega una línea.
// Solo fotos con permiso de publicación de los dueños.
export type AntojoPetcake = {
  title: string;
  image: string;
  alt: string;
  /** true: foto completa de una fiesta (llena el cuadro). Sin él: recorte sin fondo. */
  photo?: boolean;
  /** Punto de la foto que no debe recortarse (object-position). */
  focus?: string;
};

export const antojoPetcakes: readonly AntojoPetcake[] = [
  { title: "La fiesta de Melody", image: "/cuisine/antojo/melody.jpg", alt: "Perrita salchicha con gorro junto a su petcake con su nombre", photo: true, focus: "50% 80%" },
  { title: "¡Feliz primer cumple!", image: "/cuisine/antojo/primer-cumple.jpg", alt: "Perrito frente a su petcake rosa con velitas y decoración de cumpleaños", photo: true, focus: "50% 100%" },
  { title: "Los 7 de Luc", image: "/cuisine/antojo/luc.jpg", alt: "Schnauzer con gorro junto a su petcake rosa con su nombre", photo: true, focus: "15% 80%" },
  { title: "Mi primer añito", image: "/cuisine/antojo/primer-anito.jpg", alt: "Perrita con moño frente a su petcake de huesitos", photo: true, focus: "45% 50%" },
  { title: "Azul fiesta", image: "/cuisine/antojo/azul-fiesta.jpg", alt: "Poodle sentado a la mesa frente a su petcake azul", photo: true, focus: "20% 60%" },
  { title: "Azul de primer añito", image: "/cuisine/products/petcakes-sizes-v2/chico.webp", alt: "Petcake azul con chispas y número uno" },
  { title: "Flores de colores", image: "/cuisine/products/petcakes-sizes-v2/plus-grande.webp", alt: "Petcake con flores de colores y chispas" },
  { title: "Home run", image: "/cuisine/products/petcakes-transparent.png", alt: "Petcake de beisbol con pasto verde y un perrito" },
  { title: "Noche de brujas", image: "/cuisine/products/petcakes-sizes-v2/mediano.webp", alt: "Petcake rosa con calabazas y un fantasma" },
];

/** Lleva la idea elegida en la bienvenida hasta el configurador de la tienda. */
let pendingAntojo: string | null = null;
export const setPendingAntojo = (title: string) => { pendingAntojo = title; };
export function takePendingAntojo() {
  const title = pendingAntojo;
  pendingAntojo = null;
  return title;
}

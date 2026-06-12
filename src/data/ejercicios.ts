export type Ejercicio = {
  key: string;
  titulo: string;
  pregunta: string;
  respuesta: number;
};

export type Pagina = {
  paginaPdf: number;
  paginaLibro: number;
  titulo: string;
  imagen: string;
  ejercicios: Ejercicio[];
};

const letras = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "ñ", "o", "p", "q"];

function suma(keyPrefix: string, titulo: string, operaciones: string[]): Ejercicio[] {
  return operaciones.map((op, index) => {
    const partes = op.split("+").map((n) => Number(n.trim()));
    const a = partes[0] ?? 0;
    const b = partes[1] ?? 0;
    const letra = letras[index] ?? String(index + 1);

    return {
      key: `${keyPrefix}_${letra}`,
      titulo,
      pregunta: `${letra}. ${a} + ${b} =`,
      respuesta: a + b,
    };
  });
}

export const paginas: Pagina[] = [
  {
    paginaPdf: 50,
    paginaLibro: 48,
    titulo: "1.1 Practiquemos lo aprendido",
    imagen: "/assets/pages/page-050.png",
    ejercicios: [
      { key: "p50_1_a", titulo: "1. Calcula el total", pregunta: "a. Flores: 2 + 1 =", respuesta: 3 },
      { key: "p50_1_b", titulo: "1. Calcula el total", pregunta: "b. Guineos: 3 + 2 =", respuesta: 5 },
      ...suma("p50_2", "2. Efectúa las siguientes sumas", ["2+4", "3+5", "1+8", "6+2", "4+3", "5+2", "2+3", "4+1", "2+2", "3+3", "0+8", "7+0"]),
      ...suma("p50_3", "3. Efectúa las siguientes sumas", ["7+3", "2+8", "6+4", "1+9", "5+5", "4+7", "6+5", "7+5", "8+7", "4+9", "6+8", "7+6", "8+4", "5+8", "2+9", "7+7", "6+6", "9+9"]),
    ],
  },
  {
    paginaPdf: 51,
    paginaLibro: 49,
    titulo: "Resuelve en casa",
    imagen: "/assets/pages/page-051.png",
    ejercicios: [
      { key: "p51_1_a", titulo: "1. Calcula el total", pregunta: "a. Estrellas: 1 + 3 =", respuesta: 4 },
      { key: "p51_1_b", titulo: "1. Calcula el total", pregunta: "b. Lápices: 3 + 1 =", respuesta: 4 },
      ...suma("p51_2", "2. Efectúa las siguientes sumas", ["3+2", "4+5", "6+1", "7+2", "5+3", "2+6", "2+5", "6+3", "1+1", "4+4", "0+9", "3+0"]),
      ...suma("p51_3", "3. Efectúa las siguientes sumas", ["8+2", "3+7", "9+1", "5+5", "4+6", "8+3", "9+6", "7+4", "5+7", "6+8", "5+6", "4+8", "3+9", "7+8", "7+9", "9+9", "8+8", "7+7"]),
    ],
  },
  {
    paginaPdf: 52,
    paginaLibro: 50,
    titulo: "1.2 Practiquemos lo aprendido",
    imagen: "/assets/pages/page-052.png",
    ejercicios: suma("p52", "Efectúa", ["34+12", "26+31", "42+35", "58+21", "14+63", "25+13", "46+32", "37+11", "62+23", "56+40", "66+20", "30+44", "10+72", "50+30", "30+40"]),
  },
  {
    paginaPdf: 53,
    paginaLibro: 51,
    titulo: "Resuelve en casa",
    imagen: "/assets/pages/page-053.png",
    ejercicios: suma("p53", "Efectúa", ["28+51", "32+27", "15+61", "41+36", "71+18", "52+43", "35+54", "14+64", "45+22", "79+10", "29+40", "30+48", "60+17", "40+20", "70+20"]),
  },
  {
    paginaPdf: 54,
    paginaLibro: 52,
    titulo: "1.3 Practiquemos lo aprendido",
    imagen: "/assets/pages/page-054.png",
    ejercicios: suma("p54", "Efectúa", ["23+5", "36+3", "4+43", "54+3", "61+7", "5+72", "87+2", "93+6", "8+51", "36+3", "21+4", "7+42", "40+6", "70+8", "2+60"]),
  },
  {
    paginaPdf: 55,
    paginaLibro: 53,
    titulo: "Resuelve en casa",
    imagen: "/assets/pages/page-055.png",
    ejercicios: suma("p55", "Efectúa", ["54+2", "46+3", "4+53", "64+5", "72+6", "7+71", "91+8", "83+4", "3+55", "42+4", "31+5", "6+23", "50+8", "60+7", "9+70"]),
  },
];

export function getEjercicio(key: string): Ejercicio | undefined {
  return paginas.flatMap((pagina) => pagina.ejercicios).find((ejercicio) => ejercicio.key === key);
}

export function totalEjercicios(): number {
  return paginas.reduce((total, pagina) => total + pagina.ejercicios.length, 0);
}

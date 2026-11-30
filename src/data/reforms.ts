// Le riforme mostrate quando si apre la testa, in ordine cronologico. Solo i titoli vanno a schermo;
// `source` è la norma sul BOE (il marquee dice «Datos: BOE»). Verificate il 30/11/2026.
// Diputación Permanente (Cortes sciolte): RDL 4/2023 e 5/2023 (2023), RDL 25, 29 (decreto Maricarmen) e 38/2026 (2026; il 38 toglie l'IRPF al SMI 2027, fissato dal RD 1013/2026); convalide pubblicate sul BOE.
// Palestina: il riconoscimento del 28/05/2024 è un atto del Governo senza norma propria; lo attesta il preambolo del RDL 10/2025.
export interface Reform {
  title: string;
  year: number;
  source: string;
}

export const reforms: Reform[] = [
  // 2018
  { title: 'Sanidad Universal', year: 2018, source: 'https://www.boe.es/eli/es/rdl/2018/07/27/7' },
  { title: 'Acogida del Aquarius', year: 2018, source: 'https://www.lamoncloa.gob.es/presidente/actividades/Paginas/2018/110618-sanchezaquarius.aspx' },
  { title: 'Adiós al impuesto al sol', year: 2018, source: 'https://www.boe.es/eli/es/rdl/2018/10/05/15' },
  { title: 'Impuesto hipotecario a la banca', year: 2018, source: 'https://www.boe.es/eli/es/rdl/2018/11/08/17' },
  { title: 'Ley de Derechos Digitales', year: 2018, source: 'https://www.boe.es/eli/es/lo/2018/12/05/3/con' },
  { title: 'Voto para las personas con discapacidad', year: 2018, source: 'https://www.boe.es/eli/es/lo/2018/12/05/2' },
  // 2019
  { title: 'Subida del Salario Mínimo', year: 2019, source: 'https://www.boe.es/eli/es/rd/2018/12/21/1462' },
  { title: 'Permisos de nacimiento iguales', year: 2019, source: 'https://www.boe.es/eli/es/rdl/2019/03/01/6' },
  { title: 'Registro de la jornada', year: 2019, source: 'https://www.boe.es/eli/es/rdl/2019/03/08/8/con/20191012' },
  { title: 'Subsidio para mayores de 52', year: 2019, source: 'https://www.boe.es/eli/es/rdl/2019/03/08/8/con/20191012' },
  { title: 'Ley de Crédito Inmobiliario', year: 2019, source: 'https://www.boe.es/eli/es/l/2019/03/15/5' },
  { title: 'Alquileres de cinco años', year: 2019, source: 'https://www.boe.es/eli/es/rdl/2019/03/01/7' },
  { title: 'Exhumación de Franco', year: 2019, source: 'https://www.boe.es/eli/es/rdl/2018/08/24/10' },
  // 2020
  { title: 'Escudo Social', year: 2020, source: 'https://www.boe.es/eli/es/rdl/2020/03/31/11' },
  { title: 'Los ERTE', year: 2020, source: 'https://www.boe.es/eli/es/rdl/2020/03/17/8' },
  { title: 'Ingreso Mínimo Vital', year: 2020, source: 'https://www.boe.es/buscar/pdf/2020/BOE-A-2020-11416-consolidado.pdf' },
  { title: 'Ley de Teletrabajo', year: 2020, source: 'https://www.boe.es/boe/dias/2020/09/23/pdfs/BOE-A-2020-11043.pdf' },
  { title: 'Fondos Next Generation', year: 2020, source: 'https://www.boe.es/eli/es/rdl/2020/12/30/36' },
  { title: 'Ley de Educación', year: 2020, source: 'https://www.boe.es/eli/es/lo/2020/12/29/3/con' },
  // 2021
  { title: 'Ley de Eutanasia', year: 2021, source: 'https://www.boe.es/eli/es/lo/2021/03/24/3/con' },
  { title: 'Ley Rider', year: 2021, source: 'https://www.boe.es/eli/es/l/2021/09/28/12' },
  { title: 'Ley de Protección a la Infancia', year: 2021, source: 'https://www.boe.es/eli/es/lo/2021/06/04/8/con' },
  { title: 'Ley de Cambio Climático', year: 2021, source: 'https://www.boe.es/eli/es/l/2021/05/20/7' },
  { title: 'Capacidad jurídica plena', year: 2021, source: 'https://www.boe.es/eli/es/l/2021/06/02/8' },
  { title: 'Ley de la Cadena Alimentaria', year: 2021, source: 'https://www.boe.es/eli/es/l/2021/12/14/16' },
  { title: 'Pensiones ligadas al IPC', year: 2021, source: 'https://www.boe.es/eli/es/l/2021/12/28/21' },
  { title: 'Reforma Laboral', year: 2021, source: 'https://www.boe.es/eli/es/res/2022/02/03/(3)' },
  // 2022
  { title: 'Excepción Ibérica', year: 2022, source: 'https://www.boe.es/eli/es/rdl/2022/05/13/10' },
  { title: 'Ley de Residuos', year: 2022, source: 'https://www.boe.es/boe/dias/2022/04/09/pdfs/BOE-A-2022-5809.pdf' },
  { title: 'Ley de Formación Profesional', year: 2022, source: 'https://www.boe.es/buscar/act.php?id=BOE-A-2022-5139' },
  { title: 'Ley Zerolo', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/07/12/15' },
  { title: 'Paro para las empleadas del hogar', year: 2022, source: 'https://www.boe.es/eli/es/rdl/2022/09/06/16' },
  { title: 'Ley del Solo Sí es Sí', year: 2022, source: 'https://www.boe.es/eli/es/lo/2022/09/06/10' },
  { title: 'Ley Crea y Crece', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/09/28/18' },
  { title: 'Bono Cultural Joven', year: 2022, source: 'https://www.boe.es/eli/es/rd/2022/03/22/210' },
  { title: 'Abono de transporte gratuito', year: 2022, source: 'https://www.boe.es/eli/es/rdl/2022/08/01/14' },
  { title: 'Ley de la Ciencia', year: 2022, source: 'https://www.boe.es/boe/dias/2022/09/06/pdfs/BOE-A-2022-14581.pdf' },
  { title: 'Ley de Memoria Democrática', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/10/19/20' },
  { title: 'Impuesto a la banca y las energéticas', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/12/27/38/con/20221228' },
  { title: 'Impuesto a las grandes fortunas', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/12/27/38/con/20221228' },
  { title: 'Ley de Startups', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/12/21/28' },
  { title: 'Ley del Deporte', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/12/30/39' },
  // 2023
  { title: 'IVA cero en alimentos básicos', year: 2023, source: 'https://www.boe.es/eli/es/rdl/2022/12/27/20' },
  { title: 'Bajas por regla dolorosa', year: 2023, source: 'https://www.boe.es/eli/es/lo/2023/02/28/1' },
  { title: 'Ley Trans', year: 2023, source: 'https://www.boe.es/boe/dias/2023/03/01/pdfs/BOE-A-2023-5366.pdf' },
  { title: 'Reforma de las pensiones', year: 2023, source: 'https://www.boe.es/buscar/act.php?id=BOE-A-2023-6967' },
  { title: 'Protección de los denunciantes', year: 2023, source: 'https://www.boe.es/boe/dias/2023/02/21/pdfs/BOE-A-2023-4513.pdf' },
  { title: 'Ley de Universidades', year: 2023, source: 'https://www.boe.es/eli/es/lo/2023/03/22/2' },
  { title: 'Ley de Bienestar Animal', year: 2023, source: 'https://www.boe.es/boe/dias/2023/03/29/pdfs/BOE-A-2023-7936.pdf' },
  { title: 'Agencia Espacial Española', year: 2023, source: 'https://www.boe.es/boe/dias/2023/03/08/pdfs/BOE-A-2023-6082.pdf' },
  { title: 'Ley de Vivienda', year: 2023, source: 'https://www.boe.es/eli/es/l/2023/05/24/12' },
  { title: 'Verano Joven', year: 2023, source: 'https://www.boe.es/eli/es/rdl/2023/05/11/4' },
  { title: 'Permiso parental de ocho semanas', year: 2023, source: 'https://www.boe.es/eli/es/rdl/2023/06/28/5' },
  { title: 'Lenguas cooficiales en el Congreso', year: 2023, source: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2023-19919' },
  // 2024
  { title: 'Artículo 49 sin «disminuidos»', year: 2024, source: 'https://www.boe.es/boe/dias/2024/02/17/pdfs/BOE-A-2024-3099.pdf' },
  { title: 'Reforma del subsidio de paro', year: 2024, source: 'https://www.boe.es/eli/es/rdl/2024/05/21/2' },
  { title: 'Reconocimiento de Palestina', year: 2024, source: 'https://www.boe.es/eli/es/rdl/2025/09/23/10' },
  { title: 'Ley de Amnistía', year: 2024, source: 'https://www.boe.es/eli/es/lo/2024/06/10/1' },
  { title: 'Ley de Paridad', year: 2024, source: 'https://www.boe.es/buscar/pdf/2024/BOE-A-2024-15936-consolidado.pdf' },
  { title: 'Ley ELA', year: 2024, source: 'https://www.boe.es/eli/es/l/2024/10/30/3' },
  { title: 'Nuevo Reglamento de Extranjería', year: 2024, source: 'https://www.boe.es/eli/es/rd/2024/11/19/1155' },
  // 2025
  { title: 'Ley de Eficiencia de la Justicia', year: 2025, source: 'https://www.boe.es/boe/dias/2025/01/03/pdfs/BOE-A-2025-76.pdf' },
  { title: 'Salario Mínimo de 1.184 €', year: 2025, source: 'https://www.boe.es/eli/es/rd/2025/02/11/87' },
  { title: 'Ley contra el Desperdicio Alimentario', year: 2025, source: 'https://www.boe.es/boe/dias/2025/04/02/pdfs/BOE-A-2025-6597.pdf' },
  { title: 'Fin de las Golden Visa', year: 2025, source: 'https://www.boe.es/eli/es/lo/2025/01/02/1' },
  { title: 'Ley de Movilidad Sostenible', year: 2025, source: 'https://www.boe.es/eli/es/l/2025/12/03/9' },
  // 2026
  { title: 'Regularización extraordinaria', year: 2026, source: 'https://www.boe.es/eli/es/rd/2026/04/14/316' },
  { title: 'Rebaja de los carburantes', year: 2026, source: 'https://www.boe.es/eli/es/rdl/2026/09/29/25' },
  { title: 'Decreto Maricarmen', year: 2026, source: 'https://www.boe.es/eli/es/rdl/2026/10/06/29' },
  { title: 'Salario Mínimo de 1.286 €', year: 2026, source: 'https://www.boe.es/eli/es/rd/2026/11/18/1013' },
];

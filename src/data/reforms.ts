// Le riforme mostrate quando si apre la testa, in ordine cronologico. Solo i titoli vanno a schermo;
// `source` è la fonte verificata (BOE o Moncloa quando possibile). Verificate il 30/11/2026.
export interface Reform {
  title: string;
  year: number;
  source: string;
}

export const reforms: Reform[] = [
  // 2018
  { title: 'Sanidad Universal', year: 2018, source: 'https://www.boe.es/eli/es/rdl/2018/07/27/7' },
  { title: 'Acogida del Aquarius', year: 2018, source: 'https://www.lamoncloa.gob.es/presidente/actividades/Paginas/2018/110618-sanchezaquarius.aspx' },
  { title: 'Adiós al impuesto al sol', year: 2018, source: 'https://www.legaltoday.com/actualidad-juridica/noticias-de-derecho/un-rd-ley-reconoce-el-derecho-al-autoconsumo-electrico-y-elimina-el-impuesto-al-sol-2018-10-08/' },
  { title: 'Impuesto hipotecario a la banca', year: 2018, source: 'https://www.hacienda.gob.es/en-GB/Prensa/En Portada/2018/Paginas/20181108_CM_AJD.aspx' },
  { title: 'Ley de Derechos Digitales', year: 2018, source: 'https://boe.es/eli/es/lo/2018/12/05/3/con' },
  { title: 'Voto para las personas con discapacidad', year: 2018, source: 'https://www.boe.es/eli/es/lo/2018/12/05/2' },
  // 2019
  { title: 'Subida del Salario Mínimo', year: 2019, source: 'https://www.lamoncloa.gob.es/consejodeministros/Paginas/enlaces/211218-enlacesmi.aspx' },
  { title: 'Permisos de nacimiento iguales', year: 2019, source: 'https://elderecho.com/congreso-convalida-real-decreto-ley-amplia-permiso-paternidad-las-16-semanas' },
  { title: 'Registro de la jornada', year: 2019, source: 'https://www.boe.es/eli/es/rdl/2019/03/08/8/con/20191012' },
  { title: 'Subsidio para mayores de 52', year: 2019, source: 'https://www.boe.es/eli/es/rdl/2019/03/08/8/con/20191012' },
  { title: 'Ley de Crédito Inmobiliario', year: 2019, source: 'https://www.boe.es/eli/es/l/2019/03/15/5' },
  { title: 'Alquileres de cinco años', year: 2019, source: 'https://www.garrigues.com/es_ES/noticia/la-nueva-regulacion-del-alquiler-aumenta-la-duracion-de-los-contratos-y-vincula-su-subida-al' },
  { title: 'Exhumación de Franco', year: 2019, source: 'https://www.lamoncloa.gob.es/presidente/actividades/Paginas/2019/241019-ps-declaracion.aspx' },
  // 2020
  { title: 'Escudo Social', year: 2020, source: 'https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/presidencia/Paginas/2020/31032020_medidascovid.aspx' },
  { title: 'Los ERTE', year: 2020, source: 'https://www.camara.es/sites/default/files/generico/camara_comercio_esp_-_recopilacion_medidas_adoptadas_por_el_gobierno_de_espana_-_crisis_sanitaria_-_5_junio_2020.pdf' },
  { title: 'Ingreso Mínimo Vital', year: 2020, source: 'https://www.BOE.es/buscar/pdf/2020/BOE-A-2020-11416-consolidado.pdf' },
  { title: 'Ley de Teletrabajo', year: 2020, source: 'https://www.boe.es/boe/dias/2020/09/23/pdfs/BOE-A-2020-11043.pdf' },
  { title: 'Fondos Next Generation', year: 2020, source: 'https://www.lamoncloa.gob.es/presidente/intervenciones/Paginas/2020/prsp21072020.aspx' },
  { title: 'Ley de Educación', year: 2020, source: 'https://www.boe.es/eli/es/lo/2020/12/29/3/con' },
  // 2021
  { title: 'Ley de Eutanasia', year: 2021, source: 'https://www.boe.es/eli/es/lo/2021/03/24/3/con' },
  { title: 'Ley Rider', year: 2021, source: 'https://www.osborneclarke.com/es/insights/principales-novedades-de-la-ley-rider' },
  { title: 'Ley de Protección a la Infancia', year: 2021, source: 'https://www.boe.es/eli/es/lo/2021/06/04/8/con' },
  { title: 'Ley de Cambio Climático', year: 2021, source: 'https://boe.es/eli/es/l/2021/05/20/7' },
  { title: 'Capacidad jurídica plena', year: 2021, source: 'https://revistas.usal.es/cuatro/index.php/ais/article/download/28118/27239/101597' },
  { title: 'Ley de la Cadena Alimentaria', year: 2021, source: 'https://www.boe.es/eli/es/l/2021/12/14/16' },
  { title: 'Pensiones ligadas al IPC', year: 2021, source: 'https://www.inclusion.gob.es/w/las-cortes-generales-aprueban-la-ley-que-garantiza-el-poder-adquisitivo-de-las-pensiones' },
  { title: 'Reforma Laboral', year: 2021, source: 'https://www.boe.es/eli/es/res/2022/02/03/(3)' },
  // 2022
  { title: 'Excepción Ibérica', year: 2022, source: 'https://www.miteco.gob.es/en/prensa/ultimas-noticias/2022/06/la_comision_europeaapruebaelmecanismoibericoparalimitarelpreciod.html' },
  { title: 'Ley de Residuos', year: 2022, source: 'https://www.boe.es/boe/dias/2022/04/09/pdfs/BOE-A-2022-5809.pdf' },
  { title: 'Ley de Formación Profesional', year: 2022, source: 'https://boe.es/buscar/act.php?id=BOE-A-2022-5139' },
  { title: 'Ley Zerolo', year: 2022, source: 'https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=117275' },
  { title: 'Paro para las empleadas del hogar', year: 2022, source: 'https://www.boe.es/eli/es/rdl/2022/09/06/16' },
  { title: 'Ley del Solo Sí es Sí', year: 2022, source: 'https://wikipedia.com/wiki/Ley_del_solo_s%C3%AD_es_s%C3%AD' },
  { title: 'Ley Crea y Crece', year: 2022, source: 'https://www.cuatrecasas.com/es/spain/art/espana-ley-crea-y-crece-medidas-societarias' },
  { title: 'Bono Cultural Joven', year: 2022, source: 'https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/cultura/Paginas/2022/210722-solicitudes-bono-cultural-joven.aspx' },
  { title: 'Abono de transporte gratuito', year: 2022, source: 'https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/transportes/Paginas/2022/180822_gratuidad-trenes.aspx' },
  { title: 'Ley de la Ciencia', year: 2022, source: 'https://www.boe.es/boe/dias/2022/09/06/pdfs/BOE-A-2022-14581.pdf' },
  { title: 'Ley de Memoria Democrática', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/10/19/20' },
  { title: 'Impuesto a la banca y las energéticas', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/12/27/38/con/20221228' },
  { title: 'Impuesto a las grandes fortunas', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/12/27/38/con/20221228' },
  { title: 'Ley de Startups', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/12/21/28' },
  { title: 'Ley del Deporte', year: 2022, source: 'https://www.boe.es/eli/es/l/2022/12/30/39' },
  // 2023
  { title: 'IVA cero en alimentos básicos', year: 2023, source: 'https://www.hacienda.gob.es/GabineteMinistro/Notas%20Prensa/2022/CONSEJO-DE-MINISTROS/27-12-22-NP-CM-RDL-REBAJA-IVA-ALIMENTOS-Y-MEDIDAS-CONTRA-LA-INFLACION.pdf' },
  { title: 'Bajas por regla dolorosa', year: 2023, source: 'https://noticias.juridicas.com/actualidad/noticias/17804-lo-1-2023:-nuevas-situaciones-de-incapacidad-temporal-para-las-mujeres/' },
  { title: 'Ley Trans', year: 2023, source: 'https://boe.es/boe/dias/2023/03/01/pdfs/BOE-A-2023-5366.pdf' },
  { title: 'Reforma de las pensiones', year: 2023, source: 'https://boe.es/buscar/act.php?id=BOE-A-2023-6967' },
  { title: 'Protección de los denunciantes', year: 2023, source: 'https://boe.es/boe/dias/2023/02/21/pdfs/BOE-A-2023-4513.pdf' },
  { title: 'Ley de Universidades', year: 2023, source: 'https://www.boe.es/eli/es/lo/2023/03/22/2' },
  { title: 'Ley de Bienestar Animal', year: 2023, source: 'https://www.boe.es/boe/dias/2023/03/29/pdfs/BOE-A-2023-7936.pdf' },
  { title: 'Agencia Espacial Española', year: 2023, source: 'https://www.boe.es/boe/dias/2023/03/08/pdfs/BOE-A-2023-6082.pdf' },
  { title: 'Ley de Vivienda', year: 2023, source: 'https://www.boe.es/eli/es/l/2023/05/24/12' },
  { title: 'Verano Joven', year: 2023, source: 'https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/transportes/Paginas/2023/240923-balance-final-verano-aspx.aspx' },
  { title: 'Lenguas cooficiales en el Congreso', year: 2023, source: 'https://maldita.es/malditateexplica/20230921/lenguas-cooficiales-congreso-norma/' },
  // 2024
  { title: 'Artículo 49 sin «disminuidos»', year: 2024, source: 'https://www.boe.es/boe/dias/2024/02/17/pdfs/BOE-A-2024-3099.pdf' },
  { title: 'Reforma del subsidio de paro', year: 2024, source: 'https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/trabajo14/Paginas/2024/200624-diaz-pleno-congreso-diputados.aspx' },
  { title: 'Reconocimiento de Palestina', year: 2024, source: 'https://www.lamoncloa.gob.es/presidente/actividades/Paginas/2024/280524-sanchez-declaracion-estado-palestina.aspx' },
  { title: 'Ley de Amnistía', year: 2024, source: 'https://www.boe.es/eli/es/lo/2024/06/10/1' },
  { title: 'Ley de Paridad', year: 2024, source: 'https://boe.es/buscar/pdf/2024/BOE-A-2024-15936-consolidado.pdf' },
  { title: 'Ley ELA', year: 2024, source: 'https://www.boe.es/eli/es/l/2024/10/30/3' },
  { title: 'Nuevo Reglamento de Extranjería', year: 2024, source: 'https://www.iberley.es/noticias/publicado-nuevo-reglamento-extranjeria-34156' },
  // 2025
  { title: 'Ley de Eficiencia de la Justicia', year: 2025, source: 'https://boe.es/boe/dias/2025/01/03/pdfs/BOE-A-2025-76.pdf' },
  { title: 'Salario Mínimo de 1.184 €', year: 2025, source: 'https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/trabajo14/Paginas/2025/100225-trabajo-sindicatos-firma-acuerdo-smi.aspx' },
  { title: 'Ley contra el Desperdicio Alimentario', year: 2025, source: 'https://www.boe.es/boe/dias/2025/04/02/pdfs/BOE-A-2025-6597.pdf' },
  { title: 'Fin de las Golden Visa', year: 2025, source: 'https://www.lamoncloa.gob.es/serviciosdeprensa/notasprensa/vivienda-agenda-urbana/Paginas/2025/020425-fin-golden-visa.aspx' },
  { title: 'Ley de Movilidad Sostenible', year: 2025, source: 'https://derecholocal.es/novedad-legislativa/aprobada-la-ley-estatal-de-movilidad-sostenible' },
  // 2026
  { title: 'Regularización extraordinaria', year: 2026, source: 'https://www.inclusion.gob.es/w/el-gobierno-aprueba-la-regularizacion-administrativa-extraordinaria-de-personas-migrantes-que-ya-residen-en-espana' },
];

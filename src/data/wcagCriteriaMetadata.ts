import type { WCAGLevel, WCAGVersion } from '@/types/common.types';

export interface WcagCriterionMetadata {
  id: string; // Ej: '1.1.1'
  description: string;
  level: WCAGLevel; // 'A' | 'AA' | 'AAA'
  versions: WCAGVersion[]; // ['2.0', '2.1', '2.2']
}

export const wcagCriteriaMetadata: WcagCriterionMetadata[] = [
  // Principio 1: Perceptible
  {
    id: '1.1.1',
    description: 'Texto alternativo para imágenes',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },

  {
    id: '1.2.1',
    description: 'Solo audio y solo video (pregrabado)',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.2.2',
    description: 'Subtítulos (pregrabados)',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.2.3',
    description: 'Descripción de audio o alternativa multimedia (pregrabado)',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.2.4',
    description: 'Subtítulos (en vivo)',
    level: 'AA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.2.5',
    description: 'Descripción de audio (pregrabado)',
    level: 'AA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.2.6',
    description: 'Lengua de señas (pregrabado)',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.2.7',
    description: 'Alternativa multimedia (pregrabado)',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.2.8',
    description: 'Descripción de audio (en vivo)',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },

  {
    id: '1.3.1',
    description: 'Información y relaciones',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.3.2',
    description: 'Secuencia significativa',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.3.3',
    description: 'Características sensoriales',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  { id: '1.3.4', description: 'Orientación', level: 'AA', versions: ['2.1', '2.2'] },
  {
    id: '1.3.5',
    description: 'Identificación del propósito de entrada',
    level: 'AA',
    versions: ['2.1', '2.2'],
  },
  {
    id: '1.3.6',
    description: 'Identificación del propósito',
    level: 'AAA',
    versions: ['2.1', '2.2'],
  },

  { id: '1.4.1', description: 'Uso del color', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  { id: '1.4.2', description: 'Control de audio', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  { id: '1.4.3', description: 'Contraste (mínimo)', level: 'AA', versions: ['2.0', '2.1', '2.2'] },
  {
    id: '1.4.4',
    description: 'Cambio de tamaño del texto',
    level: 'AA',
    versions: ['2.0', '2.1', '2.2'],
  },
  { id: '1.4.5', description: 'Texto en imágenes', level: 'AA', versions: ['2.0', '2.1', '2.2'] },
  {
    id: '1.4.6',
    description: 'Contraste (mejorado)',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.4.7',
    description: 'Control de audio sin interferencia',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.4.8',
    description: 'Presentación visual',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.4.9',
    description: 'Imágenes de texto (sin excepción)',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '1.4.10',
    description: 'Reflujo de contenido (reflow)',
    level: 'AA',
    versions: ['2.1', '2.2'],
  },
  {
    id: '1.4.11',
    description: 'Contraste de elementos no textuales',
    level: 'AA',
    versions: ['2.1', '2.2'],
  },
  { id: '1.4.12', description: 'Espaciado del texto', level: 'AA', versions: ['2.1', '2.2'] },
  {
    id: '1.4.13',
    description: 'Contenido al pasar el cursor o al enfocarse',
    level: 'AA',
    versions: ['2.1', '2.2'],
  },

  // Principio 2: Operable
  { id: '2.1.1', description: 'Teclado', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  {
    id: '2.1.2',
    description: 'Sin trampas de teclado',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '2.1.3',
    description: 'Teclado (sin excepción)',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '2.1.4',
    description: 'Accesos por teclado (atajos)',
    level: 'A',
    versions: ['2.1', '2.2'],
  },

  { id: '2.2.1', description: 'Tiempo ajustable', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  {
    id: '2.2.2',
    description: 'Pausar, detener, ocultar',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '2.2.3',
    description: 'Sin límite de tiempo',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },
  { id: '2.2.4', description: 'Interrupciones', level: 'AAA', versions: ['2.0', '2.1', '2.2'] },
  { id: '2.2.5', description: 'Reautenticación', level: 'AAA', versions: ['2.0', '2.1', '2.2'] },

  { id: '2.3.1', description: 'Parpadeo', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  {
    id: '2.3.2',
    description: 'Parpadeo (triple o inferior)',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },
  { id: '2.3.3', description: 'Animación de movimientos', level: 'AAA', versions: ['2.1', '2.2'] },

  { id: '2.4.1', description: 'Evitar bloques', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  { id: '2.4.2', description: 'Título de página', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  { id: '2.4.3', description: 'Orden de tabulación', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  {
    id: '2.4.4',
    description: 'Propósito del enlace (en contexto)',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '2.4.5',
    description: 'Múltiples formas de navegación',
    level: 'AA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '2.4.6',
    description: 'Encabezados y etiquetas',
    level: 'AA',
    versions: ['2.0', '2.1', '2.2'],
  },
  { id: '2.4.7', description: 'Foco visible', level: 'AA', versions: ['2.0', '2.1', '2.2'] },

  { id: '2.5.1', description: 'Gestos del puntero', level: 'A', versions: ['2.1', '2.2'] },
  { id: '2.5.2', description: 'Cancelación del puntero', level: 'A', versions: ['2.1', '2.2'] },
  { id: '2.5.3', description: 'Etiqueta en el nombre', level: 'A', versions: ['2.1', '2.2'] },
  { id: '2.5.4', description: 'Activación por movimiento', level: 'A', versions: ['2.1', '2.2'] },
  { id: '2.5.5', description: 'Tamaño del objetivo', level: 'AAA', versions: ['2.1', '2.2'] },
  { id: '2.5.6', description: 'Entrada simultánea', level: 'AAA', versions: ['2.1', '2.2'] },
  { id: '2.5.7', description: 'Arrastrar sin movimiento', level: 'AA', versions: ['2.2'] },
  { id: '2.5.8', description: 'Tamaño del objetivo mínimo', level: 'AA', versions: ['2.2'] },

  // Principio 3: Comprensible
  { id: '3.1.1', description: 'Idioma de la página', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  { id: '3.1.2', description: 'Idioma de partes', level: 'AA', versions: ['2.0', '2.1', '2.2'] },
  { id: '3.1.3', description: 'Idioma inusual', level: 'AAA', versions: ['2.0', '2.1', '2.2'] },

  { id: '3.2.1', description: 'Cambio en el foco', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  {
    id: '3.2.2',
    description: 'Cambio por entrada del usuario',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '3.2.3',
    description: 'Navegación consistente',
    level: 'AA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '3.2.4',
    description: 'Identificación consistente',
    level: 'AA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '3.2.5',
    description: 'Cambio por acción del usuario',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },

  { id: '3.3.1', description: 'Errores de entrada', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  {
    id: '3.3.2',
    description: 'Etiquetas o instrucciones',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '3.3.3',
    description: 'Sugerencias para errores',
    level: 'AA',
    versions: ['2.0', '2.1', '2.2'],
  },
  {
    id: '3.3.4',
    description: 'Prevención de errores (legales, financieros, etc.)',
    level: 'AA',
    versions: ['2.0', '2.1', '2.2'],
  },
  { id: '3.3.5', description: 'Ayuda contextual', level: 'AAA', versions: ['2.0', '2.1', '2.2'] },
  {
    id: '3.3.6',
    description: 'Prevención avanzada de errores',
    level: 'AAA',
    versions: ['2.0', '2.1', '2.2'],
  },

  // Principio 4: Robusto
  {
    id: '4.1.1',
    description: 'Procesamiento de sintaxis',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
  },
  { id: '4.1.2', description: 'Nombre, rol, valor', level: 'A', versions: ['2.0', '2.1', '2.2'] },
  { id: '4.1.3', description: 'Mensajes de estado', level: 'AA', versions: ['2.1', '2.2'] },
];

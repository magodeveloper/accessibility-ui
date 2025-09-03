import type { WCAGLevel, WCAGVersion } from '@/types/common.types';

/**
 * Información detallada de un criterio WCAG
 */
export interface WcagCriterionMetadata {
  /** Identificador único del criterio (ej: '1.1.1') */
  id: string;
  /** Descripción corta del criterio */
  description: string;
  /** Nivel de conformidad WCAG */
  level: WCAGLevel;
  /** Versiones de WCAG donde aplica el criterio */
  versions: WCAGVersion[];
  /** Principio WCAG al que pertenece (1-4) */
  principle?: 1 | 2 | 3 | 4;
  /** Pauta dentro del principio */
  guideline?: string;
  /** Técnicas de implementación recomendadas */
  techniques?: string[];
  /** Casos de fallo comunes */
  failures?: string[];
  /** Enlace a documentación oficial */
  documentationUrl?: string;
  /** Prioridad de implementación (1-5, siendo 1 la más alta) */
  implementationPriority?: 1 | 2 | 3 | 4 | 5;
}

/**
 * Categorías de criterios WCAG por principio
 */
export const WCAG_PRINCIPLES = {
  1: 'Perceptible',
  2: 'Operable',
  3: 'Comprensible',
  4: 'Robusto',
} as const;

/**
 * Metadatos de niveles WCAG con información adicional
 */
export const WCAG_LEVELS_INFO = {
  A: {
    name: 'Nivel A',
    description: 'Nivel mínimo de conformidad',
    priority: 1,
    color: '#28a745',
  },
  AA: {
    name: 'Nivel AA',
    description: 'Nivel estándar de conformidad',
    priority: 2,
    color: '#ffc107',
  },
  AAA: {
    name: 'Nivel AAA',
    description: 'Nivel máximo de conformidad',
    priority: 3,
    color: '#dc3545',
  },
} as const;

/**
 * Criterios WCAG organizados con metadatos completos
 * Incluye información para análisis, validación y documentación
 */
export const wcagCriteriaMetadata: WcagCriterionMetadata[] = [
  // Principio 1: Perceptible - La información debe ser presentada de maneras que los usuarios puedan percibir
  {
    id: '1.1.1',
    description: 'Texto alternativo para imágenes',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
    principle: 1,
    guideline: '1.1 Alternativas de texto',
    implementationPriority: 1,
    documentationUrl: 'https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html',
  },

  {
    id: '1.2.1',
    description: 'Solo audio y solo video (pregrabado)',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
    principle: 1,
    guideline: '1.2 Medios tempodependientes',
    implementationPriority: 2,
  },
  {
    id: '1.2.2',
    description: 'Subtítulos (pregrabados)',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
    principle: 1,
    guideline: '1.2 Medios tempodependientes',
    implementationPriority: 1,
  },
  {
    id: '1.2.3',
    description: 'Descripción de audio o alternativa multimedia (pregrabado)',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
    principle: 1,
    guideline: '1.2 Medios tempodependientes',
    implementationPriority: 2,
  },
  {
    id: '1.2.4',
    description: 'Subtítulos (en vivo)',
    level: 'AA',
    versions: ['2.0', '2.1', '2.2'],
    principle: 1,
    guideline: '1.2 Medios tempodependientes',
    implementationPriority: 2,
  },
  {
    id: '1.2.5',
    description: 'Descripción de audio (pregrabado)',
    level: 'AA',
    versions: ['2.0', '2.1', '2.2'],
    principle: 1,
    guideline: '1.2 Medios tempodependientes',
    implementationPriority: 3,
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
  {
    id: '4.1.2',
    description: 'Nombre, rol, valor',
    level: 'A',
    versions: ['2.0', '2.1', '2.2'],
    principle: 4,
    guideline: '4.1 Compatible',
    implementationPriority: 1,
  },
  {
    id: '4.1.3',
    description: 'Mensajes de estado',
    level: 'AA',
    versions: ['2.1', '2.2'],
    principle: 4,
    guideline: '4.1 Compatible',
    implementationPriority: 2,
  },
];

/**
 * Funciones utilitarias para trabajar con criterios WCAG
 */
export class WCAGCriteriaUtils {
  /**
   * Obtener criterio por ID
   */
  static getCriterionById(id: string): WcagCriterionMetadata | undefined {
    return wcagCriteriaMetadata.find(criterion => criterion.id === id);
  }

  /**
   * Filtrar criterios por nivel
   */
  static getCriteriaByLevel(level: WCAGLevel): WcagCriterionMetadata[] {
    return wcagCriteriaMetadata.filter(criterion => criterion.level === level);
  }

  /**
   * Filtrar criterios por principio
   */
  static getCriteriaByPrinciple(principle: 1 | 2 | 3 | 4): WcagCriterionMetadata[] {
    return wcagCriteriaMetadata.filter(criterion => criterion.principle === principle);
  }

  /**
   * Filtrar criterios por versión WCAG
   */
  static getCriteriaByVersion(version: WCAGVersion): WcagCriterionMetadata[] {
    return wcagCriteriaMetadata.filter(criterion => criterion.versions.includes(version));
  }

  /**
   * Obtener criterios por prioridad de implementación
   */
  static getCriteriaByPriority(priority: 1 | 2 | 3 | 4 | 5): WcagCriterionMetadata[] {
    return wcagCriteriaMetadata.filter(criterion => criterion.implementationPriority === priority);
  }

  /**
   * Ordenar criterios por prioridad de implementación
   */
  static sortByImplementationPriority(criteria: WcagCriterionMetadata[]): WcagCriterionMetadata[] {
    return [...criteria].sort((a, b) => {
      const priorityA = a.implementationPriority ?? 5;
      const priorityB = b.implementationPriority ?? 5;
      return priorityA - priorityB;
    });
  }

  /**
   * Agrupar criterios por principio
   */
  static groupByPrinciple(): Record<number, WcagCriterionMetadata[]> {
    return wcagCriteriaMetadata.reduce(
      (groups, criterion) => {
        const principle = criterion.principle ?? 0;
        if (!groups[principle]) {
          groups[principle] = [];
        }
        groups[principle].push(criterion);
        return groups;
      },
      {} as Record<number, WcagCriterionMetadata[]>,
    );
  }

  /**
   * Obtener estadísticas de criterios
   */
  static getStatistics() {
    const total = wcagCriteriaMetadata.length;
    const byLevel = {
      A: this.getCriteriaByLevel('A').length,
      AA: this.getCriteriaByLevel('AA').length,
      AAA: this.getCriteriaByLevel('AAA').length,
    };
    const byPrinciple = {
      1: this.getCriteriaByPrinciple(1).length,
      2: this.getCriteriaByPrinciple(2).length,
      3: this.getCriteriaByPrinciple(3).length,
      4: this.getCriteriaByPrinciple(4).length,
    };
    const byVersion = {
      '2.0': this.getCriteriaByVersion('2.0').length,
      '2.1': this.getCriteriaByVersion('2.1').length,
      '2.2': this.getCriteriaByVersion('2.2').length,
    };

    return {
      total,
      byLevel,
      byPrinciple,
      byVersion,
    };
  }

  /**
   * Buscar criterios por texto en descripción
   */
  static searchCriteria(searchText: string): WcagCriterionMetadata[] {
    const lowerSearchText = searchText.toLowerCase();
    return wcagCriteriaMetadata.filter(
      criterion =>
        criterion.description.toLowerCase().includes(lowerSearchText) ||
        criterion.id.includes(searchText) ||
        criterion.guideline?.toLowerCase().includes(lowerSearchText),
    );
  }

  /**
   * Validar ID de criterio
   */
  static isValidCriterionId(id: string): boolean {
    return /^\d+\.\d+\.\d+$/.test(id) && wcagCriteriaMetadata.some(c => c.id === id);
  }

  /**
   * Obtener criterios críticos (nivel A y prioridad alta)
   */
  static getCriticalCriteria(): WcagCriterionMetadata[] {
    return wcagCriteriaMetadata.filter(
      criterion => criterion.level === 'A' && (criterion.implementationPriority ?? 5) <= 2,
    );
  }
}

/**
 * Mapa de acceso rápido por ID para mejor rendimiento
 */
export const WCAG_CRITERIA_BY_ID = wcagCriteriaMetadata.reduce(
  (map, criterion) => {
    map[criterion.id] = criterion;
    return map;
  },
  {} as Record<string, WcagCriterionMetadata>,
);

/**
 * Array de IDs ordenados para validaciones rápidas
 */
export const WCAG_CRITERIA_IDS = wcagCriteriaMetadata
  .map(c => c.id)
  .sort((a, b) => a.localeCompare(b));

/**
 * Exportación de constantes comunes
 */
export const WCAG_CONSTANTS = {
  TOTAL_CRITERIA: wcagCriteriaMetadata.length,
  LEVELS: ['A', 'AA', 'AAA'] as const,
  VERSIONS: ['2.0', '2.1', '2.2'] as const,
  PRINCIPLES: [1, 2, 3, 4] as const,
  PRIORITIES: [1, 2, 3, 4, 5] as const,
} as const;

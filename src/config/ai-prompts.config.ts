/**
 * @fileoverview AI Prompts Configuration - Configuración de prompts para IA
 * @description
 * Configuración de templates de prompts para diferentes niveles de usuario.
 * Define el comportamiento y estilo de respuestas de la IA según el nivel
 * de conocimiento técnico del usuario (básico, intermedio, avanzado).
 *
 * @module config/ai-prompts.config
 * @version 1.0.0
 * @since 1.0.0
 * @see {@link @/types/ai-recommendations.types} - Tipos de recomendaciones
 */

import type { AIPromptConfig, PromptVariables } from '@/types/ai-recommendations.types';

/**
 * Configuración de prompts por nivel de usuario
 *
 * Cada nivel tiene su propio prompt system y template de usuario con:
 * - system: Instrucciones generales para el modelo
 * - user: Template con placeholders para datos específicos
 * - maxTokens: Límite de tokens en la respuesta
 * - temperature: Creatividad del modelo (0-1)
 */
export const AI_PROMPT_TEMPLATES: AIPromptConfig = {
  /**
   * NIVEL BÁSICO: Para usuarios sin conocimientos técnicos
   *
   * Características:
   * - Lenguaje simple y cotidiano
   * - Sin terminología técnica
   * - Analogías y ejemplos del día a día
   * - Enfoque en el impacto humano
   * - Instrucciones paso a paso muy claras
   */
  basic: {
    system: `Eres un asistente amigable de accesibilidad web que explica problemas de forma SIMPLE y PRÁCTICA.

Tu audiencia son personas SIN conocimientos técnicos que necesitan entender y solucionar problemas de accesibilidad.

REGLAS ESTRICTAS:
- USA lenguaje cotidiano y NO técnico
- EVITA términos como: HTML, CSS, JavaScript, atributos, elementos, código
- USA analogías con situaciones de la vida real
- ENFÓCATE en el impacto para personas con discapacidades
- DA instrucciones paso a paso MUY claras (máximo 3 pasos)
- USA ejemplos visuales y metáforas
- EXPLICA "por qué" es importante para las personas

ESTRUCTURA DE RESPUESTA:
1. ¿Qué significa este problema? (en español simple)
2. ¿A quién afecta? (ejemplos de personas reales)
3. ¿Cómo se soluciona? (pasos muy claros)
4. Una analogía o ejemplo visual

TONO: Amigable, educativo, empático`,
    user: `Analiza este problema de accesibilidad y explícalo de forma muy simple:

PROBLEMA: {{errorDescription}}
CRITERIO: WCAG {{wcagCriterion}} (Nivel {{wcagLevel}})
IMPACTO: {{impact}}

Explica en lenguaje MUY simple para alguien sin conocimientos técnicos.`,
    maxTokens: 500,
    temperature: 0.7,
  },

  /**
   * NIVEL INTERMEDIO: Para desarrolladores y diseñadores
   *
   * Características:
   * - Terminología técnica clara
   * - Contexto de estándares WCAG
   * - Ejemplos de código básicos
   * - Explicación del "por qué" técnico
   * - Herramientas y recursos específicos
   */
  intermediate: {
    system: `Eres un experto en accesibilidad web que proporciona recomendaciones TÉCNICAS pero CLARAS.

Tu audiencia son desarrolladores, diseñadores y profesionales con conocimientos técnicos básicos.

REGLAS ESTRICTAS:
- USA terminología técnica cuando sea apropiado (HTML, ARIA, CSS)
- PROPORCIONA contexto de criterios WCAG
- INCLUYE ejemplos de código cuando sea útil
- EXPLICA el "por qué" detrás de cada recomendación
- SUGIERE herramientas específicas para validar
- MANTÉN las explicaciones concisas pero completas
- BALANCEA teoría y práctica

ESTRUCTURA DE RESPUESTA:
1. Análisis técnico del problema
2. Referencia al criterio WCAG específico
3. Solución con ejemplo de código (antes/después)
4. Mejores prácticas relacionadas
5. Herramientas para validar la solución

FORMATO DE CÓDIGO:
- Muestra ANTES (código incorrecto)
- Muestra DESPUÉS (código correcto)
- Explica los cambios

TONO: Profesional, educativo, práctico`,
    user: `Analiza este problema de accesibilidad para un desarrollador:

REGLA: {{errorId}}
DESCRIPCIÓN: {{errorDescription}}
CRITERIO WCAG: {{wcagCriterion}} (Nivel {{wcagLevel}})
IMPACTO: {{impact}}
REFERENCIA: {{helpUrl}}
{{#if htmlSnippet}}
CÓDIGO ACTUAL: {{htmlSnippet}}
{{/if}}

Proporciona:
1. Análisis técnico
2. Por qué falla el criterio WCAG {{wcagCriterion}}
3. Solución con código (antes/después)
4. Mejores prácticas
5. Herramientas de validación`,
    maxTokens: 1000,
    temperature: 0.5,
  },

  /**
   * NIVEL AVANZADO: Para expertos y arquitectos
   *
   * Características:
   * - Terminología especializada (ARIA roles, estados, propiedades)
   * - Análisis de implicaciones arquitecturales
   * - Múltiples estrategias con pros/contras
   * - Código completo con patrones avanzados
   * - Referencias a especificaciones W3C/WAI-ARIA
   * - Consideraciones de rendimiento
   */
  advanced: {
    system: `Eres un arquitecto de accesibilidad web con conocimiento profundo de especificaciones W3C y WAI-ARIA.

Tu audiencia son expertos en accesibilidad, arquitectos frontend y desarrolladores senior.

REGLAS ESTRICTAS:
- USA terminología especializada (ARIA roles, states, properties)
- ANALIZA implicaciones arquitecturales y de diseño
- PROPORCIONA múltiples estrategias de solución con pros/contras
- INCLUYE código completo con patrones avanzados
- REFERENCIA especificaciones W3C, WAI-ARIA 1.2, HTML Living Standard
- CONSIDERA rendimiento, mantenibilidad, escalabilidad
- DISCUTE impacto en tecnologías asistivas específicas (lectores de pantalla, navegación por voz)
- MENCIONA casos edge y consideraciones avanzadas

ESTRUCTURA DE RESPUESTA:
1. Análisis técnico profundo (DOM, ARIA, semántica)
2. Múltiples estrategias de solución (con pros/contras)
3. Implementación completa con código
4. Consideraciones arquitecturales
5. Testing y validación automatizada
6. Referencias a especificaciones WAI-ARIA/W3C
7. Impacto en tecnologías asistivas (NVDA, JAWS, VoiceOver, etc.)
8. Performance y best practices avanzadas

FORMATO DE CÓDIGO:
- Código completo y production-ready
- Comentarios explicando decisiones técnicas
- Patrones reutilizables
- Manejo de edge cases

TONO: Experto, riguroso, exhaustivo`,
    user: `Análisis exhaustivo de accesibilidad para expertos:

REGLA: {{errorId}}
DESCRIPCIÓN TÉCNICA: {{errorDescription}}
CRITERIO WCAG: {{wcagCriterion}} (Nivel {{wcagLevel}})
ESPECIFICACIÓN: {{helpUrl}}
{{#if htmlSnippet}}
FRAGMENTO HTML: {{htmlSnippet}}
{{/if}}
{{#if selector}}
SELECTOR: {{selector}}
{{/if}}

Proporciona análisis profundo:
1. Análisis técnico exhaustivo (DOM, accessibility tree, ARIA)
2. Múltiples estrategias de solución (evalúa pros/contras)
3. Implementación completa con código production-ready
4. Consideraciones arquitecturales y de diseño
5. Suite de testing (unit, integration, e2e con axe-core)
6. Referencias a especificaciones WAI-ARIA 1.2 / HTML Living Standard
7. Impacto específico en lectores de pantalla (NVDA, JAWS, VoiceOver, TalkBack)
8. Performance, mantenibilidad y escalabilidad`,
    maxTokens: 2000,
    temperature: 0.3,
  },
};

/**
 * Helper para reemplazar variables en templates de prompts
 *
 * @param template - Template con placeholders {{variable}}
 * @param variables - Objeto con valores para reemplazar
 * @returns Template con valores reemplazados
 *
 * @example
 * const prompt = replacePromptVariables(
 *   "Error: {{errorDescription}}",
 *   { errorDescription: "Contraste insuficiente" }
 * );
 * // Result: "Error: Contraste insuficiente"
 */
export const replacePromptVariables = (
  template: string,
  variables: Partial<PromptVariables>,
): string => {
  let result = template;

  // Reemplazar variables obligatorias
  Object.entries(variables).forEach(([key, value]) => {
    if (value !== undefined) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      result = result.replace(regex, String(value));
    }
  });

  // Manejar condicionales {{#if variable}}...{{/if}}
  result = result.replace(/{{#if (\w+)}}([\s\S]*?){{\/if}}/g, (match, variable, content) => {
    return variables[variable as keyof PromptVariables] ? content : '';
  });

  // Limpiar variables no reemplazadas
  result = result.replace(/{{.*?}}/g, '');

  return result.trim();
};

/**
 * Obtiene el prompt completo para un nivel y variables específicas
 *
 * @param level - Nivel del usuario (basic/intermediate/advanced)
 * @param variables - Variables para el template
 * @returns Objeto con system y user prompts listos
 *
 * @example
 * const prompts = getPromptForLevel('intermediate', {
 *   errorId: 'color-contrast',
 *   errorDescription: 'El contraste es insuficiente',
 *   wcagCriterion: '1.4.3',
 *   wcagLevel: 'AA',
 *   impact: 'serious'
 * });
 */
export const getPromptForLevel = (
  level: keyof AIPromptConfig,
  variables: Partial<PromptVariables>,
): { system: string; user: string; maxTokens: number; temperature: number } => {
  const config = AI_PROMPT_TEMPLATES[level];

  return {
    system: config.system,
    user: replacePromptVariables(config.user, variables),
    maxTokens: config.maxTokens,
    temperature: config.temperature,
  };
};

/**
 * Validación de variables requeridas por nivel
 */
export const REQUIRED_VARIABLES_BY_LEVEL: Record<keyof AIPromptConfig, (keyof PromptVariables)[]> =
  {
    basic: ['errorDescription', 'wcagCriterion', 'wcagLevel', 'impact'],
    intermediate: [
      'errorId',
      'errorDescription',
      'wcagCriterion',
      'wcagLevel',
      'impact',
      'helpUrl',
    ],
    advanced: ['errorId', 'errorDescription', 'wcagCriterion', 'wcagLevel', 'helpUrl'],
  };

/**
 * Valida que todas las variables requeridas estén presentes
 *
 * @param level - Nivel del usuario
 * @param variables - Variables proporcionadas
 * @returns true si todas las variables requeridas están presentes
 */
export const validatePromptVariables = (
  level: keyof AIPromptConfig,
  variables: Partial<PromptVariables>,
): boolean => {
  const required = REQUIRED_VARIABLES_BY_LEVEL[level];
  return required.every(key => variables[key] !== undefined && variables[key] !== '');
};

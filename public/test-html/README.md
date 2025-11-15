# 📋 Archivos HTML de Prueba - Violaciones de Accesibilidad

Esta carpeta contiene 3 archivos HTML con diferentes niveles de complejidad, diseñados específicamente para probar herramientas de análisis de accesibilidad web. **Todos los archivos contienen violaciones intencionales** de los criterios WCAG.

---

## 📁 Archivos Incluidos

### 1️⃣ `basic-violations.html` - **Nivel Básico**

**Descripción:** Página simple con violaciones comunes de accesibilidad.

**Violaciones Principales:**

- ❌ Imágenes sin atributo `alt`
- ❌ Contraste insuficiente de colores
- ❌ Inputs de formulario sin `<label>` asociados
- ❌ Enlaces sin texto descriptivo ("haga clic aquí")
- ❌ Botones sin texto accesible (solo iconos)
- ❌ Select sin label
- ❌ Div clickeable sin role ni accesibilidad
- ❌ Listas sin estructura semántica
- ❌ Texto muy pequeño
- ❌ Falta elemento `<h1>` principal

**Cantidad Estimada de Violaciones:** ~15-20

**Mejor para probar:**

- Detección básica de imágenes sin alt
- Problemas de contraste de color
- Formularios sin labels
- Estructura semántica básica

---

### 2️⃣ `medium-violations.html` - **Nivel Medio**

**Descripción:** Formulario de registro complejo con múltiples tipos de violaciones.

**Violaciones Principales:**

- ❌ Contraste insuficiente en títulos y enlaces
- ❌ Inputs sin labels asociados con `for`
- ❌ Foco no visible en elementos interactivos
- ❌ Checkboxes y radios sin `<fieldset>` y `<legend>`
- ❌ Tabla sin `scope` ni `headers`
- ❌ Validación solo en JavaScript sin alternativa HTML5
- ❌ Funciones que cambian el DOM sin aria-live
- ❌ Iframe sin atributo `title`
- ❌ Botones que simulan enlaces
- ❌ Estructura de encabezados incorrecta (saltos de niveles)
- ❌ Formulario sin atributos `method` y `action`
- ❌ Estados de error no accesibles
- ❌ Toggle de password sin accesibilidad

**Cantidad Estimada de Violaciones:** ~30-40

**Mejor para probar:**

- Formularios complejos
- Validación de contraste en múltiples elementos
- Estructura de tablas
- ARIA live regions
- Navegación por teclado

---

### 3️⃣ `complex-violations.html` - **Nivel Alto**

**Descripción:** Dashboard de e-commerce completo con múltiples componentes interactivos y violaciones avanzadas.

**Violaciones Principales:**

**Estructura y Navegación:**

- ❌ Header sin role landmark
- ❌ Navegación sin elemento `<nav>`
- ❌ Sidebar sin navigation role
- ❌ Footer sin landmark
- ❌ Elementos clickeables que no son botones ni enlaces

**Formularios y Controles:**

- ❌ Inputs sin labels asociados
- ❌ Checkboxes sin labels
- ❌ Select sin label
- ❌ Slider de rango sin labels
- ❌ Validación solo en JavaScript

**Contenido Visual:**

- ❌ Gráficos sin alternativa textual
- ❌ Badges de estado solo con color
- ❌ Cards estadísticas sin texto alternativo
- ❌ Iconos sin texto alternativo
- ❌ Imágenes sin alt (avatar, redes sociales)

**Interactividad:**

- ❌ Modal sin role dialog ni manejo de foco
- ❌ Tooltips solo con hover (sin teclado)
- ❌ Drag and drop sin alternativa
- ❌ Tabs sin ARIA
- ❌ Tabla ordenable sin indicación accesible
- ❌ Botones de acción sin texto (solo emojis)
- ❌ Infinite scroll sin aviso

**Accesibilidad Avanzada:**

- ❌ Foco no visible en elementos
- ❌ Actualizaciones en tiempo real sin aria-live
- ❌ Animaciones sin `prefers-reduced-motion`
- ❌ Elementos ocultos mal implementados
- ❌ Contraste insuficiente en múltiples lugares
- ❌ Tabla compleja sin scope y headers apropiados

**Cantidad Estimada de Violaciones:** ~60-80+

**Mejor para probar:**

- Aplicaciones web complejas
- Componentes interactivos avanzados
- ARIA roles y states
- Manejo de foco
- Regiones live
- Patrones de diseño complejos

---

## 🎯 Cómo Usar Estos Archivos

### **Opción 1: Análisis Directo desde URL**

1. Abrir la aplicación de análisis de accesibilidad
2. Ingresar la URL completa del archivo:
   ```
   http://localhost:3000/test-html/basic-violations.html
   http://localhost:3000/test-html/medium-violations.html
   http://localhost:3000/test-html/complex-violations.html
   ```

### **Opción 2: Copiar/Pegar Código HTML**

1. Abrir el archivo HTML en un editor de texto
2. Copiar todo el contenido
3. Pegar en el campo "Código HTML directo" de la aplicación

### **Opción 3: Abrir en Navegador**

1. Navegar a la carpeta `public/test-html/`
2. Abrir cualquier archivo `.html` directamente en el navegador
3. Usar las herramientas de desarrollo (F12) para inspeccionar

---

## 📊 Matriz de Cobertura de Violaciones

| Categoría WCAG                | Básico | Medio | Complejo |
| ----------------------------- | ------ | ----- | -------- |
| **Imágenes sin alt**          | ✅     | ✅    | ✅       |
| **Contraste de color**        | ✅     | ✅    | ✅       |
| **Labels de formulario**      | ✅     | ✅    | ✅       |
| **Estructura de encabezados** | ✅     | ✅    | ✅       |
| **Navegación por teclado**    | ⚠️     | ✅    | ✅       |
| **ARIA roles y states**       | ❌     | ⚠️    | ✅       |
| **Tablas complejas**          | ❌     | ✅    | ✅       |
| **Contenido dinámico**        | ❌     | ⚠️    | ✅       |
| **Modales y diálogos**        | ❌     | ❌    | ✅       |
| **Multimedia**                | ❌     | ⚠️    | ✅       |

**Leyenda:**

- ✅ Cobertura completa
- ⚠️ Cobertura parcial
- ❌ No incluido

---

## 🔍 Violaciones Esperadas por Herramienta

### **axe-core** (Debería detectar)

- ✅ Imágenes sin alt
- ✅ Elementos de formulario sin labels
- ✅ Contraste de color insuficiente
- ✅ Botones sin texto accesible
- ✅ Iframes sin title
- ✅ Tablas sin scope/headers

### **WAVE** (Debería detectar)

- ✅ Todo lo anterior +
- ✅ Orden de encabezados
- ✅ Estructura de listas
- ✅ Landmarks ausentes

### **Lighthouse** (Debería detectar)

- ✅ Todo lo anterior +
- ✅ Nombres accesibles
- ✅ Discernibilidad de enlaces
- ✅ Focus visible

---

## 💡 Notas Importantes

1. **Estos archivos son solo para pruebas:** No usar en producción.
2. **Violaciones intencionales:** Todos los errores son deliberados para testing.
3. **Actualización:** Los archivos pueden actualizarse con más violaciones según sea necesario.
4. **Compatibilidad:** Funcionan en todos los navegadores modernos.

---

## 🚀 Próximos Pasos

Para agregar más archivos de prueba:

1. Crear nuevo HTML en esta carpeta
2. Documentar las violaciones específicas
3. Actualizar este README
4. Probar con la herramienta de análisis

---

## 📞 Soporte

Si encuentras problemas o necesitas archivos de prueba adicionales, contacta al equipo de desarrollo.

---

**Última actualización:** 13 de noviembre de 2025

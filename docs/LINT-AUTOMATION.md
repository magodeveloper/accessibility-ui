# 🚀 Guía de Automatización de Linting

Esta guía explica cómo está configurado el linting automático en el proyecto y cómo usarlo.

## 📋 Tabla de Contenidos

1. [Formateo Automático en VS Code](#formateo-automático-en-vs-code)
2. [Lint en Pre-commit (Git Hooks)](#lint-en-pre-commit-git-hooks)
3. [Scripts de NPM](#scripts-de-npm)
4. [Configuración Manual](#configuración-manual)

---

## 🔧 Formateo Automático en VS Code

### ✅ Ya Configurado

El archivo `.vscode/settings.json` ya está configurado para:

- ✨ **Formatear al guardar** automáticamente
- 🔧 **Auto-fix de ESLint** al guardar
- 📝 **Organizar imports** automáticamente
- 🎨 **Prettier** como formateador por defecto
- 📏 **Fin de línea LF** (no CRLF) para evitar problemas

### 🎯 Qué hace automáticamente

Cada vez que guardes un archivo (Ctrl+S):

1. ESLint arregla problemas automáticamente
2. Prettier formatea el código
3. Los imports se organizan
4. Se eliminan espacios en blanco al final de líneas
5. Se asegura que haya una línea en blanco al final del archivo

### 📦 Extensiones Necesarias

Instala estas extensiones de VS Code (el proyecto ya las recomienda):

- **ESLint** (`dbaeumer.vscode-eslint`)
- **Prettier** (`esbenp.prettier-vscode`)

VS Code te sugerirá instalarlas cuando abras el proyecto.

---

## 🪝 Lint en Pre-commit (Git Hooks)

### Opción A: Husky + lint-staged (Recomendado)

**Paso 1: Instalar dependencias**

```bash
npm install --save-dev husky lint-staged
```

**Paso 2: Inicializar Husky**

```bash
npx husky init
```

**Paso 3: Configurar pre-commit hook**

Crea el archivo `.husky/pre-commit` con este contenido:

```bash
#!/usr/bin/env sh
npx lint-staged
```

**Paso 4: Dar permisos de ejecución (solo Linux/Mac)**

```bash
chmod +x .husky/pre-commit
```

### ✅ Ya Configurado

El archivo `package.json` ya tiene la configuración de `lint-staged`:

```json
{
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,yml,yaml}": ["prettier --write"]
  }
}
```

### 🎯 Qué hace

Antes de cada commit:

1. Detecta archivos modificados (staged)
2. Ejecuta ESLint con auto-fix
3. Ejecuta Prettier
4. Solo en los archivos que vas a commitear (muy rápido ⚡)

---

## 📜 Scripts de NPM

### Scripts Disponibles

```bash
# Ejecutar linter (solo verificar)
npm run lint

# Ejecutar linter y auto-fix
npm run lint:fix

# Ejecutar Prettier (formatear todo)
npm run format

# Verificar formato sin cambiar archivos
npm run format:check

# Lint solo de archivos staged (con Husky instalado)
npm run lint:staged

# Verificación completa (type-check + lint + tests)
npm run ci:check
```

### 🎯 Cuándo usar cada uno

- **`npm run lint:fix`** - Cuando tengas errores de linting
- **`npm run format`** - Cuando quieras formatear todo el proyecto
- **`npm run ci:check`** - Antes de hacer push para verificar todo

---

## ⚙️ Configuración Manual

### Archivo `.editorconfig`

Ya está creado y configurado. Define:

- Charset: UTF-8
- End of line: LF (no CRLF)
- Indentación: 2 espacios
- Trim trailing whitespace
- Insert final newline

### Compatibilidad

Funciona con:

- VS Code (con extensión EditorConfig)
- WebStorm / IntelliJ
- Sublime Text
- Vim / Neovim
- Emacs

---

## 🔍 Troubleshooting

### El formateo automático no funciona

1. **Verificar extensiones instaladas**:
   - Presiona `Ctrl+Shift+X`
   - Busca "ESLint" y "Prettier"
   - Instala si no están instaladas

2. **Recargar VS Code**:

   ```
   Ctrl+Shift+P → "Reload Window"
   ```

3. **Verificar que ESLint esté funcionando**:

   ```bash
   npm run lint
   ```

4. **Reinstalar node_modules**:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

### Problemas de CRLF vs LF

Si ves errores de `Delete ␍`:

```bash
# Auto-fix de formato
npm run lint:fix

# O configurar Git para usar LF
git config --global core.autocrlf false
```

### Husky no funciona

```bash
# Reinstalar Husky
npx husky install

# Verificar que el hook existe
ls .husky/pre-commit

# En Windows con PowerShell
dir .husky/pre-commit
```

---

## 📊 Resumen de Opciones

| Opción                       | Automático    | Velocidad          | Complejidad | Recomendado              |
| ---------------------------- | ------------- | ------------------ | ----------- | ------------------------ |
| **Format on Save (VS Code)** | ✅ Sí         | ⚡⚡⚡ Instantáneo | 🟢 Fácil    | ✅ Sí                    |
| **Husky + lint-staged**      | ✅ En commits | ⚡⚡ Rápido        | 🟡 Media    | ✅ Sí                    |
| **npm run lint:fix**         | ❌ Manual     | ⚡ Medio           | 🟢 Fácil    | ⚠️ Para casos especiales |
| **CI/CD**                    | ✅ En push    | ⚡ Lento           | 🟡 Media    | ✅ Sí                    |

---

## 🎯 Recomendación Final

**Usa las tres opciones en conjunto:**

1. **VS Code Format on Save** → Feedback inmediato mientras codeas
2. **Husky + lint-staged** → Garantiza código limpio en commits
3. **CI Check** → Última línea de defensa antes de merge

### Instalación Rápida Completa

```bash
# 1. Instalar Husky y lint-staged
npm install --save-dev husky lint-staged

# 2. Inicializar Husky
npx husky init

# 3. Configurar pre-commit
echo "npx lint-staged" > .husky/pre-commit

# 4. Verificar que funciona
git add .
git commit -m "test: verificar lint automático"
```

✅ **¡Listo!** Ahora tu código se formateará automáticamente en cada guardado y commit.

---

## 📚 Referencias

- [ESLint Documentation](https://eslint.org/)
- [Prettier Documentation](https://prettier.io/)
- [Husky Documentation](https://typicode.github.io/husky/)
- [lint-staged Documentation](https://github.com/okonet/lint-staged)
- [EditorConfig](https://editorconfig.org/)

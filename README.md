# ♿ Accessibility UI

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/React-19.1.1-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-3178c6.svg)
![Material-UI](https://img.shields.io/badge/MUI-7.3.1-007fff.svg)

Una aplicación web profesional para análisis y mejora de accesibilidad web, cumpliendo con estándares WCAG.

## 🚀 Características

- ✅ **Análisis WCAG completo** - Verificación de estándares 2.0, 2.1, 2.2
- ✅ **Interfaz responsive** - Optimizada para todos los dispositivos
- ✅ **Múltiples idiomas** - Soporte para español e inglés
- ✅ **Temas personalizables** - Modo claro y oscuro
- ✅ **Accesibilidad nativa** - Construida siguiendo mejores prácticas
- ✅ **Reportes profesionales** - Exportación en PDF, HTML, JSON, Excel

## 🛠️ Tecnologías

- **Frontend:** React 19 + TypeScript
- **UI Framework:** Material-UI v7
- **Estado:** Zustand + React Query
- **Routing:** React Router Dom v7
- **Forms:** React Hook Form + Zod
- **Testing:** Vitest + Testing Library
- **Build:** Vite
- **Linting:** ESLint + Prettier

## 📦 Instalación

```bash
# Clonar el repositorio
git clone https://github.com/magodeveloper/accessibility-ui.git
cd accessibility-ui

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.development .env.local

# Iniciar servidor de desarrollo
npm run dev
```

## 🔧 Scripts disponibles

```bash
npm run dev        # Servidor de desarrollo
npm run build      # Build para producción
npm run preview    # Preview del build
npm run test       # Ejecutar tests
npm run lint       # Verificar código
npm run format     # Formatear código
```

## 🌐 Variables de entorno

```env
VITE_API_BASE_URL=http://localhost:8100/api
VITE_GATEWAY_URL=http://localhost:8100
VITE_APP_NAME=Accessibility UI
VITE_ENABLE_DEVTOOLS=true
```

## 📁 Estructura del proyecto

```
src/
├── api/           # Servicios API
├── assets/        # Recursos estáticos
├── components/    # Componentes reutilizables
├── features/      # Funcionalidades por módulos
├── hooks/         # Hooks customizados
├── i18n/          # Internacionalización
├── routes/        # Configuración de rutas
├── store/         # Estado global
├── theme/         # Configuración de temas
├── types/         # Tipos TypeScript
└── utils/         # Utilidades
```

## 🧪 Testing

```bash
npm run test          # Tests unitarios
npm run test:ui       # Tests con interfaz
npm run test:coverage # Coverage report
```

## 🚀 Deploy

```bash
npm run build
# Los archivos se generan en dist/
```

## 🤝 Contribución

1. Fork del proyecto
2. Crear rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📄 Licencia

Este proyecto es privado y de uso interno.

## 👨‍💻 Autor

**Fredy Geovanny Camacho León**
- GitHub: [@magodeveloper](https://github.com/magodeveloper)
- LinkedIn: [Geovanny Camacho](https://www.linkedin.com/in/geovanny-camacho/)

---

⚡ Construido con amor y código accesible
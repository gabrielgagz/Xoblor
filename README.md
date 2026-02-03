# XoBlor - Explorador del Mundo Real

XoBlor es una aplicación móvil desarrollada en **React Native (Expo)** que gamifica la exploración del mundo real. Utilizando geolocalización, los usuarios pueden completar misiones dynamicas, interactuar con otros exploradores y subir de nivel su avatar de Roblox.

## 🚀 Características Principales

-   **Exploración Georreferenciada**: El mapa se adapta a tu ubicación real, permitiéndote encontrar "Studs" y puntos de interés generados dinámicamente.
-   **Misiones Dinámicas**: Un generador de misiones inteligente crea desafíos basados en tu ciudad (ej. "Héroe de Buenos Aires") y tareas generales (ej. "Caminata de 500m").
-   **Integración con Roblox**: Vincula tu cuenta de Roblox para mostrar tu avatar y items en la app. Tus logros en XoBlor pueden reflejarse en tu experiencia de usuario.
-   **Arquitectura MVC & POO**: Código robusto y escalable utilizando TypeScript, Model-View-Controller y Programación Orientada a Objetos.
-   **Perfil de Usuario**: Estadísticas globales, medallas y lista de amigos.

## 🛠 Tech Stack

-   **Frontend**: React Native, Expo, TypeScript.
-   **Arquitectura**: MVC (Model-View-Controller).
-   **Backend / Auth**: Supabase.
-   **Mapas**: `react-native-maps` con tiles de CartoDB via OpenStreetMap.
-   **Iconos**: Lucide React Native.

## 📂 Estructura del Proyecto

El proyecto sigue una arquitectura estricta para mantener la separación de responsabilidades:

```
src/
├── controllers/    # Lógica de negocio y gestión de estado (Clases)
│   ├── BaseController.ts
│   ├── MapController.ts
│   ├── MissionsController.ts
│   └── ...
├── models/         # Definiciones de datos e interfaces
│   └── User.ts
├── views/          # Componentes de UI (Functional Components "tontos")
│   ├── MapView.tsx
│   ├── MissionsView.tsx
│   └── ...
├── services/       # Singletons para APIs externas y Auth
│   ├── AuthService.ts
│   └── RobloxService.ts
└── theme/          # Constantes de diseño y estilos globales
```

## ⚡ Instalación y Ejecución

1.  **Instalar dependencias**:
    ```bash
    npm install
    ```

2.  **Configurar Variables de Entorno**:
    Asegúrate de tener un archivo `.env` o las constantes configuradas para Supabase.

3.  **Ejecutar en Desarrollo**:
    ```bash
    npx expo start
    ```
    -   Escanea el código QR con Expo Go en tu celular.
    -   Presiona `w` para versión web (con limitaciones en el mapa) o `a`/`i` para emuladores.

## 🛡 Verificación de Tipos

El proyecto utiliza TypeScript estricto. Para verificar errores:
```bash
npx tsc --noEmit
```

---
*Desarrollado por el equipo de XoBlor.*

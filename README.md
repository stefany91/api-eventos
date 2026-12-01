# API de Eventos — Demo: "Del código a la confianza"

API REST construida con **NestJS** para demostrar cómo las validaciones estrictas y las pruebas automatizadas (`E2E`) transforman código funcional en software confiable.

> **Nota:** El proyecto almacena los datos en memoria (sin base de datos). Cada vez que se reinicia el servidor, el estado vuelve a sus valores iniciales.

---

## 🛠️ Requisitos e Instalación

* **Node.js** 20 o superior

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar en modo desarrollo
npm run start:dev
```

El servidor estará disponible en `http://localhost:3000`.

---

## 🏗️ Arquitectura del Proyecto

El código sigue la arquitectura modular estándar de NestJS, separando responsabilidades claras:

```text
src/
├── main.ts                 # Punto de entrada (puerto 3000)
├── app.module.ts           # Módulo raíz y configuración de ValidationPipe global
├── auth/                   # Autenticación y emisión/validación de tokens
├── eventos/                # Gestión de eventos y lógica de inscripciones
└── usuarios/               # CRUD de usuarios y DTOs de validación
test/
├── eventos.e2e-spec.ts     # Pruebas de integración para login e inscripciones
└── usuarios.e2e-spec.ts    # Pruebas de integración para reglas del CRUD
```

### Pilares de diseño aplicados
1. **Validación en la frontera (DTOs + Pipes):** `ValidationPipe` global intercepta cada petición antes de llegar al controlador, rechazando datos mal formados o propiedades no permitidas (`400 Bad Request`).
2. **Separación de capas:** Los *Controllers* gestionan únicamente el protocolo HTTP; toda la lógica de negocio y reglas de integridad viven en los *Services*.
3. **Pruebas End-to-End (E2E):** Suite automatizada con Vitest que verifica tanto los flujos exitosos como los casos borde y errores esperados.

---

## 📡 Endpoints de la API

### Autenticación y Eventos

| Método | Ruta | Descripción | Auth |
| :--- | :--- | :--- | :---: |
| `POST` | `/auth/login` | Valida credenciales y devuelve un token de sesión | No |
| `GET` | `/eventos` | Lista los eventos disponibles y su cupo actual | No |
| `POST` | `/eventos/:id/inscripciones` | Inscribe al usuario autenticado en el evento | **Bearer Token** |

### Usuarios (`/usuarios`)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/usuarios` | Registra un nuevo usuario |
| `GET` | `/usuarios` | Lista los usuarios (omite contraseñas) |
| `GET` | `/usuarios/:id` | Obtiene el detalle de un usuario |
| `PATCH` | `/usuarios/:id` | Actualiza nombre, correo o contraseña |
| `DELETE` | `/usuarios/:id` | Elimina un usuario |

---

## 📋 Contratos y Respuestas HTTP (Usuarios)

La API garantiza respuestas predecibles ante cualquier escenario:

| Escenario | Código | Detalle |
| :--- | :---: | :--- |
| Creación exitosa | `201` | Devuelve `{ id, nombre, email }` (sin contraseña) |
| Consulta o actualización exitosa | `200` | Devuelve el objeto o lista solicitada |
| Eliminación exitosa | `204` | Respuesta sin contenido |
| Error de validación (formato, longitud, campos extra o ID no numérico) | `400` | Devuelve lista de errores en `message` |
| Recurso inexistente | `404` | `"Usuario con id {id} no encontrado"` |
| Conflicto de unicidad | `409` | `"El correo ya está registrado"` |

### Ejemplo de respuesta ante error de validación (`400`)

```json
{
  "message": ["El correo no es válido"],
  "error": "Bad Request",
  "statusCode": 400
}
```

---

## 🧪 Datos de Prueba y Testing

### Datos precargados en memoria
* **Usuarios** (contraseña para todos: `123456`): `ana@test.com`, `juan@test.com`, `maria@test.com`
* **Eventos:**
  * `ID 1`: *"Del código a la confianza"* (Cupo máximo: **2**)
  * `ID 2`: *"Taller de NestJS"* (Cupo máximo: **30**)

### Ejecutar pruebas automatizadas
Para verificar el comportamiento completo de la API y validar las reglas de negocio:

```bash
npm run test:e2e
```
# api-eventos

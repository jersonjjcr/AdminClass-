# CONTEXTO - AdminClass

## 📋 Descripción General

AdminClass es un sistema de gestión escolar diseñado para que colegios administren calificaciones, profesores, materias y generen informes académicos. El sistema utiliza un modelo de **códigos de acceso** donde cada colegio recibe un código único para que sus profesores se registren.

**Importante**: Los estudiantes **NO** tienen acceso al sistema. Son únicamente registros de datos que los profesores gestionan.

---

## 🏗️ Arquitectura del Proyecto

### Stack Tecnológico

**Backend:**
- Node.js + Express (Puerto 5000)
- MySQL + Sequelize ORM v6.37.7
- JWT para autenticación
- ExcelJS v4.4.0 (generación de plantillas y reportes Excel)
- PDFKit (generación de informes PDF)
- ES Modules (import/export)

**Frontend:**
- React 18.2.0 + Vite 5.0.8 (Puerto 3000)
- React Router DOM para navegación
- Lucide React para iconos
- Axios para peticiones HTTP
- CSS puro (App.css consolidado)

**Base de Datos:**
- MySQL via XAMPP
- Base de datos: `adminclass`
- Sequelize con `sync: false` (migraciones manuales para evitar problemas de índices)

---

## 📁 Estructura de Carpetas

```
AdminClass/
│
├── backend/
│   ├── config/
│   │   └── db.config.js           # Configuración de MySQL
│   ├── middleware/
│   │   └── auth.middleware.js     # Middleware JWT y autorización
│   ├── models/
│   │   ├── index.js               # Definición de modelos y relaciones
│   │   ├── User.js                # Usuarios del sistema (admin, school_admin, teacher)
│   │   ├── School.js              # Colegios registrados
│   │   ├── Subject.js             # Materias por colegio
│   │   ├── Period.js              # Períodos académicos
│   │   ├── GradeReport.js         # Calificaciones de estudiantes
│   │   ├── Certificate.js         # Certificados generados
│   │   └── Student.js             # Estudiantes (solo datos, NO usuarios del sistema)
│   ├── routes/
│   │   ├── auth.routes.js         # Login, registro, verificación de códigos
│   │   ├── school.routes.js       # Gestión de colegios
│   │   ├── subjects.routes.js     # CRUD de materias
│   │   ├── grades.routes.js       # Calificaciones, plantillas Excel, informes PDF/Excel
│   │   └── students.routes.js     # CRUD de estudiantes (datos)
│   ├── scripts/
│   │   ├── createStudentsTable.js # Migración para crear tabla students
│   │   └── cleanDuplicateIndexes.js # Limpieza de índices duplicados
│   ├── utils/
│   │   └── pdfGenerator.js        # Generador de informes PDF individuales
│   ├── server.js                  # Punto de entrada del servidor
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── api/
    │   │   └── axios.js           # Configuración de Axios + interceptores JWT
    │   ├── components/
    │   │   ├── Navbar.jsx         # Barra de navegación
    │   │   └── ProtectedRoute.jsx # Rutas protegidas por autenticación
    │   ├── context/
    │   │   └── AuthContext.jsx    # Context API para autenticación
    │   ├── pages/
    │   │   ├── Login.jsx          # Página de inicio de sesión
    │   │   ├── Register.jsx       # Registro con código de acceso (solo profesores)
    │   │   ├── Dashboard.jsx      # Panel principal
    │   │   ├── Schools.jsx        # Gestión de colegios (solo admin)
    │   │   ├── Subjects.jsx       # Gestión de materias
    │   │   ├── Grades.jsx         # Carga de calificaciones (plantilla Excel)
    │   │   └── Reports.jsx        # Generación de informes (Excel/PDF)
    │   ├── App.jsx                # Rutas principales
    │   ├── App.css                # Estilos globales consolidados
    │   └── main.jsx               # Punto de entrada
    └── package.json
```

---

## 🔐 Sistema de Roles y Acceso

### Roles del Sistema

1. **admin** - Superadministrador
   - Acceso total al sistema
   - Gestiona colegios y genera códigos de acceso
   - No está asociado a un colegio específico

2. **school_admin** - Administrador de Colegio
   - Gestiona su colegio
   - Administra profesores y materias de su institución
   - Genera informes

3. **teacher** - Profesor
   - Gestiona sus materias asignadas
   - Carga calificaciones vía Excel
   - Genera informes de sus estudiantes

**IMPORTANTE:** El rol `student` fue **eliminado** del sistema. Los estudiantes son solo registros de datos en la tabla `students`, NO usuarios del sistema.

### Sistema de Códigos de Acceso

Cada colegio tiene códigos únicos:

- **Formato:** `PROF-XXXX` (solo profesores)
- **Generación:** El administrador del sistema genera códigos al crear un colegio
- **Uso:** Los profesores usan el código durante el registro para asociarse al colegio
- **Validación:** El código se verifica antes de permitir el registro

---

## 🗃️ Modelos de Base de Datos

### User (Usuarios del Sistema)
```javascript
{
  id: INTEGER (PK),
  name: STRING,
  email: STRING (único),
  password: STRING (hasheado con bcrypt),
  role: ENUM('admin', 'school_admin', 'teacher'),
  schoolId: INTEGER (FK a School),
  status: ENUM('active', 'inactive')
}
```

### School (Colegios)
```javascript
{
  id: INTEGER (PK),
  name: STRING,
  code: STRING (único, ej: "PROF-1234"),
  address: STRING,
  phone: STRING,
  email: STRING,
  status: ENUM('active', 'inactive')
}
```

### Student (Estudiantes - Solo Datos)
```javascript
{
  id: INTEGER (PK),
  studentCode: STRING (ej: "EST-001"),
  name: STRING,
  email: STRING,
  grade: STRING (ej: "10", "11"),
  section: STRING (ej: "A", "B"),
  schoolId: INTEGER (FK a School),
  phone: STRING,
  address: STRING,
  birthDate: DATE,
  parentName: STRING,
  parentPhone: STRING,
  parentEmail: STRING,
  status: ENUM('active', 'inactive', 'graduated')
}
// Índice único: (studentCode + schoolId)
```

### Subject (Materias)
```javascript
{
  id: INTEGER (PK),
  name: STRING,
  code: STRING,
  grade: STRING,
  section: STRING,
  teacherId: INTEGER (FK a User),
  schoolId: INTEGER (FK a School)
}
```

### GradeReport (Calificaciones)
```javascript
{
  id: INTEGER (PK),
  studentId: INTEGER (FK a Student),
  subjectId: INTEGER (FK a Subject),
  period: INTEGER (1-4),
  year: INTEGER,
  grade: DECIMAL(5,2),
  attendance: INTEGER (porcentaje 0-100),
  observations: TEXT,
  schoolId: INTEGER (FK a School)
}
// Índice único: (studentId + subjectId + period + year)
```

### Period (Períodos Académicos)
```javascript
{
  id: INTEGER (PK),
  name: STRING,
  startDate: DATE,
  endDate: DATE,
  year: INTEGER,
  schoolId: INTEGER (FK a School)
}
```

### Certificate (Certificados)
```javascript
{
  id: INTEGER (PK),
  studentId: INTEGER (FK a Student),
  type: STRING,
  issueDate: DATE,
  schoolId: INTEGER (FK a School)
}
```

---

## 🔄 Flujo de Trabajo Principal

### 1. Configuración Inicial (Admin)

1. Admin crea un colegio en `/schools`
2. Sistema genera código de acceso único (ej: `PROF-5678`)
3. Colegio recibe el código y lo comparte con sus profesores

### 2. Registro de Profesores

1. Profesor va a `/register`
2. Ingresa sus datos y el código del colegio
3. Sistema valida el código y crea la cuenta
4. Profesor queda asociado al colegio

### 3. Gestión de Materias

1. School admin o profesor crea materias en `/subjects`
2. Define: nombre, código, grado, sección, profesor asignado

### 4. Carga de Calificaciones (Flujo Excel)

**Paso 1: Generar Plantilla**
```
Profesor → /grades → Selecciona materia/período/año → "Generar Plantilla Excel"
```

La plantilla contiene:
- **30 filas vacías** para agregar estudiantes manualmente
- Columnas: Código Estudiante, Nombre, Grado, Sección, Email, Nota, Asistencia (%), Observaciones

**Paso 2: Llenar Plantilla**
- Profesor descarga el Excel
- Agrega estudiantes y calificaciones
- Guarda el archivo

**Paso 3: Subir Calificaciones**
```
Profesor → /grades → "Cargar Calificaciones" → Selecciona archivo Excel
```

El sistema automáticamente:
- Crea estudiantes nuevos si no existen (basado en código de estudiante)
- Actualiza estudiantes existentes
- Registra todas las calificaciones en `GradeReport`

### 5. Generación de Informes

**Informe Consolidado (Excel) - Todos los estudiantes de un grado:**
```
Profesor → /reports → Selecciona grado/sección/período/año → "Generar Informe Consolidado"
```

Genera Excel con:
- Lista de todos los estudiantes del grado
- Todas las materias
- Calificaciones por período
- Promedios

**Informe Individual (PDF) - Un estudiante:**
```
Profesor → /reports → Selecciona grado/sección/período/año → Selecciona estudiante → "Generar Informe Individual"
```

Genera PDF profesional con:
- Encabezado del colegio (nombre, dirección, teléfono)
- Información del estudiante
- Tabla de materias con:
  * Nombre de la materia
  * Nota
  * Asistencia
  * Observaciones
- Promedio general
- Líneas para firmas (Director y Profesor)
- Fecha de emisión

---

## 🚀 Instalación y Configuración

### Requisitos Previos

- Node.js (v16 o superior)
- MySQL (XAMPP recomendado)
- npm o yarn

### Configuración del Backend

1. **Instalar dependencias:**
```bash
cd backend
npm install
```

2. **Configurar base de datos:**

Editar `backend/config/db.config.js`:
```javascript
export const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'adminclass',
  port: 3306
};
```

3. **Crear base de datos:**

El sistema crea automáticamente la BD si no existe. Si necesitas crearla manualmente:
```sql
CREATE DATABASE adminclass CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

4. **Ejecutar migraciones (si es necesario):**
```bash
node scripts/createStudentsTable.js
```

5. **Iniciar servidor:**
```bash
npm run dev
```

El servidor estará en: `http://localhost:5000`

### Configuración del Frontend

1. **Instalar dependencias:**
```bash
cd frontend
npm install
```

2. **Configurar API:**

El archivo `frontend/src/api/axios.js` ya está configurado para `http://localhost:5000/api`

3. **Iniciar aplicación:**
```bash
npm run dev
```

La aplicación estará en: `http://localhost:3000`

---

## 🔧 Problemas Conocidos y Soluciones

### Problema 1: Error de Índices Duplicados

**Síntoma:**
```
Error: Too many keys specified; max 64 keys allowed
```

**Causa:** Sequelize sync automático creaba índices duplicados.

**Solución:**
1. Ejecutar script de limpieza:
```bash
node scripts/cleanDuplicateIndexes.js
```

2. `sync` está deshabilitado en `server.js`:
```javascript
// await sequelize.sync({ alter: true }); // ❌ DESHABILITADO
```

3. Para cambios en la BD, usar migraciones manuales en `/scripts`

### Problema 2: Estudiantes vs Usuarios

**Importante:** Los estudiantes NO son usuarios del sistema.

- Tabla `users`: Solo admin, school_admin, teacher
- Tabla `students`: Registros de datos de estudiantes
- Los estudiantes se crean automáticamente al subir Excel de calificaciones

### Problema 3: CORS en Desarrollo

Si hay errores CORS, verificar `backend/server.js`:
```javascript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

---

## 📝 Endpoints Principales de la API

### Autenticación
```
POST /api/auth/register      - Registro con código de acceso
POST /api/auth/login         - Inicio de sesión
GET  /api/auth/verify-code   - Verificar código de acceso
```

### Colegios (Solo Admin)
```
GET    /api/schools          - Listar colegios
POST   /api/schools          - Crear colegio (genera código)
PUT    /api/schools/:id      - Actualizar colegio
DELETE /api/schools/:id      - Eliminar colegio
```

### Materias
```
GET    /api/subjects         - Listar materias del colegio
POST   /api/subjects         - Crear materia
PUT    /api/subjects/:id     - Actualizar materia
DELETE /api/subjects/:id     - Eliminar materia
```

### Calificaciones
```
POST /api/grades/generate-template  - Generar plantilla Excel vacía
POST /api/grades/bulk-upload        - Subir Excel con calificaciones
GET  /api/grades/period-report/:subjectId/:period/:year
GET  /api/grades/annual-report/:studentId/:year
```

### Informes
```
GET  /api/grades/students           - Obtener estudiantes por grado/sección
POST /api/grades/generate-report    - Generar informe consolidado (Excel)
POST /api/grades/generate-student-report - Generar informe individual (PDF)
```

---

## 🎨 Notas de Desarrollo

### Estilos CSS

Todos los estilos están consolidados en `frontend/src/App.css`. Incluye:
- Variables CSS para colores y espaciado
- Clases reutilizables para cards, botones, formularios
- Estilos responsivos
- Modo claro (sin modo oscuro por ahora)

### Autenticación

- JWT almacenado en `localStorage` como `token`
- Datos de usuario en `localStorage` como `user`
- Interceptor de Axios añade token automáticamente a todas las peticiones
- Middleware `protect` valida token en backend
- Middleware `authorize('roles...')` valida roles específicos

### Relaciones entre Modelos

```
School (1) ----< (N) User [profesores]
School (1) ----< (N) Student
School (1) ----< (N) Subject
School (1) ----< (N) GradeReport

User (1) ----< (N) Subject [profesor asignado]

Student (1) ----< (N) GradeReport
Subject (1) ----< (N) GradeReport
```

### Manejo de Archivos Excel

- **Generación:** ExcelJS crea workbooks con estilos
- **Lectura:** ExcelJS parsea archivos subidos
- **Validación:** Se valida estructura de columnas antes de procesar
- **Descarga:** Blob + URL.createObjectURL para descargar en navegador

### Generación de PDF

- **Librería:** PDFKit
- **Tamaño:** LETTER (8.5" x 11")
- **Fuente:** Helvetica (incluida en PDFKit)
- **Estructura:**
  1. Encabezado del colegio (centrado)
  2. Tabla de información del estudiante
  3. Tabla de calificaciones (4 columnas)
  4. Promedio general
  5. Sección de firmas
  6. Fecha de emisión

---

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt (10 rounds)
- JWT con expiración de 30 días
- Validación de roles en cada endpoint protegido
- Sanitización de inputs en backend
- CORS configurado para desarrollo
- Códigos de acceso únicos por colegio

---

## 📦 Dependencias Principales

### Backend
```json
{
  "express": "^4.18.2",
  "sequelize": "^6.37.7",
  "mysql2": "^3.6.5",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.2",
  "exceljs": "^4.4.0",
  "pdfkit": "^0.15.0",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1"
}
```

### Frontend
```json
{
  "react": "^18.2.0",
  "react-router-dom": "^6.20.1",
  "axios": "^1.6.2",
  "lucide-react": "^0.294.0"
}
```

---

## 🚦 Próximos Pasos / Mejoras Futuras

- [ ] Modo oscuro en frontend
- [ ] Exportar informes a PDF consolidados (no solo individuales)
- [ ] Sistema de notificaciones
- [ ] Dashboard con gráficos estadísticos
- [ ] Recuperación de contraseña vía email
- [ ] Logs de auditoría
- [ ] Paginación en listados grandes
- [ ] Búsqueda avanzada de estudiantes
- [ ] Carga de imágenes (logos de colegios)
- [ ] Firma digital en informes PDF

---

## 👥 Información de Contacto

Para dudas sobre el proyecto, contactar al equipo de desarrollo.

**Última actualización:** Noviembre 2025

---

## ⚠️ Advertencias Importantes

1. **NO ejecutar `sequelize.sync()` en producción** - Puede duplicar índices
2. **Los estudiantes NO son usuarios** - No tienen login
3. **Códigos de acceso son únicos** - Un código por colegio
4. **Backup de BD regularmente** - Antes de migraciones
5. **Verificar XAMPP activo** - MySQL debe estar corriendo

---

**¡El sistema está listo para usar!** 🎉

Los profesores pueden:
- ✅ Registrarse con código de acceso
- ✅ Crear materias
- ✅ Descargar plantillas Excel
- ✅ Cargar calificaciones masivamente
- ✅ Generar informes consolidados (Excel)
- ✅ Generar informes individuales (PDF)

# AdminClass - Plataforma de Gestión Académica con Suscripción

Sistema completo de gestión académica para colegios con **sistema de suscripción anual**, gestión de notas por periodos, generación de certificados y reportes académicos.

## 🚀 Características Principales

### 📊 Gestión de Notas por Periodos
- **4 Periodos Académicos** con acumulación de información
- **Plantillas Excel/CSV** para carga masiva de notas
- **Generación automática de plantillas** por materia y grado
- **Cálculo automático de nota definitiva** (promedio de 4 periodos)
- **Reportes por periodo** individuales y consolidados
- **Historial académico completo** por estudiante

### 📄 Generación de Documentos
- **Certificados de Estudio** con plantillas personalizables
- **Excusas Estudiantiles** con fechas y motivos
- **Numeración automática** de certificados
- **Descarga e impresión** de documentos
- **Validación y control** de certificados emitidos

### 💳 Sistema de Suscripciones
- **Suscripción Anual** para colegios: **$10 USD/año**
- **Suscripción Anual** para profesores: **$10 USD/año**
- **Control automático** de renovaciones y vencimientos
- **Gestión por colegio** con múltiples profesores
- **Acceso completo** a todas las funcionalidades

### 👥 Gestión de Usuarios
- **Roles**: Admin, School Admin, Teacher, Student
- **Multi-colegio**: Cada colegio tiene su propio espacio
- **Gestión de estudiantes** por grado y materia
- **Asignación de materias** a profesores

## 📋 Requisitos Previos

- Node.js 18+ 
- MongoDB 6+
- npm o yarn

## 🛠️ Instalación

### Backend

```bash
cd backend
npm install
```

Configura las variables de entorno en `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/adminclass
JWT_SECRET=tu_clave_secreta_super_segura_aqui_cambiar_en_produccion
NODE_ENV=development
```

Inicia el servidor:

```bash
npm run dev
```

El backend estará disponible en `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install
```

Inicia el desarrollo:

```bash
npm run dev
```

El frontend estará disponible en `http://localhost:3000`

## 📁 Estructura del Proyecto

```
AdminClass/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Class.js
│   │   ├── Attendance.js
│   │   └── Grade.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── class.routes.js
│   │   ├── student.routes.js
│   │   └── teacher.routes.js
│   ├── middleware/
│   │   └── auth.js
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── PrivateRoute.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Classes.jsx
    │   │   ├── ClassDetail.jsx
    │   │   ├── Students.jsx
    │   │   └── Teachers.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 🔑 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión

### Colegios (Suscripciones)
- `POST /api/schools` - Registrar colegio con suscripción
- `GET /api/schools` - Obtener todos los colegios
- `GET /api/schools/:id` - Obtener un colegio
- `PUT /api/schools/:id` - Actualizar colegio
- `POST /api/schools/:id/renew-subscription` - Renovar suscripción
- `GET /api/schools/:id/stats` - Estadísticas del colegio

### Gestión de Notas
- `POST /api/grades/generate-template` - Generar plantilla Excel
- `POST /api/grades/bulk-upload` - Carga masiva de notas
- `GET /api/grades/student/:studentId` - Notas de un estudiante
- `GET /api/grades/subject/:subjectId` - Notas de una materia
- `PUT /api/grades/:id/period/:periodNumber` - Actualizar nota específica
- `GET /api/grades/report/period/:periodNumber` - Informe por periodo
- `GET /api/grades/annual-report/:studentId` - Consolidado anual

### Certificados y Excusas
- `POST /api/certificates` - Crear certificado
- `POST /api/certificates/generate/estudio` - Generar certificado de estudio
- `POST /api/certificates/generate/excusa` - Generar excusa
- `GET /api/certificates` - Obtener todos los certificados
- `GET /api/certificates/number/:certificateNumber` - Buscar por número
- `PUT /api/certificates/:id/invalidate` - Invalidar certificado

### Clases
- `GET /api/classes` - Obtener todas las clases
- `GET /api/classes/:id` - Obtener una clase
- `POST /api/classes` - Crear clase (admin/teacher)
- `PUT /api/classes/:id` - Actualizar clase (admin/teacher)
- `DELETE /api/classes/:id` - Eliminar clase (admin)

### Estudiantes y Profesores
- `GET /api/students` - Obtener estudiantes
- `GET /api/teachers` - Obtener profesores

## 👥 Roles y Permisos

### Admin Global
- Acceso completo a todos los colegios
- Gestión de suscripciones
- Supervisión general del sistema

### School Admin (Administrador de Colegio)
- Gestión completa de su colegio
- Control de suscripción ($10/año)
- Gestión de profesores y estudiantes
- Generación de certificados y excusas
- Acceso a todos los reportes de notas
- Configuración del colegio

### Teacher (Profesor)
- Suscripción individual ($10/año) o incluido en plan del colegio
- Gestión de notas de sus materias
- Carga masiva de notas por periodo
- Generación de certificados para sus estudiantes
- Reportes de sus clases
- Vista de estudiantes asignados

### Student (Estudiante)
- Ver sus propias notas por periodo
- Consultar definitiva acumulada
- Ver certificados emitidos a su nombre
- Acceso a historial académico

## 🎨 Tecnologías Utilizadas

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT (jsonwebtoken)
- bcryptjs
- express-validator

### Frontend
- React 18
- Vite
- React Router DOM
- Axios
- Lucide React (iconos)

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt
- Autenticación JWT
- Protección de rutas según roles
- Validación de datos con express-validator
- Variables de entorno para datos sensibles

## 📝 Flujo de Uso

### 1. Registro de Colegio
1. Acceder a `/school-registration`
2. Completar información del colegio (nombre, código DANE, ciudad, etc.)
3. Crear cuenta de administrador del colegio
4. **Pago de suscripción anual: $10 USD**
5. Activación inmediata del sistema

### 2. Gestión de Notas por Periodos
1. **Configurar periodos académicos** (4 por año)
2. **Descargar plantilla Excel** con listado de estudiantes
3. **Completar notas** en Excel (Periodo 1, 2, 3, 4)
4. **Cargar archivo** con notas completadas
5. **Sistema calcula automáticamente** la definitiva
6. **Generar reportes** por periodo o consolidado anual

### 3. Generación de Certificados
1. Ir a sección **Certificados**
2. Seleccionar tipo: **Certificado de Estudio** o **Excusa**
3. Elegir estudiante y completar datos
4. Sistema genera certificado con **numeración automática**
5. **Descargar PDF** o imprimir directamente

### 4. Gestión de Profesores
- School Admin puede agregar profesores
- Cada profesor puede tener suscripción ($10/año)
- O estar incluido en plan del colegio
- Asignar materias y grados a cada profesor

### 5. Reportes Académicos
- **Por Estudiante**: Ver todas las materias y notas de 4 periodos
- **Por Materia**: Ver todos los estudiantes y su progreso
- **Por Periodo**: Generar boletines de periodo
- **Consolidado Anual**: Definitivas y estado final

## 🚧 Desarrollo

Para contribuir al proyecto:

1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

ISC

## 👨‍💻 Autor

Proyecto creado para administración de clases académicas

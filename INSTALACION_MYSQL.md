# 🚀 Guía de Instalación Rápida - AdminClass con MySQL

## ✅ Paso 1: Instalar XAMPP

1. **Descargar XAMPP**
   - Ve a https://www.apachefriends.org/
   - Descarga la versión para Windows
   - Ejecuta el instalador

2. **Iniciar MySQL**
   - Abre el Panel de Control de XAMPP
   - Click en el botón **"Start"** junto a **MySQL**
   - Verifica que el puerto sea **3306**

3. **(Opcional) Crear la base de datos**
   - Click en **"Admin"** junto a MySQL (abre phpMyAdmin)
   - Click en **"Nueva"** base de datos
   - Nombre: `adminclass`
   - Collation: `utf8mb4_general_ci`
   - Click en **"Crear"**
   
   **Nota**: Si no creas la base de datos manualmente, Sequelize intentará crearla automáticamente.

## ✅ Paso 2: Configurar el Backend

1. **Instalar dependencias**
   ```powershell
   cd C:\Users\jerso\Desktop\AdminClass\backend
   npm install
   ```

2. **Verificar archivo .env**
   El archivo ya está configurado con:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=adminclass
   DB_PORT=3306
   ```

   **Si tu MySQL tiene contraseña**, edita `DB_PASSWORD=tu_contraseña`

3. **Iniciar el servidor**
   ```powershell
   npm run dev
   ```

   Deberías ver:
   ```
   ✅ MySQL conectado correctamente
   ✅ Modelos sincronizados con la base de datos
   🚀 Servidor corriendo en puerto 5000
   ```

## ✅ Paso 3: Configurar el Frontend

1. **Instalar dependencias**
   ```powershell
   cd C:\Users\jerso\Desktop\AdminClass\frontend
   npm install
   ```

2. **Iniciar la aplicación**
   ```powershell
   npm run dev
   ```

   Se abrirá en: http://localhost:3001

## 🎯 ¡Listo para usar!

El sistema creará automáticamente todas las tablas necesarias en MySQL:
- ✅ users (usuarios y estudiantes)
- ✅ schools (colegios)
- ✅ subjects (materias)
- ✅ periods (periodos académicos)
- ✅ grade_reports (informes de notas)
- ✅ certificates (certificados)

## 📝 Primer Uso

1. **Registrar un Colegio**
   - Ve a http://localhost:3001/school-registration
   - Completa el formulario con datos del colegio
   - Crea el usuario administrador
   - Plan: $10 USD/año

2. **Iniciar Sesión**
   - Email y contraseña del admin que creaste
   - Accede al dashboard

3. **Empezar a trabajar**
   - Crear materias
   - Registrar estudiantes
   - Generar plantillas de notas
   - Subir calificaciones
   - Emitir certificados

## 🔧 Solución de Problemas

### Error: "Cannot connect to MySQL"
- Verifica que MySQL esté corriendo en XAMPP
- Revisa que el puerto sea 3306
- Verifica usuario y contraseña en `.env`

### Error: "Database does not exist"
- Crea la base de datos `adminclass` en phpMyAdmin
- O espera a que Sequelize la cree automáticamente

### Puerto 3001 ocupado
- Cierra otros servidores de desarrollo
- O cambia el puerto en `frontend/vite.config.js`

## 📚 Diferencias con MongoDB

Este proyecto ahora usa **MySQL** en lugar de MongoDB:

| Antes (MongoDB) | Ahora (MySQL) |
|----------------|---------------|
| mongoose | sequelize |
| NoSQL | SQL Relacional |
| Documentos | Tablas |
| `findOne()` | `findOne({ where: {} })` |
| `_id` | `id` (autoincremental) |
| JSON flexible | Esquema estricto |

## 💡 Ventajas de MySQL

- ✅ Relaciones más claras entre tablas
- ✅ Integridad referencial automática
- ✅ Consultas SQL estándar
- ✅ phpMyAdmin para administración visual
- ✅ Mejor para reportes complejos
- ✅ Backup más sencillo

## 🎓 Uso del Sistema

### Gestión de Notas
1. Ir a "Gestión de Notas"
2. Seleccionar materia y periodo
3. Descargar plantilla CSV
4. Llenar notas en Excel
5. Subir archivo CSV
6. Las notas se registran automáticamente

### Generación de Certificados
1. Ir a "Certificados"
2. Seleccionar estudiante
3. Elegir tipo (estudio/excusa)
4. Completar información
5. Generar e imprimir

## 📞 Soporte

Si tienes problemas con:
- **MySQL**: Consulta la documentación de XAMPP
- **Backend**: Revisa logs en la terminal del backend
- **Frontend**: Abre la consola del navegador (F12)

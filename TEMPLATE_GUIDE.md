# 📋 Guía de Uso - Plantillas de Notas

## 🎯 Cómo Usar las Plantillas de Carga de Notas

### Paso 1: Generar la Plantilla

1. Accede a **"Gestión de Notas"** en el menú
2. Selecciona la **materia** que deseas calificar
3. Selecciona el **periodo** (1, 2, 3 o 4)
4. Haz clic en **"Descargar Plantilla"**
5. Se descargará un archivo CSV con el listado de estudiantes

### Paso 2: Completar la Plantilla

La plantilla descargada tendrá la siguiente estructura:

```csv
Nombre del Estudiante,Email,Primer Periodo,Segundo Periodo,Tercer Periodo,Cuarto Periodo,Definitiva
Juan Pérez,juan@email.com,,,,,
María García,maria@email.com,,,,,
Carlos López,carlos@email.com,,,,,
Ana Martínez,ana@email.com,,,,,
```

**Instrucciones para completar:**

1. **NO modifiques** las columnas "Nombre del Estudiante" y "Email"
2. **NO elimines** filas de estudiantes
3. **Ingresa las notas** en la columna del periodo correspondiente
4. Las notas deben estar entre **0.0 y 5.0**
5. Usa **punto (.)** como separador decimal, NO coma (,)
6. Ejemplo de nota correcta: `4.5` o `3.8`
7. Si un estudiante no tiene nota, deja la celda **vacía**

**Ejemplo de plantilla completada:**

```csv
Nombre del Estudiante,Email,Primer Periodo,Segundo Periodo,Tercer Periodo,Cuarto Periodo,Definitiva
Juan Pérez,juan@email.com,4.5,4.2,4.8,4.6,
María García,maria@email.com,3.8,4.0,4.1,4.3,
Carlos López,carlos@email.com,5.0,4.9,4.8,5.0,
Ana Martínez,ana@email.com,3.5,3.8,4.0,4.2,
```

### Paso 3: Cargar las Notas

1. Guarda el archivo CSV completado
2. En la plataforma, haz clic en **"Cargar Notas"**
3. Selecciona el archivo CSV guardado
4. Revisa la **vista previa** de las notas a cargar
5. Haz clic en **"Confirmar Carga Masiva"**
6. ¡Listo! Las notas se cargarán automáticamente

---

## 📊 Ejemplo Completo: Matemáticas 9°

### Plantilla Original (Descargada)

| Nombre del Estudiante | Email | Primer Periodo | Segundo Periodo | Tercer Periodo | Cuarto Periodo | Definitiva |
|----------------------|-------|----------------|-----------------|----------------|----------------|-----------|
| Andrés Gómez | andres@colegio.edu | | | | | |
| Beatriz Silva | beatriz@colegio.edu | | | | | |
| Camilo Rojas | camilo@colegio.edu | | | | | |
| Diana Torres | diana@colegio.edu | | | | | |

### Plantilla Completada (Periodo 1)

| Nombre del Estudiante | Email | Primer Periodo | Segundo Periodo | Tercer Periodo | Cuarto Periodo | Definitiva |
|----------------------|-------|----------------|-----------------|----------------|----------------|-----------|
| Andrés Gómez | andres@colegio.edu | 4.2 | | | | |
| Beatriz Silva | beatriz@colegio.edu | 4.8 | | | | |
| Camilo Rojas | camilo@colegio.edu | 3.5 | | | | |
| Diana Torres | diana@colegio.edu | 4.9 | | | | |

### Después del Periodo 2

| Nombre del Estudiante | Email | Primer Periodo | Segundo Periodo | Tercer Periodo | Cuarto Periodo | Definitiva |
|----------------------|-------|----------------|-----------------|----------------|----------------|-----------|
| Andrés Gómez | andres@colegio.edu | 4.2 | 4.5 | | | |
| Beatriz Silva | beatriz@colegio.edu | 4.8 | 4.6 | | | |
| Camilo Rojas | camilo@colegio.edu | 3.5 | 3.8 | | | |
| Diana Torres | diana@colegio.edu | 4.9 | 5.0 | | | |

### Al Final del Año (Todos los Periodos)

| Nombre del Estudiante | Email | Primer Periodo | Segundo Periodo | Tercer Periodo | Cuarto Periodo | Definitiva |
|----------------------|-------|----------------|-----------------|----------------|----------------|-----------|
| Andrés Gómez | andres@colegio.edu | 4.2 | 4.5 | 4.3 | 4.6 | **4.4** |
| Beatriz Silva | beatriz@colegio.edu | 4.8 | 4.6 | 4.7 | 4.9 | **4.75** |
| Camilo Rojas | camilo@colegio.edu | 3.5 | 3.8 | 4.0 | 4.1 | **3.85** |
| Diana Torres | diana@colegio.edu | 4.9 | 5.0 | 4.8 | 5.0 | **4.93** |

> **Nota**: La columna "Definitiva" se calcula automáticamente como el promedio de los 4 periodos.

---

## 🔧 Solución de Problemas Comunes

### Error: "Formato de archivo inválido"
- **Causa**: El archivo no es CSV o está corrupto
- **Solución**: Asegúrate de guardar como CSV (separado por comas)

### Error: "Email no encontrado"
- **Causa**: El email del estudiante no coincide con la base de datos
- **Solución**: Verifica que los emails sean exactamente iguales

### Error: "Nota fuera de rango"
- **Causa**: Una nota es menor a 0 o mayor a 5
- **Solución**: Revisa que todas las notas estén entre 0.0 y 5.0

### Error: "Formato de nota inválido"
- **Causa**: Se usó coma (,) en lugar de punto (.)
- **Solución**: Usa punto (.) como separador decimal (Ej: 4.5)

### Las notas no aparecen después de cargar
- **Solución**: Actualiza la página (F5) y verifica el periodo seleccionado

---

## 💡 Consejos y Mejores Prácticas

### ✅ Hacer

- Descargar una nueva plantilla cada vez que vayas a cargar notas
- Guardar copias de seguridad de tus archivos completados
- Revisar la vista previa antes de confirmar la carga
- Cargar notas periodo por periodo (no todos a la vez)
- Verificar que todos los estudiantes tengan nota

### ❌ Evitar

- Modificar los nombres o emails de los estudiantes
- Eliminar filas de la plantilla
- Agregar columnas adicionales
- Usar formatos especiales de Excel (usar CSV simple)
- Cargar el mismo archivo múltiples veces

---

## 📱 Atajos de Teclado en Excel

**Para trabajar más rápido:**

- `Tab`: Moverse a la siguiente celda
- `Enter`: Moverse a la celda de abajo
- `Ctrl + D`: Copiar el valor de la celda superior
- `Ctrl + S`: Guardar el archivo
- `Ctrl + Z`: Deshacer última acción

---

## 📞 Soporte

Si tienes problemas con las plantillas:

- 📧 Email: soporte@adminclass.com
- 💬 WhatsApp: +57 300 123 4567
- 🎥 Videos tutoriales: youtube.com/adminclass
- 📚 Base de conocimientos: ayuda.adminclass.com

---

## 📝 Formato Alternativo: Excel

Si prefieres trabajar en Excel en lugar de CSV:

1. Descarga la plantilla CSV
2. Ábrela en Excel
3. Completa las notas
4. Guarda como **"CSV UTF-8 (delimitado por comas)"**
5. Carga el archivo en la plataforma

**Importante**: NO guardes como archivo Excel (.xlsx), debe ser CSV.

---

## 🎓 Ejemplo de Flujo Completo

### Escenario: Profesor de Física 10°

**Semana 1 (Inicio de Periodo 1):**
1. Ingreso a "Gestión de Notas"
2. Selecciono "Física 10°"
3. Selecciono "Periodo 1"
4. Descargo plantilla → `fisica_10_periodo1.csv`
5. Tengo 35 estudiantes en el listado

**Semana 12 (Fin de Periodo 1):**
1. Abro `fisica_10_periodo1.csv`
2. Completo las notas de los 35 estudiantes
3. Guardo el archivo
4. Cargo el archivo en la plataforma
5. Confirmo la carga
6. ✅ Las 35 notas se registran exitosamente

**Repetir proceso para Periodos 2, 3 y 4**

**Semana 48 (Fin del año):**
- La plataforma calcula automáticamente la definitiva
- Los estudiantes pueden ver sus 4 notas y la definitiva
- Puedo generar el informe anual consolidado
- Puedo generar certificados de notas

---

_¡Es así de simple! AdminClass hace que la gestión de notas sea rápida y eficiente._ 🚀

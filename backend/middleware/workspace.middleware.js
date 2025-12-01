// Middleware para asegurar que los usuarios solo accedan a datos de su colegio

export const ensureSchoolContext = (req, res, next) => {
  // Si el usuario es admin global, puede acceder a todos los colegios
  if (req.user.role === 'admin') {
    return next();
  }

  // Para otros roles, verificar que tengan un schoolId asignado
  if (!req.user.schoolId) {
    return res.status(403).json({ 
      message: 'Debes estar asociado a un colegio para acceder a este recurso',
      requiresSchool: true 
    });
  }

  next();
};

// Middleware para validar que el recurso pertenece al colegio del usuario
export const validateSchoolOwnership = (model, resourceIdParam = 'id') => {
  return async (req, res, next) => {
    try {
      // Admin global puede acceder a todo
      if (req.user.role === 'admin') {
        return next();
      }

      const resourceId = req.params[resourceIdParam];
      const resource = await model.findByPk(resourceId);

      if (!resource) {
        return res.status(404).json({ message: 'Recurso no encontrado' });
      }

      // Verificar que el recurso pertenece al colegio del usuario
      if (resource.schoolId !== req.user.schoolId) {
        return res.status(403).json({ 
          message: 'No tienes acceso a este recurso',
          reason: 'different_school' 
        });
      }

      // Adjuntar el recurso a la request para evitar otra consulta
      req.resource = resource;
      next();
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  };
};

// Middleware para agregar filtro de colegio automáticamente a las consultas
export const addSchoolFilter = (req, res, next) => {
  // Si el usuario no es admin global, agregar filtro de colegio
  if (req.user.role !== 'admin') {
    req.schoolFilter = { schoolId: req.user.schoolId };
  } else {
    // Para admin global, usar el contexto de colegio del header si existe
    const schoolContext = req.headers['x-school-context'];
    if (schoolContext) {
      req.schoolFilter = { schoolId: parseInt(schoolContext) };
      req.workspaceSchoolId = parseInt(schoolContext);
    } else {
      req.schoolFilter = {};
    }
  }
  next();
};

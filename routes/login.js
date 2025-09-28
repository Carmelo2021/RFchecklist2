const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const DashboardService = require('../services/DashboardService');

router.get('/', (req, res) => {
  res.render('login');
});


router.get('/registro', (req, res) => {
  res.render('create-project');
});

// Ruta para el dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const { status } = req.query;
    
    // Obtener estadísticas generales
    const stats = await DashboardService.getGeneralStats();
    
    // Obtener proyectos con información procesada
    let projects = await DashboardService.getProjectsWithStats();
    
    // Aplicar filtro si se especifica
    if (status && status !== 'all') {
      projects = projects.filter(project => project.status === status);
    }

    res.render('dashboard', { 
      projects, 
      stats,
      currentFilter: status || 'all',
      error: null
    });
    
  } catch (error) {
    console.error('Error al cargar dashboard:', error);
    res.render('dashboard', { 
      projects: [], 
      stats: { 
        totalProjects: 0, 
        completedProjects: 0, 
        inProgressProjects: 0,
        planningProjects: 0,
        reviewProjects: 0,
        totalRequirements: 0 
      },
      currentFilter: 'all',
      error: 'Error al cargar los proyectos'
    });
  }
});

// API para filtrar proyectos (AJAX)
router.get('/api/projects', async (req, res) => {
  try {
    const filters = req.query;
    const projects = await DashboardService.getFilteredProjects(filters);
    const processedProjects = projects.map(project => {
      return DashboardService.processProjectForAPI(project);
    });
    
    res.json({
      success: true,
      projects: processedProjects,
      count: processedProjects.length
    });
    
  } catch (error) {
    console.error('Error en API de proyectos:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener proyectos'
    });
  }
});

// Ruta para procesar el formulario de crear proyecto
router.post('/create-project', async (req, res) => {
  try {
    const {
      projectName,
      projectCode,
      description,
      startDate,
      endDate,
      status,
      methodology,
      technology,
      members,
      requirements
    } = req.body;

    // Procesar miembros del equipo
    const processedMembers = [];
    if (members && typeof members === 'object') {
      Object.keys(members).forEach(key => {
        const member = members[key];
        if (member.name && member.name.trim()) {
          processedMembers.push({
            name: member.name.trim(),
            role: member.role || 'other',
            email: member.email || ''
          });
        }
      });
    }

    // Procesar requisitos funcionales
    const processedRequirements = [];
    if (requirements && typeof requirements === 'object') {
      Object.keys(requirements).forEach(key => {
        const requirement = requirements[key];
        if (requirement.title && requirement.title.trim()) {
          processedRequirements.push({
            id: requirement.id || `RF-AAA-${String(processedRequirements.length + 1).padStart(2, '0')}`,
            title: requirement.title.trim(),
            description: requirement.description || '',
            priority: requirement.priority || 'medium',
            status: 'pending'
          });
        }
      });
    }

    // Crear el proyecto
    const newProject = new Project({
      projectName: projectName.trim(),
      projectCode: projectCode ? projectCode.trim().toUpperCase() : undefined,
      description: description || '',
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      status: status || 'planning',
      methodology: methodology || undefined,
      technology: technology || '',
      members: processedMembers,
      requirements: processedRequirements,
      createdBy: 'admin' // Temporal hasta implementar autenticación
    });

    await newProject.save();

    // Redireccionar con mensaje de éxito
    res.redirect('/registro?success=1');

  } catch (error) {
    console.error('Error al crear proyecto:', error);
    
    let errorMessage = 'Error al crear el proyecto';
    if (error.code === 11000) {
      errorMessage = 'El código del proyecto ya existe';
    } else if (error.name === 'ValidationError') {
      errorMessage = 'Datos inválidos: ' + Object.values(error.errors).map(e => e.message).join(', ');
    }
    
    res.redirect('/registro?error=' + encodeURIComponent(errorMessage));
  }
});

// Ruta para ver proyectos (temporal)
router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener proyectos' });
  }
});

module.exports = router;

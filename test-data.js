const mongoose = require('mongoose');
require('dotenv').config();

const Project = require('./models/Project');

const sampleProjects = [
  {
    projectName: 'Sistema de Gestión de Inventarios',
    projectCode: 'SGI-2025-001',
    description: 'Sistema web para control y gestión de inventarios en tiempo real con integración a puntos de venta.',
    startDate: new Date('2024-09-15'),
    endDate: new Date('2024-12-15'),
    status: 'in_progress',
    methodology: 'scrum',
    technology: 'Node.js',
    createdBy: 'admin@test.com',
    members: [
      { name: 'Juan Díaz', role: 'project_manager', email: 'juan@test.com' },
      { name: 'María García', role: 'developer', email: 'maria@test.com' },
      { name: 'Ana Rodríguez', role: 'designer', email: 'ana@test.com' },
      { name: 'Carlos López', role: 'tester', email: 'carlos@test.com' },
      { name: 'Sara Martín', role: 'analyst', email: 'sara@test.com' }
    ],
    requirements: [
      { id: 'RF-INV-01', title: 'Gestión de productos', description: 'Sistema debe permitir crear, editar y eliminar productos', priority: 'high', status: 'completed' },
      { id: 'RF-INV-02', title: 'Control de stock', description: 'Sistema debe controlar niveles de inventario', priority: 'high', status: 'completed' },
      { id: 'RF-INV-03', title: 'Reportes de inventario', description: 'Generar reportes de estado del inventario', priority: 'medium', status: 'completed' },
      { id: 'RF-INV-04', title: 'Integración POS', description: 'Integrar con sistemas de punto de venta', priority: 'high', status: 'in_progress' },
      { id: 'RF-INV-05', title: 'Alertas de stock bajo', description: 'Notificar cuando el stock sea bajo', priority: 'medium', status: 'pending' }
    ]
  },
  {
    projectName: 'Sistema CRM Corporativo',
    projectCode: 'CRM-2025-002',
    description: 'Plataforma de gestión de relaciones con clientes, ventas y seguimiento de oportunidades comerciales.',
    startDate: new Date('2024-10-01'),
    endDate: new Date('2025-03-30'),
    status: 'planning',
    methodology: 'kanban',
    technology: 'React',
    createdBy: 'admin@test.com',
    members: [
      { name: 'Luis Martínez', role: 'project_manager', email: 'luis@test.com' },
      { name: 'Carmen Pérez', role: 'developer', email: 'carmen@test.com' },
      { name: 'Alberto Silva', role: 'architect', email: 'alberto@test.com' }
    ],
    requirements: [
      { id: 'RF-CRM-01', title: 'Gestión de clientes', description: 'Administrar información de clientes', priority: 'high', status: 'completed' },
      { id: 'RF-CRM-02', title: 'Seguimiento de oportunidades', description: 'Rastrear oportunidades de venta', priority: 'high', status: 'in_progress' },
      { id: 'RF-CRM-03', title: 'Dashboard de ventas', description: 'Panel de control para ventas', priority: 'medium', status: 'pending' }
    ]
  },
  {
    projectName: 'App Móvil de Delivery',
    projectCode: 'APP-2024-015',
    description: 'Aplicación móvil para pedidos y entregas a domicilio con seguimiento en tiempo real.',
    startDate: new Date('2024-06-01'),
    endDate: new Date('2024-08-20'),
    status: 'completed',
    methodology: 'agile',
    technology: 'Flutter',
    createdBy: 'admin@test.com',
    members: [
      { name: 'Roberto Pérez', role: 'project_manager', email: 'roberto@test.com' },
      { name: 'Monica Torres', role: 'developer', email: 'monica@test.com' },
      { name: 'Diego López', role: 'designer', email: 'diego@test.com' }
    ],
    requirements: [
      { id: 'RF-APP-01', title: 'Registro de usuarios', description: 'Permitir registro y login de usuarios', priority: 'high', status: 'completed' },
      { id: 'RF-APP-02', title: 'Catálogo de productos', description: 'Mostrar productos disponibles', priority: 'high', status: 'completed' },
      { id: 'RF-APP-03', title: 'Carrito de compras', description: 'Gestionar carrito de compras', priority: 'high', status: 'completed' },
      { id: 'RF-APP-04', title: 'Seguimiento de pedidos', description: 'Rastrear pedidos en tiempo real', priority: 'medium', status: 'completed' }
    ]
  }
];

async function insertTestData() {
  try {
    // Conectar a MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB Atlas');

    // Limpiar datos existentes (opcional)
    await Project.deleteMany({});
    console.log('Datos existentes eliminados');

    // Insertar datos de prueba
    const results = await Project.insertMany(sampleProjects);
    console.log(`${results.length} proyectos de prueba insertados correctamente`);

    // Mostrar estadísticas
    const stats = await Project.getProjectStats();
    console.log('Estadísticas de proyectos:', stats);

    process.exit(0);
  } catch (error) {
    console.error('Error al insertar datos de prueba:', error);
    process.exit(1);
  }
}

insertTestData();
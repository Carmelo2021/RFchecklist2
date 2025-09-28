// Funciones auxiliares para el dashboard
const Project = require('../models/Project');

class DashboardService {
  
  // Obtener estadísticas generales
  static async getGeneralStats() {
    try {
      const stats = await Project.aggregate([
        {
          $group: {
            _id: null,
            totalProjects: { $sum: 1 },
            totalRequirements: { 
              $sum: { 
                $size: { $ifNull: ["$requirements", []] } 
              } 
            },
            completedRequirements: {
              $sum: {
                $size: {
                  $filter: {
                    input: { $ifNull: ["$requirements", []] },
                    cond: { $eq: ["$$this.status", "completed"] }
                  }
                }
              }
            },
            totalMembers: { 
              $sum: { 
                $size: { $ifNull: ["$members", []] } 
              } 
            }
          }
        }
      ]);

      return stats.length > 0 ? stats[0] : {
        totalProjects: 0,
        totalRequirements: 0,
        completedRequirements: 0,
        totalMembers: 0
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      return {
        totalProjects: 0,
        totalRequirements: 0,
        completedRequirements: 0,
        totalMembers: 0
      };
    }
  }

  // Obtener proyectos con información procesada
  static async getProjectsWithStats() {
    try {
      const projects = await Project.find()
        .sort({ createdAt: -1 })
        .lean();

      return projects.map(project => {
        const totalReq = project.requirements.length;
        const completedReq = project.requirements.filter(r => r.status === 'completed').length;
        const inProgressReq = project.requirements.filter(r => r.status === 'in_progress').length;
        const pendingReq = project.requirements.filter(r => r.status === 'pending').length;
        const rejectedReq = project.requirements.filter(r => r.status === 'rejected').length;

        return {
          ...project,
          stats: {
            totalRequirements: totalReq,
            completedRequirements: completedReq,
            inProgressRequirements: inProgressReq,
            pendingRequirements: pendingReq,
            rejectedRequirements: rejectedReq,
            progressPercentage: totalReq > 0 ? Math.round((completedReq / totalReq) * 100) : 0
          },
          formattedDates: {
            startDate: project.startDate ? new Date(project.startDate).toLocaleDateString('es-ES') : null,
            endDate: project.endDate ? new Date(project.endDate).toLocaleDateString('es-ES') : null,
            createdAt: new Date(project.createdAt).toLocaleDateString('es-ES')
          },
          teamInfo: {
            totalMembers: project.members.length,
            displayMembers: project.members.slice(0, 3).map(member => ({
              ...member,
              initials: this.getInitials(member.name),
              avatarColor: this.getAvatarColor(member.name)
            })),
            remainingMembers: Math.max(0, project.members.length - 3)
          },
          statusInfo: {
            badgeColor: this.getStatusBadgeColor(project.status),
            borderColor: this.getStatusBorderColor(project.status),
            displayName: this.getStatusDisplayName(project.status)
          }
        };
      });

    } catch (error) {
      console.error('Error al obtener proyectos:', error);
      throw error;
    }
  }

  // Obtener proyectos por estado
  static async getProjectsByStatus(status) {
    try {
      return await Project.find({ status }).sort({ createdAt: -1 });
    } catch (error) {
      console.error('Error al filtrar proyectos por estado:', error);
      throw error;
    }
  }

  // Generar iniciales de un nombre
  static getInitials(name) {
    if (!name) return 'NN';
    return name
      .split(' ')
      .slice(0, 2)
      .map(word => word.charAt(0).toUpperCase())
      .join('');
  }

  // Generar color de avatar basado en el nombre
  static getAvatarColor(name) {
    const colors = [
      'bg-primary', 'bg-success', 'bg-info', 'bg-warning', 
      'bg-danger', 'bg-secondary', 'bg-dark'
    ];
    
    if (!name) return colors[0];
    
    const hash = name
      .split('')
      .reduce((acc, char) => char.charCodeAt(0) + acc, 0);
    
    return colors[hash % colors.length];
  }

  // Obtener color del badge según estado
  static getStatusBadgeColor(status) {
    const colors = {
      planning: 'bg-info',
      in_progress: 'bg-warning',
      review: 'bg-danger',
      completed: 'bg-success',
      cancelled: 'bg-secondary'
    };
    return colors[status] || 'bg-secondary';
  }

  // Obtener color del borde según estado
  static getStatusBorderColor(status) {
    const colors = {
      planning: 'border-info',
      in_progress: 'border-warning', 
      review: 'border-danger',
      completed: 'border-success',
      cancelled: 'border-secondary'
    };
    return colors[status] || 'border-secondary';
  }

  // Obtener nombre de display del estado
  static getStatusDisplayName(status) {
    const names = {
      planning: 'Planificación',
      in_progress: 'En Progreso',
      review: 'En Revisión',
      completed: 'Completado',
      cancelled: 'Cancelado'
    };
    return names[status] || status;
  }

  // Obtener proyectos con filtros
  static async getFilteredProjects(filters = {}) {
    try {
      const query = {};
      
      if (filters.status && filters.status !== 'all') {
        query.status = filters.status;
      }
      
      if (filters.methodology) {
        query.methodology = filters.methodology;
      }
      
      if (filters.technology) {
        query.technology = { $regex: filters.technology, $options: 'i' };
      }

      return await Project.find(query).sort({ createdAt: -1 });
      
    } catch (error) {
      console.error('Error al filtrar proyectos:', error);
      throw error;
    }
  }
}

module.exports = DashboardService;
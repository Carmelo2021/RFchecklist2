const mongoose = require('mongoose');

const requirementSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    match: /^RF-[A-Z]{3}-\d{2}$/
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  priority: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'rejected'],
    default: 'pending'
  },
  reviewedBy: {
    type: String,
    default: null
  },
  reviewDate: {
    type: Date,
    default: null
  },
  reviewNotes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true,
  _id: false
});

const memberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['project_manager', 'developer', 'designer', 'tester', 'analyst', 'architect', 'other'],
    required: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  }
}, {
  _id: false
});

const projectSchema = new mongoose.Schema({
  projectName: {
    type: String,
    required: true,
    trim: true
  },
  projectCode: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    uppercase: true
  },
  description: {
    type: String,
    default: ''
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['planning', 'in_progress', 'review', 'completed', 'cancelled'],
    default: 'planning'
  },
  methodology: {
    type: String,
    enum: ['scrum', 'kanban', 'waterfall', 'agile', 'other']
  },
  technology: {
    type: String,
    trim: true
  },
  members: [memberSchema],
  requirements: [requirementSchema],
  createdBy: {
    type: String,
    required: true
  },
  progress: {
    total: {
      type: Number,
      default: 0
    },
    completed: {
      type: Number,
      default: 0
    },
    percentage: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true,
  versionKey: false
});

// Middleware para calcular progreso antes de guardar
projectSchema.pre('save', function(next) {
  const totalRequirements = this.requirements.length;
  const completedRequirements = this.requirements.filter(req => req.status === 'completed').length;
  
  this.progress.total = totalRequirements;
  this.progress.completed = completedRequirements;
  this.progress.percentage = totalRequirements > 0 ? Math.round((completedRequirements / totalRequirements) * 100) : 0;
  
  next();
});

// Validación personalizada para fechas
projectSchema.pre('save', function(next) {
  if (this.startDate && this.endDate && this.startDate > this.endDate) {
    const error = new Error('La fecha de inicio no puede ser posterior a la fecha de finalización');
    return next(error);
  }
  next();
});

// Índices para mejorar performance
projectSchema.index({ projectCode: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ createdBy: 1 });
projectSchema.index({ 'requirements.id': 1 });

// Métodos del esquema
projectSchema.methods.getCompletionPercentage = function() {
  return this.progress.percentage;
};

projectSchema.methods.getRequirementById = function(requirementId) {
  return this.requirements.find(req => req.id === requirementId);
};

projectSchema.methods.updateRequirementStatus = function(requirementId, status, reviewedBy = null, reviewNotes = '') {
  const requirement = this.getRequirementById(requirementId);
  if (requirement) {
    requirement.status = status;
    if (status === 'completed' || status === 'rejected') {
      requirement.reviewedBy = reviewedBy;
      requirement.reviewDate = new Date();
      requirement.reviewNotes = reviewNotes;
    }
    return true;
  }
  return false;
};

// Métodos estáticos
projectSchema.statics.findByCode = function(projectCode) {
  return this.findOne({ projectCode: projectCode.toUpperCase() });
};

projectSchema.statics.findByStatus = function(status) {
  return this.find({ status });
};

projectSchema.statics.getProjectStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgProgress: { $avg: '$progress.percentage' }
      }
    }
  ]);
};

module.exports = mongoose.model('Project', projectSchema);
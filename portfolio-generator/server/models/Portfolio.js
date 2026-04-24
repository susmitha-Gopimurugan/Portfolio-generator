const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  userId: { type: String, default: 'anonymous' },
  templateId: { type: String, required: true, default: 'modern' },
  personalInfo: {
    name: { type: String, required: true },
    title: String,
    email: String,
    phone: String,
    location: String,
    website: String,
    linkedin: String,
    github: String,
    avatar: String,
  },
  bio: { type: String, maxlength: 1000 },
  skills: [{ name: String, level: Number, category: String }],
  projects: [{
    title: String,
    description: String,
    techStack: [String],
    githubUrl: String,
    liveUrl: String,
    image: String,
    featured: Boolean,
  }],
  experience: [{
    company: String,
    role: String,
    startDate: String,
    endDate: String,
    current: Boolean,
    description: String,
  }],
  education: [{
    institution: String,
    degree: String,
    field: String,
    startYear: String,
    endYear: String,
    gpa: String,
  }],
  certifications: [{ name: String, issuer: String, date: String, url: String }],
  socialLinks: {
    twitter: String,
    instagram: String,
    youtube: String,
    medium: String,
  },
  theme: {
    primaryColor: { type: String, default: '#6366f1' },
    accentColor: { type: String, default: '#f59e0b' },
    font: { type: String, default: 'Inter' },
    darkMode: { type: Boolean, default: false },
  },
  score: {
    total: Number,
    completeness: Number,
    readability: Number,
    ats: Number,
    lastCalculated: Date,
  },
  shareToken: { type: String, unique: true, sparse: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

portfolioSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Portfolio', portfolioSchema);

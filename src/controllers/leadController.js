const Lead = require('../models/Lead');
const User = require('../models/User');
const { roles, leadStatus } = require('../config/config');
const { asyncHandler } = require('../utils/errorHandler');

const createLead = asyncHandler(async (req, res) => {
  const leadData = {
    ...req.body,
    createdBy: req.user._id
  };

  // Validate assigned user if provided
  if (req.body.assignedTo) {
    const assignedUser = await User.findOne({ 
      _id: req.body.assignedTo, 
      role: roles.SALES_REP, 
      isActive: true 
    });
    
    if (!assignedUser) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid sales representative'
      });
    }
  }

  const lead = await Lead.create(leadData);
  await lead.populate([
    { path: 'assignedTo', select: 'name email' },
    { path: 'createdBy', select: 'name email' }
  ]);

  res.status(201).json({
    status: 'success',
    data: {
      lead
    }
  });
});

const getLeads = asyncHandler(async (req, res) => {
  const { status, assignedTo, page = 1, limit = 10 } = req.query;
  
  let filter = {};

  // Role-based filtering
  if (req.user.role === roles.SALES_REP) {
    filter.assignedTo = req.user._id;
  }

  // Additional filters
  if (status) filter.status = status;
  if (assignedTo) filter.assignedTo = assignedTo;

  const leads = await Lead.find(filter)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Lead.countDocuments(filter);

  res.status(200).json({
    status: 'success',
    results: leads.length,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    },
    data: {
      leads
    }
  });
});

const getLeadById = asyncHandler(async (req, res) => {
  let filter = { _id: req.params.id };

  // Sales rep can only view assigned leads
  if (req.user.role === roles.SALES_REP) {
    filter.assignedTo = req.user._id;
  }

  const lead = await Lead.findOne(filter)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

  if (!lead) {
    return res.status(404).json({
      status: 'error',
      message: 'Lead not found or access denied'
    });
  }

  res.status(200).json({
    status: 'success',
    data: {
      lead
    }
  });
});

const updateLead = asyncHandler(async (req, res) => {
  let filter = { _id: req.params.id };
  let updateData = req.body;

  // Sales rep restrictions
  if (req.user.role === roles.SALES_REP) {
    filter.assignedTo = req.user._id;
    
    // Sales reps can only update status to 'engaged' or 'disposed' and notes
    const allowedUpdates = {};
    if (updateData.status && ['engaged', 'disposed'].includes(updateData.status)) {
      allowedUpdates.status = updateData.status;
    }
    if (updateData.notes) {
      allowedUpdates.notes = updateData.notes;
    }
    
    updateData = allowedUpdates;
    
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Sales representatives can only update status to engaged/disposed and notes'
      });
    }
  }

  // Validate assigned user if being updated
  if (updateData.assignedTo && req.user.role !== roles.SALES_REP) {
    const assignedUser = await User.findOne({ 
      _id: updateData.assignedTo, 
      role: roles.SALES_REP, 
      isActive: true 
    });
    
    if (!assignedUser) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid sales representative'
      });
    }
  }

  // Update lastContactedAt if status is being changed
  if (updateData.status && updateData.status !== 'new') {
    updateData.lastContactedAt = new Date();
  }

  const lead = await Lead.findOneAndUpdate(filter, updateData, {
    new: true,
    runValidators: true
  }).populate([
    { path: 'assignedTo', select: 'name email' },
    { path: 'createdBy', select: 'name email' }
  ]);

  if (!lead) {
    return res.status(404).json({
      status: 'error',
      message: 'Lead not found or access denied'
    });
  }

  res.status(200).json({
    status: 'success',
    data: {
      lead
    }
  });
});

const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findByIdAndDelete(req.params.id);

  if (!lead) {
    return res.status(404).json({
      status: 'error',
      message: 'Lead not found'
    });
  }

  res.status(204).json({
    status: 'success',
    data: null
  });
});

const assignLead = asyncHandler(async (req, res) => {
  const { salesRepId } = req.body;

  // Validate sales rep
  const salesRep = await User.findOne({ 
    _id: salesRepId, 
    role: roles.SALES_REP, 
    isActive: true 
  });

  if (!salesRep) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid sales representative'
    });
  }

  const lead = await Lead.findByIdAndUpdate(
    req.params.id,
    { assignedTo: salesRepId },
    { new: true, runValidators: true }
  ).populate([
    { path: 'assignedTo', select: 'name email' },
    { path: 'createdBy', select: 'name email' }
  ]);

  if (!lead) {
    return res.status(404).json({
      status: 'error',
      message: 'Lead not found'
    });
  }

  res.status(200).json({
    status: 'success',
    data: {
      lead
    }
  });
});

const getLeadStats = asyncHandler(async (req, res) => {
  let filter = {};

  // Sales rep can only see their own stats
  if (req.user.role === roles.SALES_REP) {
    filter.assignedTo = req.user._id;
  }

  const stats = await Lead.aggregate([
    { $match: filter },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const totalLeads = await Lead.countDocuments(filter);

  const formattedStats = {
    total: totalLeads,
    byStatus: stats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {})
  };

  res.status(200).json({
    status: 'success',
    data: {
      stats: formattedStats
    }
  });
});

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  assignLead,
  getLeadStats
};
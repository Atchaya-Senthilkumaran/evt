const mongoose = require('mongoose');

const EVENT_STATUSES = ['upcoming', 'completed', 'cancelled'];

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      minlength: [2, 'Event name must be at least 2 characters'],
      maxlength: [120, 'Event name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    dateTime: {
      type: Date,
      required: [true, 'Event date and time are required'],
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
      minlength: [2, 'Venue must be at least 2 characters'],
      maxlength: [200, 'Venue cannot exceed 200 characters'],
    },
    organizerName: {
      type: String,
      required: [true, 'Organizer name is required'],
      trim: true,
      minlength: [2, 'Organizer name must be at least 2 characters'],
      maxlength: [100, 'Organizer name cannot exceed 100 characters'],
    },
    maxParticipants: {
      type: Number,
      required: [true, 'Maximum participants is required'],
      min: [1, 'Maximum participants must be at least 1'],
      max: [1000000, 'Maximum participants cannot exceed 1,000,000'],
      validate: {
        validator: Number.isInteger,
        message: 'Maximum participants must be a whole number',
      },
    },
    status: {
      type: String,
      enum: {
        values: EVENT_STATUSES,
        message: 'Status must be upcoming, completed, or cancelled',
      },
      default: 'upcoming',
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ name: 'text' });
eventSchema.index({ status: 1, dateTime: 1 });

module.exports = mongoose.model('Event', eventSchema);
module.exports.EVENT_STATUSES = EVENT_STATUSES;

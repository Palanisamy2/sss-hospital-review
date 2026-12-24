import { DataTypes } from 'sequelize';
import { sequelize } from '../config.js';

export const Feedback = sequelize.define(
  'Feedback',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    submission_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    department_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    type: {
      type: DataTypes.STRING, // 'public_redirect' | 'private_feedback'
      allowNull: false,
      defaultValue: 'private_feedback',
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    patient_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    patient_phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    patient_email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.STRING, // 'new' | 'in_progress' | 'resolved'
      allowNull: false,
      defaultValue: 'new',
    },
    admin_notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    email_alert_sent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    resolved_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    ip_address: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: 'feedbacks',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

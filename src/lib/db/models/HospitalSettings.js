import { DataTypes } from 'sequelize';
import { sequelize } from '../config.js';

export const HospitalSettings = sequelize.define(
  'HospitalSettings',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    hospital_name: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'SSS Hospital',
    },
    logo_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    google_review_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    alert_email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    theme_color: {
      type: DataTypes.STRING,
      defaultValue: '#0f766e',
    },
    total_scans: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: 'hospital_settings',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

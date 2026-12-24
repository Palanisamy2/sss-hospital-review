import { sequelize } from '../config.js';
import { HospitalSettings } from './HospitalSettings.js';
import { Department } from './Department.js';
import { Feedback } from './Feedback.js';
import { SurveySubmission } from './SurveySubmission.js';
import { AdminUser } from './AdminUser.js';
import { seedDatabase } from '../seed.js';

Department.hasMany(Feedback, { foreignKey: 'department_id', as: 'feedbacks' });
Feedback.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });

SurveySubmission.hasMany(Feedback, {
  foreignKey: 'submission_id',
  as: 'department_ratings',
});
Feedback.belongsTo(SurveySubmission, {
  foreignKey: 'submission_id',
  as: 'submission',
});

let initPromise = null;

export async function ensureDbReady() {
  if (!initPromise) {
    initPromise = seedDatabase().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export {
  sequelize,
  HospitalSettings,
  Department,
  Feedback,
  SurveySubmission,
  AdminUser,
};

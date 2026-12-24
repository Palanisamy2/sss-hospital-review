/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['sequelize', 'sqlite3', 'mysql2', 'nodemailer'],
  outputFileTracingIncludes: {
    '/**': ['./node_modules/sqlite3/**/*'],
  },
};

export default nextConfig;

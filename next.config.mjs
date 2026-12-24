/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['sequelize', 'sqlite3', 'mysql2', 'nodemailer'],
};

export default nextConfig;

module.exports = {
  apps: [
    {
      name: 'modpulse-api',
      script: 'src/server.js',
      cwd: './backend',
      instances: 1,
      exec_mode: 'cluster',
      max_memory_restart: '512M',
      env_production: {
        NODE_ENV: 'production',
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      merge_logs: true,
      kill_timeout: 5000,
    },
  ],
}

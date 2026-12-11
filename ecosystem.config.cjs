module.exports = {
  apps: [
    {
      name: 'alx-md',
      script: 'index.js',
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      restart_delay: 4000,
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
}

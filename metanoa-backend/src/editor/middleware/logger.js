const morgan = require('morgan');

// Custom token for response time in milliseconds
morgan.token('response-time-ms', (req, res) => {
  const responseTime = res.getHeader('X-Response-Time');
  return responseTime ? `${responseTime}ms` : '-';
});

// Custom format for development
const developmentFormat = ':method :url :status :res[content-length] - :response-time ms';

// Custom format for production
const productionFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms';

// Logger middleware
const logger = process.env.NODE_ENV === 'production' 
  ? morgan(productionFormat)
  : morgan(developmentFormat);

module.exports = logger;
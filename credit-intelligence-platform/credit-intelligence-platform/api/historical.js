// Netlify/Vercel Function for Historical Data API
const historicalData = require('../data/historical_data.json');

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  if (event.httpMethod === 'GET') {
    try {
      const { symbol, days } = event.queryStringParameters || {};

      if (symbol && historicalData[symbol.toUpperCase()]) {
        let data = historicalData[symbol.toUpperCase()];

        // Filter by days if specified
        if (days) {
          const numDays = parseInt(days);
          if (!isNaN(numDays) && numDays > 0) {
            data = data.slice(-numDays);
          }
        }

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            success: true,
            symbol: symbol.toUpperCase(),
            count: data.length,
            data: data
          })
        };
      } else if (!symbol) {
        // Return all historical data
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            success: true,
            data: historicalData
          })
        };
      } else {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({
            success: false,
            error: 'Symbol not found',
            message: `No historical data available for symbol: ${symbol}`
          })
        };
      }
    } catch (error) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({
          success: false,
          error: 'Internal server error',
          message: error.message
        })
      };
    }
  }

  return {
    statusCode: 405,
    headers,
    body: JSON.stringify({
      success: false,
      error: 'Method not allowed'
    })
  };
};

// For Vercel, export as default
module.exports.default = exports.handler;
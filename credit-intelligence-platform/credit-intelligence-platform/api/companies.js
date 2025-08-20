// Netlify/Vercel Function for Companies API
const companies = require('../data/companies.json');

exports.handler = async (event, context) => {
  // Handle CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight requests
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // Handle GET requests
  if (event.httpMethod === 'GET') {
    try {
      // Optional filtering by sector or risk level
      const { sector, risk } = event.queryStringParameters || {};

      let filteredCompanies = companies;

      if (sector) {
        filteredCompanies = filteredCompanies.filter(
          company => company.sector.toLowerCase() === sector.toLowerCase()
        );
      }

      if (risk) {
        filteredCompanies = filteredCompanies.filter(
          company => company.risk.toLowerCase() === risk.toLowerCase()
        );
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          count: filteredCompanies.length,
          data: filteredCompanies
        })
      };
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

  // Handle unsupported methods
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
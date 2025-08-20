// Credit Intelligence Platform - Main JavaScript
class CreditIntelligencePlatform {
    constructor() {
        this.companies = [];
        this.historicalData = {};
        this.chart = null;
        this.wsSimulation = null;
        this.init();
    }

    async init() {
        try {
            await this.loadData();
            this.setupUI();
            this.startRealTimeUpdates();
            this.createChart();
            this.updateOverviewStats();
            console.log('✅ Credit Intelligence Platform initialized successfully');
        } catch (error) {
            console.error('❌ Initialization failed:', error);
            this.generateMockData();
            this.setupUI();
            this.startRealTimeUpdates();
            this.createChart();
            this.updateOverviewStats();
        }
    }

    async loadData() {
        try {
            // Try to load companies data from JSON file
            const companiesResponse = await fetch('./data/companies.json');
            if (!companiesResponse.ok) throw new Error('Companies data not found');
            this.companies = await companiesResponse.json();

            // Try to load historical data from JSON file
            const historicalResponse = await fetch('./data/historical_data.json');
            if (!historicalResponse.ok) throw new Error('Historical data not found');
            this.historicalData = await historicalResponse.json();

            console.log('📊 Data loaded from JSON files successfully');
        } catch (error) {
            console.log('⚠️ JSON files not found, generating mock data...');
            throw error; // Let init() handle fallback
        }
    }

    generateMockData() {
        // Generate comprehensive mock companies data
        this.companies = [
            {
                symbol: 'AAPL',
                name: 'Apple Inc.',
                sector: 'Technology',
                creditScore: 850,
                risk: 'Low',
                marketCap: 3000000000000,
                lastUpdated: new Date().toISOString()
            },
            {
                symbol: 'GOOGL',
                name: 'Alphabet Inc.',
                sector: 'Technology',
                creditScore: 820,
                risk: 'Low',
                marketCap: 2100000000000,
                lastUpdated: new Date().toISOString()
            },
            {
                symbol: 'MSFT',
                name: 'Microsoft Corporation',
                sector: 'Technology',
                creditScore: 830,
                risk: 'Low',
                marketCap: 2800000000000,
                lastUpdated: new Date().toISOString()
            },
            {
                symbol: 'TSLA',
                name: 'Tesla, Inc.',
                sector: 'Automotive',
                creditScore: 720,
                risk: 'Medium',
                marketCap: 800000000000,
                lastUpdated: new Date().toISOString()
            },
            {
                symbol: 'JPM',
                name: 'JPMorgan Chase & Co.',
                sector: 'Financial',
                creditScore: 780,
                risk: 'Low',
                marketCap: 500000000000,
                lastUpdated: new Date().toISOString()
            },
            {
                symbol: 'WMT',
                name: 'Walmart Inc.',
                sector: 'Retail',
                creditScore: 750,
                risk: 'Low',
                marketCap: 600000000000,
                lastUpdated: new Date().toISOString()
            },
            {
                symbol: 'V',
                name: 'Visa Inc.',
                sector: 'Financial',
                creditScore: 840,
                risk: 'Low',
                marketCap: 500000000000,
                lastUpdated: new Date().toISOString()
            },
            {
                symbol: 'JNJ',
                name: 'Johnson & Johnson',
                sector: 'Healthcare',
                creditScore: 810,
                risk: 'Low',
                marketCap: 450000000000,
                lastUpdated: new Date().toISOString()
            },
            {
                symbol: 'PG',
                name: 'Procter & Gamble Co.',
                sector: 'Consumer Goods',
                creditScore: 790,
                risk: 'Low',
                marketCap: 380000000000,
                lastUpdated: new Date().toISOString()
            },
            {
                symbol: 'UNH',
                name: 'UnitedHealth Group Inc.',
                sector: 'Healthcare',
                creditScore: 760,
                risk: 'Medium',
                marketCap: 520000000000,
                lastUpdated: new Date().toISOString()
            }
        ];

        // Generate comprehensive historical data
        this.historicalData = {};
        this.companies.forEach(company => {
            this.historicalData[company.symbol] = this.generateHistoricalData(company.creditScore);
        });

        console.log('🔧 Mock data generated successfully');
    }

    generateHistoricalData(baseScore) {
        const data = [];
        const now = new Date();

        for (let i = 29; i >= 0; i--) {
            const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
            const variation = (Math.random() - 0.5) * 20;
            const score = Math.max(300, Math.min(850, baseScore + variation));

            data.push({
                date: date.toISOString().split('T')[0],
                creditScore: Math.round(score),
                timestamp: date.getTime()
            });
        }

        return data;
    }

    setupUI() {
        this.renderCompanies();
        this.setupSearchFunctionality();
        this.addAlert('System initialized and monitoring started');
    }

    renderCompanies() {
        const companiesList = document.getElementById('companiesList');
        companiesList.innerHTML = '';

        if (this.companies.length === 0) {
            companiesList.innerHTML = '<div class="loading">No companies data available</div>';
            return;
        }

        this.companies.forEach(company => {
            const companyElement = this.createCompanyElement(company);
            companiesList.appendChild(companyElement);
        });
    }

    createCompanyElement(company) {
        const element = document.createElement('div');
        element.className = 'company-item';
        element.onclick = () => this.showCompanyDetails(company);

        const scoreClass = this.getScoreClass(company.creditScore);

        element.innerHTML = `
            <div class="company-info">
                <h4>${company.name} (${company.symbol})</h4>
                <p>Sector: ${company.sector} | Risk: ${company.risk}</p>
            </div>
            <div class="company-score ${scoreClass}">
                ${company.creditScore}
            </div>
        `;

        return element;
    }

    getScoreClass(score) {
        if (score >= 800) return 'score-excellent';
        if (score >= 700) return 'score-good';
        if (score >= 600) return 'score-fair';
        return 'score-poor';
    }

    setupSearchFunctionality() {
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.filterCompanies(e.target.value);
        });
    }

    filterCompanies(searchTerm) {
        const filteredCompanies = this.companies.filter(company =>
            company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            company.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
            company.sector.toLowerCase().includes(searchTerm.toLowerCase())
        );

        const companiesList = document.getElementById('companiesList');
        companiesList.innerHTML = '';

        if (filteredCompanies.length === 0) {
            companiesList.innerHTML = '<div class="loading">No companies match your search</div>';
            return;
        }

        filteredCompanies.forEach(company => {
            const companyElement = this.createCompanyElement(company);
            companiesList.appendChild(companyElement);
        });
    }

    createChart() {
        const ctx = document.getElementById('creditChart');
        if (!ctx) {
            console.error('Chart canvas not found');
            return;
        }

        const context = ctx.getContext('2d');

        // Create credit score distribution data
        const scoreBuckets = {
            'Excellent (800+)': 0,
            'Good (700-799)': 0,
            'Fair (600-699)': 0,
            'Poor (<600)': 0
        };

        this.companies.forEach(company => {
            const score = company.creditScore;
            if (score >= 800) scoreBuckets['Excellent (800+)']++;
            else if (score >= 700) scoreBuckets['Good (700-799)']++;
            else if (score >= 600) scoreBuckets['Fair (600-699)']++;
            else scoreBuckets['Poor (<600)']++;
        });

        this.chart = new Chart(context, {
            type: 'doughnut',
            data: {
                labels: Object.keys(scoreBuckets),
                datasets: [{
                    data: Object.values(scoreBuckets),
                    backgroundColor: [
                        '#27ae60',
                        '#f39c12',
                        '#e67e22',
                        '#e74c3c'
                    ],
                    borderWidth: 3,
                    borderColor: '#fff',
                    hoverBorderWidth: 5,
                    hoverBorderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 12,
                                weight: 'bold'
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${label}: ${value} companies (${percentage}%)`;
                            }
                        }
                    }
                },
                animation: {
                    animateRotate: true,
                    duration: 2000
                }
            }
        });

        console.log('📈 Chart created successfully');
    }

    updateOverviewStats() {
        if (this.companies.length === 0) return;

        const totalCompanies = this.companies.length;
        const avgCreditScore = Math.round(
            this.companies.reduce((sum, company) => sum + company.creditScore, 0) / totalCompanies
        );
        const riskAlerts = this.companies.filter(company => 
            company.risk === 'High' || company.creditScore < 600
        ).length;

        const totalElement = document.getElementById('totalCompanies');
        const avgElement = document.getElementById('avgCreditScore');
        const alertsElement = document.getElementById('riskAlerts');

        if (totalElement) totalElement.textContent = totalCompanies;
        if (avgElement) avgElement.textContent = avgCreditScore;
        if (alertsElement) alertsElement.textContent = riskAlerts;
    }

    startRealTimeUpdates() {
        // Simulate WebSocket updates with realistic intervals
        this.wsSimulation = setInterval(() => {
            this.simulateDataUpdate();
        }, 5000); // Update every 5 seconds

        console.log('🔄 Real-time updates started');
    }

    simulateDataUpdate() {
        if (this.companies.length === 0) return;

        // Randomly update 1-2 companies credit scores
        const numUpdates = Math.random() > 0.7 ? 2 : 1;

        for (let i = 0; i < numUpdates; i++) {
            const randomCompany = this.companies[Math.floor(Math.random() * this.companies.length)];
            const oldScore = randomCompany.creditScore;
            const change = Math.round((Math.random() - 0.5) * 15); // Larger potential changes

            randomCompany.creditScore = Math.max(300, Math.min(850, oldScore + change));
            randomCompany.lastUpdated = new Date().toISOString();

            // Update risk level based on new score
            if (randomCompany.creditScore >= 750) randomCompany.risk = 'Low';
            else if (randomCompany.creditScore >= 650) randomCompany.risk = 'Medium';
            else randomCompany.risk = 'High';

            // Add alert for significant changes
            if (Math.abs(change) > 8) {
                const direction = change > 0 ? 'increased' : 'decreased';
                const emoji = change > 0 ? '📈' : '📉';
                this.addAlert(`${emoji} ${randomCompany.symbol} credit score ${direction} to ${randomCompany.creditScore} (${change > 0 ? '+' : ''}${change})`);
            }
        }

        // Update UI components
        this.renderCompanies();
        this.updateOverviewStats();
        this.updateChart();
    }

    updateChart() {
        if (!this.chart) return;

        // Recalculate score distribution
        const scoreBuckets = [0, 0, 0, 0]; // Excellent, Good, Fair, Poor

        this.companies.forEach(company => {
            const score = company.creditScore;
            if (score >= 800) scoreBuckets[0]++;
            else if (score >= 700) scoreBuckets[1]++;
            else if (score >= 600) scoreBuckets[2]++;
            else scoreBuckets[3]++;
        });

        this.chart.data.datasets[0].data = scoreBuckets;
        this.chart.update('none'); // Update without animation for real-time feel
    }

    addAlert(message) {
        const alertsList = document.getElementById('alertsList');
        if (!alertsList) return;

        const alertElement = document.createElement('div');
        alertElement.className = 'alert-item';

        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
            hour12: false,
            hour: '2-digit',
            minute: '2-digit'
        });

        alertElement.innerHTML = `
            <span class="alert-time">${timeString}</span>
            <span class="alert-message">${message}</span>
        `;

        // Insert at the beginning
        alertsList.insertBefore(alertElement, alertsList.firstChild);

        // Keep only last 15 alerts
        while (alertsList.children.length > 15) {
            alertsList.removeChild(alertsList.lastChild);
        }
    }

    showCompanyDetails(company) {
        // Enhanced company details modal
        const lastUpdated = new Date(company.lastUpdated).toLocaleString();
        const marketCapFormatted = (company.marketCap / 1e12).toFixed(2) + 'T';

        const details = `
📊 COMPANY DETAILS

Company: ${company.name}
Symbol: ${company.symbol}
Sector: ${company.sector}

💳 Credit Information:
Credit Score: ${company.creditScore}
Risk Level: ${company.risk}

📈 Financial Data:
Market Cap: $${marketCapFormatted}
Last Updated: ${lastUpdated}

🏆 Credit Rating:
${this.getCreditRating(company.creditScore)}
        `.trim();

        alert(details);
    }

    getCreditRating(score) {
        if (score >= 800) return 'AAA - Exceptional';
        if (score >= 750) return 'AA - Excellent';
        if (score >= 700) return 'A - Good';
        if (score >= 650) return 'BBB - Fair';
        if (score >= 600) return 'BB - Below Average';
        return 'B - Poor';
    }

    destroy() {
        if (this.wsSimulation) {
            clearInterval(this.wsSimulation);
            console.log('🛑 Real-time updates stopped');
        }
        if (this.chart) {
            this.chart.destroy();
            console.log('📊 Chart destroyed');
        }
    }
}

// Global search function
function searchCompanies() {
    const searchInput = document.getElementById('searchInput');
    if (window.platform && searchInput) {
        window.platform.filterCompanies(searchInput.value);
    }
}

// Initialize the platform when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing Credit Intelligence Platform...');
    window.platform = new CreditIntelligencePlatform();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.platform) {
        window.platform.destroy();
    }
});

// Handle visibility changes (pause/resume updates when tab is not visible)
document.addEventListener('visibilitychange', () => {
    if (window.platform) {
        if (document.hidden) {
            console.log('⏸️ Tab hidden - pausing updates');
            if (window.platform.wsSimulation) {
                clearInterval(window.platform.wsSimulation);
                window.platform.wsSimulation = null;
            }
        } else {
            console.log('▶️ Tab visible - resuming updates');
            window.platform.startRealTimeUpdates();
        }
    }
});
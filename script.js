// Global variables
let salesData = [];
let departmentsData = [];
let currentUser = null;
let selectedMonth = 'all';

// Sample data for demonstration
const sampleData = [
    {
        id: 1,
        customerName: "PT Sejahtera",
        productName: "Laptop Gaming",
        buyPrice: 8000000,
        sellPrice: 12000000,
        operationalCost: 500000,
        margin: 3500000,
        poNumber: "PO-001",
        poDate: "2024-06-01",
        shippingDate: "2024-06-05",
        paymentStatus: "Lunas",
        dueDate: "2024-06-15"
    },
    {
        id: 2,
        customerName: "CV Maju",
        productName: "Smartphone",
        buyPrice: 3000000,
        sellPrice: 4500000,
        operationalCost: 200000,
        margin: 1300000,
        poNumber: "PO-002",
        poDate: "2024-06-02",
        shippingDate: "2024-06-06",
        paymentStatus: "Belum Lunas",
        dueDate: "2024-06-16"
    },
    {
        id: 3,
        customerName: "Toko Berkah",
        productName: "Tablet",
        buyPrice: 2000000,
        sellPrice: 3200000,
        operationalCost: 150000,
        margin: 1050000,
        poNumber: "PO-003",
        poDate: "2024-06-03",
        shippingDate: "2024-06-07",
        paymentStatus: "Lunas",
        dueDate: "2024-06-17"
    }
];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    } else {
        showLogin();
    }

    // Load sample data
    salesData = [...sampleData];
    loadDashboardData();
    setupEventListeners();
}

// Authentication functions
function showLogin() {
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('mainDashboard').style.display = 'none';
}

function showDashboard() {
    document.getElementById('loginPage').style.display = 'none';
    document.getElementById('mainDashboard').style.display = 'block';
    loadDashboardData();
}

function login(event) {
    event.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Demo credentials
    const validUsers = {
        'admin': 'admin123',
        'user': 'user123'
    };

    if (validUsers[username] === password) {
        currentUser = { username, role: username === 'admin' ? 'admin' : 'user' };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showDashboard();
    } else {
        alert('Username atau password salah!');
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLogin();
    document.getElementById('loginForm').reset();
}

// Navigation functions
function showSection(section) {
    // Hide all sections
    const sections = ['dashboardSection', 'inputSection', 'invoiceSection', 'reportsSection', 'departmentsSection'];
    sections.forEach(s => {
        document.getElementById(s).style.display = 'none';
    });

    // Show selected section
    document.getElementById(section + 'Section').style.display = 'block';

    // Update navigation
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // Load section-specific data
    switch(section) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'invoice':
            loadInvoiceData();
            break;
        case 'reports':
            loadReportsData();
            break;
        case 'departments':
            loadDepartmentsData();
            break;
    }
}

// Dashboard functions
function loadDashboardData() {
    updateKPIs();
    createCharts();
}

function updateKPIs() {
    const filteredData = filterDataByMonth(salesData, selectedMonth);
    
    const totalRevenue = filteredData.reduce((sum, item) => sum + item.sellPrice, 0);
    const totalCost = filteredData.reduce((sum, item) => sum + item.buyPrice + item.operationalCost, 0);
    const totalMargin = filteredData.reduce((sum, item) => sum + item.margin, 0);
    
    const target = parseFloat(localStorage.getItem('salesTarget')) || 100000000;
    const marginPercentage = totalRevenue > 0 ? ((totalMargin / totalRevenue) * 100).toFixed(1) : 0;
    
    document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);
    document.getElementById('targetValue').textContent = formatCurrency(target);
    document.getElementById('marginValue').textContent = marginPercentage + '%';
    document.getElementById('incomeValue').textContent = formatCurrency(totalMargin);
    document.getElementById('targetInput').value = target;
}

function updateTarget() {
    const newTarget = parseFloat(document.getElementById('targetInput').value) || 0;
    localStorage.setItem('salesTarget', newTarget);
    updateKPIs();
}

function createCharts() {
    const filteredData = filterDataByMonth(salesData, selectedMonth);
    
    // Product sales chart
    createProductChart(filteredData);
    
    // Top products chart
    createTopProductsChart(filteredData);
    
    // Customer chart
    createCustomerChart(filteredData);
    
    // Shipping chart
    createShippingChart(filteredData);
}

function createProductChart(data) {
    const ctx = document.getElementById('productChart').getContext('2d');
    
    // Group by product
    const productSales = {};
    data.forEach(item => {
        if (!productSales[item.productName]) {
            productSales[item.productName] = 0;
        }
        productSales[item.productName] += item.sellPrice;
    });

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(productSales),
            datasets: [{
                data: Object.values(productSales),
                backgroundColor: [
                    '#ff006e',
                    '#ff4d94',
                    '#ff85b3',
                    '#ffb3d1',
                    '#ffe0ec'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff'
                    }
                }
            }
        }
    });
}

function createTopProductsChart(data) {
    const ctx = document.getElementById('topProductsChart').getContext('2d');
    
    // Sort by margin
    const topProducts = [...data]
        .sort((a, b) => b.margin - a.margin)
        .slice(0, 5);

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topProducts.map(p => p.productName),
            datasets: [{
                label: 'Margin',
                data: topProducts.map(p => p.margin),
                backgroundColor: '#ff006e'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff'
                    }
                }
            },
            scales: {
                y: {
                    ticks: {
                        color: '#ffffff'
                    },
                    grid: {
                        color: '#333333'
                    }
                },
                x: {
                    ticks: {
                        color: '#ffffff'
                    },
                    grid: {
                        color: '#333333'
                    }
                }
            }
        }
    });
}

function createCustomerChart(data) {
    const ctx = document.getElementById('customerChart').getContext('2d');
    
    // Group by customer
    const customerData = {};
    data.forEach(item => {
        if (!customerData[item.customerName]) {
            customerData[item.customerName] = 0;
        }
        customerData[item.customerName] += 1;
    });

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: Object.keys(customerData),
            datasets: [{
                label: 'Jumlah Transaksi',
                data: Object.values(customerData),
                borderColor: '#ff006e',
                backgroundColor: 'rgba(255, 0, 110, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff'
                    }
                }
            },
            scales: {
                y: {
                    ticks: {
                        color: '#ffffff'
                    },
                    grid: {
                        color: '#333333'
                    }
                },
                x: {
                    ticks: {
                        color: '#ffffff'
                    },
                    grid: {
                        color: '#333333'
                    }
                }
            }
        }
    });
}

function createShippingChart(data) {
    const ctx = document.getElementById('shippingChart').getContext('2d');
    
    // Group by shipping date
    const shippingData = {};
    data.forEach(item => {
        const date = new Date(item.shippingDate).toLocaleDateString('id-ID');
        if (!shippingData[date]) {
            shippingData[date] = 0;
        }
        shippingData[date] += 1;
    });

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(shippingData),
            datasets: [{
                label: 'Jumlah Pengiriman',
                data: Object.values(shippingData),
                backgroundColor: '#ff4d94'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#ffffff'
                    }
                }
            },
            scales: {
                y: {
                    ticks: {
                        color: '#ffffff'
                    },
                    grid: {
                        color: '#333333'
                    }
                },
                x: {
                    ticks: {
                        color: '#ffffff'
                    },
                    grid: {
                        color: '#333333'
                    }
                }
            }
        }
    });
}

// Input data functions
function calculateMargin() {
    const buyPrice = parseFloat(document.getElementById('buyPrice').value) || 0;
    const sellPrice = parseFloat(document.getElementById('sellPrice').value) || 0;
    const operationalCost = parseFloat(document.getElementById('operationalCost').value) || 0;
    
    const margin = sellPrice - buyPrice - operationalCost;
    document.getElementById('margin').value = margin;
}

function saveSalesData(event) {
    event.preventDefault();
    
    const formData = {
        id: salesData.length + 1,
        customerName: document.getElementById('customerName').value,
        productName: document.getElementById('productName').value,
        buyPrice: parseFloat(document.getElementById('buyPrice').value),
        sellPrice: parseFloat(document.getElementById('sellPrice').value),
        operationalCost: parseFloat(document.getElementById('operationalCost').value),
        margin: parseFloat(document.getElementById('margin').value),
        poNumber: document.getElementById('poNumber').value,
        poDate: document.getElementById('poDate').value,
        shippingDate: document.getElementById('shippingDate').value,
        paymentStatus: document.getElementById('paymentStatus').value,
        dueDate: calculateDueDate(document.getElementById('poDate').value)
    };
    
    salesData.push(formData);
    alert('Data berhasil disimpan!');
    document.getElementById('salesForm').reset();
    
    // Update dashboard
    loadDashboardData();
}

function calculateDueDate(poDate) {
    const date = new Date(poDate);
    date.setDate(date.getDate() + 30); // 30 days credit
    return date.toISOString().split('T')[0];
}

// Invoice functions
function loadInvoiceData() {
    const invoiceList = document.getElementById('invoiceList');
    invoiceList.innerHTML = '';
    
    const filteredData = filterDataByMonth(salesData, selectedMonth);
    
    filteredData.forEach(item => {
        const invoiceItem = createInvoiceItem(item);
        invoiceList.appendChild(invoiceItem);
    });
}

function createInvoiceItem(item) {
    const div = document.createElement('div');
    div.className = 'invoice-item';
    
    const statusClass = getInvoiceStatusClass(item);
    const daysUntilDue = getDaysUntilDue(item.dueDate);
    
    div.innerHTML = `
        <div class="invoice-header">
            <h4>${item.poNumber} - ${item.customerName}</h4>
            <span class="invoice-status ${statusClass}">${item.paymentStatus}</span>
        </div>
        <div class="invoice-details">
            <p><strong>Produk:</strong> ${item.productName}</p>
            <p><strong>Total:</strong> ${formatCurrency(item.sellPrice)}</p>
            <p><strong>Jatuh Tempo:</strong> ${formatDate(item.dueDate)}</p>
            <p><strong>Hari Tersisa:</strong> ${daysUntilDue}</p>
        </div>
        <div class="invoice-actions">
            <button onclick="updatePaymentStatus(${item.id}, 'Lunas')">Tandai Lunas</button>
            <button onclick="sendReminder(${item.id})">Kirim Pengingat</button>
        </div>
    `;
    
    return div;
}

function getInvoiceStatusClass(item) {
    if (item.paymentStatus === 'Lunas') return 'lunas';
    
    const daysUntilDue = getDaysUntilDue(item.dueDate);
    if (daysUntilDue <= 0) return 'jatuh-tempo';
    if (daysUntilDue <= 5) return 'warning';
    
    return 'belum-lunas';
}

function getDaysUntilDue(dueDate) {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

function updatePaymentStatus(id, status) {
    const item = salesData.find(s => s.id === id);
    if (item) {
        item.paymentStatus = status;
        loadInvoiceData();
        alert(`Status pembayaran untuk ${item.poNumber} diperbarui menjadi ${status}`);
    }
}

function sendReminder(id) {
    const item = salesData.find(s => s.id === id);
    if (item) {
        alert(`Pengingat pembayaran dikirim ke ${item.customerName} untuk PO ${item.poNumber}`);
    }
}

function filterInvoices() {
    const searchTerm = document.getElementById('invoiceSearch').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    
    const filteredData = salesData.filter(item => {
        const matchesSearch = item.customerName.toLowerCase().includes(searchTerm) || 
                            item.poNumber.toLowerCase().includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || item.paymentStatus === statusFilter;
        
        return matchesSearch && matchesStatus;
    });
    
    const invoiceList = document.getElementById('invoiceList');
    invoiceList.innerHTML = '';
    
    filteredData.forEach(item => {
        const invoiceItem = createInvoiceItem(item);
        invoiceList.appendChild(invoiceItem);
    });
}

// Reports functions
function loadReportsData() {
    const reportPreview = document.getElementById('reportPreview');
    const filteredData = filterDataByMonth(salesData, selectedMonth);
    
    const totalRevenue = filteredData.reduce((sum, item) => sum + item.sellPrice, 0);
    const totalMargin = filteredData.reduce((sum, item) => sum + item.margin, 0);
    
    reportPreview.innerHTML = `
        <div class="report-summary">
            <h3>Ringkasan Laporan</h3>
            <p>Total Transaksi: ${filteredData.length}</p>
            <p>Total Omset: ${formatCurrency(totalRevenue)}</p>
            <p>Total Margin: ${formatCurrency(totalMargin)}</p>
            <p>Periode: ${selectedMonth === 'all' ? 'Semua Waktu' : selectedMonth}</p>
        </div>
    `;
}

function exportToPDF() {
    alert('Export ke PDF akan segera tersedia!');
    // In real implementation, use libraries like jsPDF
}

function exportToExcel() {
    alert('Export ke Excel akan segera tersedia!');
    // In real implementation, use libraries like SheetJS
}

// Departments functions
function loadDepartmentsData() {
    // Load departments data
}

function saveDepartmentData(event) {
    event.preventDefault();
    
    const formData = {
        name: document.getElementById('deptName').value,
        type: document.getElementById('deptType').value,
        cost: parseFloat(document.getElementById('deptCost').value),
        income: parseFloat(document.getElementById('deptIncome').value),
        fee: parseFloat(document.getElementById('deptFee').value),
        customer: document.getElementById('deptCustomer').value
    };
    
    departmentsData.push(formData);
    alert('Data departemen berhasil disimpan!');
    document.getElementById('departmentForm').reset();
}

// Utility functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR'
    }).format(amount);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('id-ID');
}

function filterDataByMonth(data, month) {
    if (month === 'all') return data;
    
    return data.filter(item => item.poDate.startsWith(month));
}

// Event listeners
function setupEventListeners() {
    document.getElementById('loginForm').addEventListener('submit', login);
    document.getElementById('salesForm').addEventListener('submit', saveSalesData);
    document.getElementById('departmentForm').addEventListener('submit', saveDepartmentData);
    document.getElementById('monthSelector').addEventListener('change', function(e) {
        selectedMonth = e.target.value;
        loadDashboardData();
    });
}

// Initialize Chart.js
const Chart = window.Chart || {
    Line: function() {},
    Bar: function() {},
    Doughnut: function() {}
};

// Check for payment reminders
function checkPaymentReminders() {
    const today = new Date();
    const unpaidInvoices = salesData.filter(item => item.paymentStatus === 'Belum Lunas');
    
    unpaidInvoices.forEach(item => {
        const dueDate = new Date(item.dueDate);
        const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysUntilDue <= 5 && daysUntilDue > 0) {
            console.log(`Reminder: ${item.customerName} - ${item.poNumber} jatuh tempo dalam ${daysUntilDue} hari`);
        }
    });
}

// Run reminder check daily
setInterval(checkPaymentReminders, 24 * 60 * 60 * 1000);

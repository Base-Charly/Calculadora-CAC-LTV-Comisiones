// Product data - This would typically come from a backend
const PRODUCTS = [
    { id: 1, name: "Pulpa 1", commissionRate: 0.10, category: "Tramo A" },
    { id: 2, name: "Pulpa 2", commissionRate: 0.10, category: "Tramo A" },
    { id: 3, name: "Pulpa 3", commissionRate: 0.10, category: "Tramo A" },
    { id: 4, name: "Pulpa 4", commissionRate: 0.10, category: "Tramo A" },
    { id: 5, name: "Pulpa 5", commissionRate: 0.15, category: "Tramo B" },
    { id: 7, name: "Pulpa 7", commissionRate: 0.15, category: "Tramo B" },
    { id: 9, name: "Pulpa 9", commissionRate: 0.15, category: "Tramo B" }
];

// Initialize date
document.getElementById('currentDate').textContent = new Date().toLocaleDateString();

// Initialize product select
document.querySelectorAll('select[name="product[]"]').forEach(select => {
    PRODUCTS.forEach(product => {
        const option = document.createElement('option');
        option.value = product.id;
        option.textContent = product.name;
        select.appendChild(option);
    });
});

// Add product row function
const addProductRow = () => {
    const container = document.getElementById('productsContainer');
    const newRow = document.querySelector('.product-row').cloneNode(true);
    
    // Reset values
    newRow.querySelectorAll('input').forEach(input => input.value = '');
    newRow.querySelector('select').value = '';
    
    container.appendChild(newRow);
    
    // Initialize new select
    newRow.querySelector('select').addEventListener('change', calculateTotals);
    newRow.querySelectorAll('input').forEach(input => 
        input.addEventListener('input', calculateTotals)
    );
};

// Add event listener to add product button
document.querySelectorAll('.add-product').forEach(button => 
    button.addEventListener('click', addProductRow)
);

// Calculate totals function
const calculateTotals = () => {
    const products = document.querySelectorAll('.product-row');
    let totalSales = 0;
    let totalCommission = 0;
    let totalAdditionalCosts = 0;

    // Calculate product totals
    products.forEach(row => {
        const productSelect = row.querySelector('select[name="product[]"]');
        const quantityInput = row.querySelector('input[name="quantity[]"]');
        const priceInput = row.querySelector('input[name="price[]"]');

        if (productSelect.value && quantityInput.value && priceInput.value) {
            const product = PRODUCTS.find(p => p.id == productSelect.value);
            const quantity = parseFloat(quantityInput.value);
            const price = parseFloat(priceInput.value);
            
            const subtotal = quantity * price;
            const commission = subtotal * product.commissionRate;
            
            totalSales += subtotal;
            totalCommission += commission;
        }
    });

    // Calculate additional costs
    const travelCost = parseFloat(document.querySelector('input[name="travelCost"]').value) || 0;
    const sampleCost = parseFloat(document.querySelector('input[name="sampleCost"]').value) || 0;
    totalAdditionalCosts = travelCost + sampleCost;

    // Calculate LTV/CAC ratio
    const ltv = totalSales * 0.35; // Using average margin of 35%
    const cac = totalCommission + totalAdditionalCosts;
    const ltvCacRatio = ltv / cac;

    // Update display values
    document.getElementById('totalSales').textContent = `$${totalSales.toFixed(2)}`;
    document.getElementById('totalCommission').textContent = `$${totalCommission.toFixed(2)}`;
    document.getElementById('ltvCacRatio').textContent = ltvCacRatio.toFixed(2);

    // Update profit chart
    updateProfitChart(ltvCacRatio);
};

// Update profit chart function
const updateProfitChart = (ratio) => {
    const ctx = document.getElementById('profitChart').getContext('2d');
    
    if (window.profitChart) {
        window.profitChart.destroy();
    }

    window.profitChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Rentable', 'Marginal', 'No Rentable'],
            datasets: [{
                data: [ratio > 3 ? 1 : 0, ratio > 1 && ratio <= 3 ? 1 : 0, ratio <= 1 ? 1 : 0],
                backgroundColor: [
                    'rgba(40, 167, 69, 0.8)',
                    'rgba(255, 193, 7, 0.8)',
                    'rgba(220, 53, 69, 0.8)'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            legend: {
                display: false
            },
            tooltips: {
                enabled: false
            }
        }
    });
};

// Export to PDF function
const exportToPDF = () => {
    const element = document.querySelector('.main-content');
    
    html2canvas(element).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF();
        pdf.addImage(imgData, 'PNG', 0, 0);
        pdf.save('comisiones.pdf');
    });
};

// Initialize event listeners
document.getElementById('commissionForm').addEventListener('submit', (e) => {
    e.preventDefault();
    // Here you would typically send the data to a backend
    alert('Simulación guardada exitosamente!');
});

document.getElementById('exportPdf').addEventListener('click', exportToPDF);

document.getElementById('sendFinance').addEventListener('click', () => {
    // Here you would typically send the data to finance department
    alert('Datos enviados al área financiera!');
});

// Initial calculation
calculateTotals();

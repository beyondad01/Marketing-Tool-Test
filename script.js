// IIFE to avoid polluting global scope
(function() {
    function init() {
        // Input elements
        const budgetInput = document.getElementById('budget');
        const cpmInput = document.getElementById('cpm');
        const ctrInput = document.getElementById('ctr');
        const cvrInput = document.getElementById('cvr');

        // Output elements
        const outImpressions = document.getElementById('out-impressions');
        const outClicks = document.getElementById('out-clicks');
        const outConversions = document.getElementById('out-conversions');
        const outCpl = document.getElementById('out-cpl');

        // New elements
        const currencySelect = document.getElementById('currency');
        const resetBtn = document.getElementById('reset-btn');
        const currencyPrefixes = document.querySelectorAll('.prefix');

        // Ensure all elements exist before proceeding
        if (!budgetInput || !cpmInput || !ctrInput || !cvrInput || !outImpressions || !outClicks || !outConversions || !outCpl || !currencySelect || !resetBtn) {
            console.error("Meta Campaign Estimator elements not found in the DOM.");
            return;
        }

        const inputs = [budgetInput, cpmInput, ctrInput, cvrInput];

        // Formatters
        const numberFormatter = new Intl.NumberFormat('en-US', {
            maximumFractionDigits: 0
        });

        const singleDecimalFormatter = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 1
        });

        let currentCurrency = 'USD';
        
        function getCurrencyFormatter(currencyCode) {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: currencyCode,
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
        
        let currencyFormatter = getCurrencyFormatter(currentCurrency);

        const currencySymbols = {
            'USD': '$',
            'EUR': '€',
            'ILS': '₪'
        };

        // Subtly animate value change
        function updateValueWithAnimation(element, newValueStr) {
            if (element.textContent !== newValueStr) {
                element.textContent = newValueStr;
                
                // Re-trigger animation
                element.style.transform = 'scale(1.1)';
                setTimeout(() => {
                    element.style.transform = 'scale(1)';
                }, 150);
            }
        }

        function calculate() {
            // Parse input values
            const budget = parseFloat(budgetInput.value) || 0;
            const cpm = parseFloat(cpmInput.value) || 0;
            const ctr = parseFloat(ctrInput.value) || 0;
            const cvr = parseFloat(cvrInput.value) || 0;

            // Handle edge cases
            if (cpm <= 0) {
                updateValueWithAnimation(outImpressions, '0');
                updateValueWithAnimation(outClicks, '0');
                updateValueWithAnimation(outConversions, '0');
                updateValueWithAnimation(outCpl, '$0.00');
                return;
            }

            // Core business logic
            const impressions = (budget / cpm) * 1000;
            const clicks = impressions * (ctr / 100);
            const conversions = clicks * (cvr / 100);
            
            let cpl = 0;
            if (conversions > 0) {
                cpl = budget / conversions;
            }

            // Update UI
            updateValueWithAnimation(outImpressions, numberFormatter.format(impressions));
            updateValueWithAnimation(outClicks, numberFormatter.format(clicks));
            updateValueWithAnimation(outConversions, singleDecimalFormatter.format(conversions));
            updateValueWithAnimation(outCpl, currencyFormatter.format(cpl));
        }

        // Currency change logic
        currencySelect.addEventListener('change', (e) => {
            currentCurrency = e.target.value;
            currencyFormatter = getCurrencyFormatter(currentCurrency);
            
            // Update UI prefixes
            const symbol = currencySymbols[currentCurrency] || '$';
            currencyPrefixes.forEach(prefix => {
                prefix.textContent = symbol;
            });
            
            calculate();
        });

        // Reset functionality
        resetBtn.addEventListener('click', () => {
            budgetInput.value = '100';
            cpmInput.value = '15';
            ctrInput.value = '1.5';
            cvrInput.value = '3.0';
            
            // Reset currency
            if (currencySelect.value !== 'USD') {
                currencySelect.value = 'USD';
                currencySelect.dispatchEvent(new Event('change'));
            } else {
                calculate();
            }
        });

        // Attach event listeners for real-time calculation
        inputs.forEach(input => {
            // Calculate on every keystroke/change
            input.addEventListener('input', calculate);
            
            // Select input text on focus for easier overwriting
            input.addEventListener('focus', function() {
                this.select();
            });
        });

        // Run initial calculation with default HTML values
        calculate();
    }

    // Bulletproof initialization regardless of load timing
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        // Document has already been parsed, initialize immediately
        init();
    }
})();

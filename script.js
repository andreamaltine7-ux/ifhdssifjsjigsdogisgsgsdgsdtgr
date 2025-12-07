
// Crear elemento de tarjeta personalizado (sin Stripe)
const cardNumberInput = document.getElementById('card-number');
const cardExpiryInput = document.getElementById('card-expiry');
const cardCvcInput = document.getElementById('card-cvc');
const cardNameInput = document.getElementById('card-name');

// Formatear número de tarjeta
cardNumberInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\s/g, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    e.target.value = formattedValue;
    
    // Validar y detectar tipo de tarjeta
    detectCardType(value);
});

// Formatear fecha de expiración
cardExpiryInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4);
    }
    e.target.value = value;
});

// Solo números en CVC
cardCvcInput.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
});

// Detectar tipo de tarjeta
function detectCardType(number) {
    const cardIcon = document.getElementById('card-icon');
    number = number.replace(/\s/g, '');
    
    if (/^4/.test(number)) {
        cardIcon.textContent = '💳 Visa';
        cardIcon.style.color = '#1434CB';
    } else if (/^5[1-5]/.test(number)) {
        cardIcon.textContent = '💳 Mastercard';
        cardIcon.style.color = '#EB001B';
    } else if (/^3[47]/.test(number)) {
        cardIcon.textContent = '💳 Amex';
        cardIcon.style.color = '#006FCF';
    } else {
        cardIcon.textContent = '💳 Tarjeta';
        cardIcon.style.color = '#666';
    }
}

// Manejar botones de monto predefinido
const amountButtons = document.querySelectorAll('.amount-btn');
const customAmountInput = document.getElementById('custom-amount');

amountButtons.forEach(button => {
    button.addEventListener('click', () => {
        amountButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        const amount = button.getAttribute('data-amount');
        customAmountInput.value = amount;
    });
});

customAmountInput.addEventListener('input', () => {
    amountButtons.forEach(btn => btn.classList.remove('active'));
});

// Validar tarjeta usando algoritmo de Luhn
function validateCardNumber(cardNumber) {
    cardNumber = cardNumber.replace(/\s/g, '');
    
    if (!/^\d+$/.test(cardNumber)) {
        return false;
    }
    
    let sum = 0;
    let isEven = false;
    
    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber[i]);
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return sum % 10 === 0;
}

// Validar fecha de expiración
function validateExpiry(expiry) {
    const [month, year] = expiry.split('/');
    
    if (!month || !year) return false;
    
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;
    
    const cardMonth = parseInt(month);
    const cardYear = parseInt(year);
    
    if (cardMonth < 1 || cardMonth > 12) return false;
    
    if (cardYear < currentYear) return false;
    if (cardYear === currentYear && cardMonth < currentMonth) return false;
    
    return true;
}

// Manejar el envío del formulario
const form = document.getElementById('donation-form');
const submitButton = document.getElementById('submit-button');
const buttonText = document.getElementById('button-text');
const spinner = document.getElementById('spinner');

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Obtener valores
    const email = document.getElementById('email').value;
    const reason = document.getElementById('reason').value;
    const amount = parseFloat(customAmountInput.value);
    const cardNumber = cardNumberInput.value;
    const cardExpiry = cardExpiryInput.value;
    const cardCvc = cardCvcInput.value;
    const cardName = cardNameInput.value;

    // Validaciones
    const errors = [];

    if (!email || !email.includes('@')) {
        errors.push('Por favor ingresa un correo electrónico válido.');
    }

    if (!reason || reason.trim().length < 10) {
        errors.push('Por favor cuéntanos por qué donas (mínimo 10 caracteres).');
    }

    if (!amount || amount <= 0) {
        errors.push('Por favor ingresa un monto válido para donar.');
    }

    if (!validateCardNumber(cardNumber)) {
        errors.push('El número de tarjeta no es válido.');
    }

    if (!validateExpiry(cardExpiry)) {
        errors.push('La fecha de expiración no es válida o la tarjeta está vencida.');
    }

    if (!cardCvc || cardCvc.length < 3) {
        errors.push('El CVV debe tener al menos 3 dígitos.');
    }

    if (!cardName || cardName.trim().length < 3) {
        errors.push('Por favor ingresa el nombre del titular de la tarjeta.');
    }

    // Mostrar errores si existen
    if (errors.length > 0) {
        alert(errors.join('\n'));
        return;
    }

    // Deshabilitar el botón y mostrar spinner
    submitButton.disabled = true;
    buttonText.classList.add('hidden');
    spinner.classList.remove('hidden');

    try {
        // Simular procesamiento de pago
        await processPayment({
            email,
            reason,
            amount,
            cardNumber: cardNumber.slice(-4), // Solo últimos 4 dígitos
            cardName
        });

        // Mostrar mensaje de éxito
        document.getElementById('donation-form').classList.add('hidden');
        const successMessage = document.getElementById('success-message');
        successMessage.classList.remove('hidden');
        
        // Actualizar mensaje con el monto
        const amountDisplay = document.getElementById('amount-display');
        amountDisplay.textContent = `$${amount.toFixed(2)} USD`;

        // Guardar en localStorage (simulando base de datos)
        saveDonation({
            email,
            reason,
            amount,
            date: new Date().toISOString(),
            cardLast4: cardNumber.slice(-4)
        });

        // Limpiar formulario
        form.reset();
        amountButtons.forEach(btn => btn.classList.remove('active'));

    } catch (error) {
        console.error('Error al procesar la donación:', error);
        alert('Hubo un error al procesar tu donación. Por favor intenta nuevamente.');
    } finally {
        // Rehabilitar el botón
        submitButton.disabled = false;
        buttonText.classList.remove('hidden');
        spinner.classList.add('hidden');
    }
});

// Simular procesamiento de pago (sin API externa)
async function processPayment(data) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simular éxito del 95% de las veces
            if (Math.random() > 0.05) {
                console.log('✅ Pago procesado exitosamente:', data);
                resolve({ 
                    success: true, 
                    transactionId: 'TXN-' + Date.now(),
                    message: 'Donación procesada exitosamente'
                });
            } else {
                reject(new Error('Error al procesar el pago'));
            }
        }, 2000); // Simular delay de red
    });
}

// Guardar donación en localStorage
function saveDonation(donation) {
    const donations = JSON.parse(localStorage.getItem('donations') || '[]');
    donations.push(donation);
    localStorage.setItem('donations', JSON.stringify(donations));
    console.log('💾 Donación guardada:', donation);
}

// Función para ver todas las donaciones (útil para debugging)
function viewDonations() {
    const donations = JSON.parse(localStorage.getItem('donations') || '[]');
    console.table(donations);
    return donations;
}

// Hacer disponible en consola
window.viewDonations = viewDonations;
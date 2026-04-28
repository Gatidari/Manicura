const services = {
    bases: [
        { id: 'semi', name: 'Semipermanente', price: 7, priceUSD: 7 },
        { id: 'jelly', name: 'Jelly', price: 12, priceUSD: 12 },
        { id: 'gel', name: 'Uñas en Gel', price: 12, priceUSD: 12 },
        { id: 'hibridas', name: 'Uñas Híbridas', price: 15, priceUSD: 15 },
        { id: 'acri-c', name: 'Acrílicas Cortas', price: 12, priceUSD: 12 },
        { id: 'acri-m', name: 'Acrílicas Medianas', price: 15, priceUSD: 15 },
        { id: 'acri-l', name: 'Acrílicas Largas', price: 18, priceUSD: 18 }
    ],
    piedrerias: [
        { id: 'p-med', name: 'Piedras medianas / Diseños simples', price: 1, priceUSD: 0.5 },
        { id: 'p-all', name: 'Piedrerías en todas las uñas', price: 5, priceUSD: 4 }
    ],
    ojoDeGato: [
        { id: 'cat10', name: 'Ojo de Gato', price: 2, priceUSD: 1 }
    ],
    especiales: [
        { id: 'aurora', name: 'Aurora / Holo / Unicornio', price: 1, priceUSD: 0.5 },
        { id: 'cromo', name: 'Cromo / Espejo', price: 1, priceUSD: 0.5 },
        { id: 'sugar', name: 'Sugar / Arena', price: 1, priceUSD: 0.5 },
        { id: 'encap', name: 'Encapsulados', price: 2, priceUSD: 1 },
        { id: 'baby', name: 'Baby Boomer', price: 1, priceUSD: 0.5 }
    ],
    disenos: [
        { id: 'mano', name: 'Diseño a mano alzada (por uña)', price: 2, priceUSD: 2, hasQuantity: true },
    ],
    largoForma: [
        { id: 'forma', name: 'Forma especial (Stiletto, Coffin)', price: 1.5, priceUSD: 1 },
        { id: 'xl', name: 'Largo XL', price: 5, priceUSD: 4 }
    ],
    extras: [
        { id: 'relieve', name: 'Relieve', price: 1, priceUSD: 0.5, hasQuantity: true },
        { id: 'escultura', name: 'Escultura', price: 5, priceUSD: 4 },
        { id: 'dijes', name: 'Dijes (por uña)', price: 1, priceUSD: 0.5, hasQuantity: true },
        { id: 'retiro', name: 'Retiro', price: 2, priceUSD: 1 },
        { id: 'reparacion', name: 'Reparación de uña', price: 1, priceUSD: 0.5, hasQuantity: true }
    ]
};

let currentCurrency = 'USD';
let selectedServices = {}; // Ahora es un objeto: { id: cantidad }
let exchangeRate = 60.00; // Tasa base inicial realista

const images = Array.from({ length: 16 }, (_, i) => `Imagenes/Imagen (${i + 1}).jpeg`);

async function fetchBCVRate() {
    try {
        const [resUSD, resEUR] = await Promise.all([
            fetch('https://ve.dolarapi.com/v1/dolares/oficial'),
            fetch('https://ve.dolarapi.com/v1/euros/oficial')
        ]);

        const dataUSD = await resUSD.json();
        const dataEUR = await resEUR.json();

        if (dataUSD.promedio && dataEUR.promedio) {
            exchangeRate = (dataUSD.promedio + dataEUR.promedio) / 2;
            console.log(`Tasa calculada (Promedio USD/EUR BCV): ${exchangeRate.toFixed(2)}`);
            updateTotal();
            renderServices();
        }
    } catch (error) {
        console.error("Error obteniendo tasas BCV:", error);
    }
}

function init() {
    fetchBCVRate();
    renderServices();
    renderVerticalSlider();
    setupEventListeners();
    updateTotal();
    startHeroRotation();
}

function renderServices() {
    const container = document.getElementById('services-container');
    container.innerHTML = '';

    for (const [category, items] of Object.entries(services)) {
        const section = document.createElement('div');
        section.className = 'card fade-in';
        section.innerHTML = `<h2 class="section-title">${formatCategoryName(category)}</h2>`;

        const grid = document.createElement('div');
        grid.className = 'services-grid';

        items.forEach(item => {
            const qty = selectedServices[item.id] || 0;
            const div = document.createElement('div');
            div.className = `service-item ${qty > 0 ? 'selected' : ''}`;

            let controlUI = '';
            if (item.hasQuantity) {
                controlUI = `
                    <div class="quantity-controls" onclick="event.stopPropagation()">
                        <button class="qty-btn" onclick="updateQty('${item.id}', -1)">-</button>
                        <span class="qty-val">${qty}</span>
                        <button class="qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
                    </div>
                `;
            }

            const displayPrice = currentCurrency === 'USD' ? (item.priceUSD || item.price) : item.price;

            div.innerHTML = `
                <div class="service-info">
                    <h4>${item.name}</h4>
                </div>
                <div class="service-actions">
                    ${controlUI}
                    <div class="service-price">${formatPrice(displayPrice)}</div>
                </div>
            `;

            if (!item.hasQuantity) {
                div.onclick = () => toggleService(item.id);
            }
            grid.appendChild(div);
        });

        section.appendChild(grid);
        container.appendChild(section);
    }
}

function updateQty(id, delta) {
    const current = selectedServices[id] || 0;
    const next = Math.max(0, current + delta);
    if (next === 0) delete selectedServices[id];
    else selectedServices[id] = next;
    renderServices();
    updateTotal();
}

function toggleService(id) {
    if (selectedServices[id]) delete selectedServices[id];
    else selectedServices[id] = 1;
    renderServices();
    updateTotal();
}

function formatCategoryName(cat) {
    const names = { bases: 'Tipo de Uñas', piedrerias: 'Piedrerías', ojoDeGato: 'Efecto Ojo de Gato', especiales: 'Efectos Especiales', disenos: 'Diseños', largoForma: 'Largo y Forma', extras: 'Extras' };
    return names[cat] || cat;
}

function formatPrice(priceUSD) {
    if (currentCurrency === 'USD') return `${priceUSD}$`;
    const priceVES = (priceUSD * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${priceVES} Bs.`;
}

function updateTotal() {
    let totalRef = 0;
    let totalCash = 0;
    for (const id in selectedServices) {
        const qty = selectedServices[id];
        for (const cat in services) {
            const item = services[cat].find(i => i.id === id);
            if (item) {
                totalRef += (item.price * qty);
                totalCash += ((item.priceUSD || item.price) * qty);
            }
        }
    }
    const finalTotal = currentCurrency === 'USD' ? totalCash : totalRef;
    document.getElementById('total-amount').textContent = formatPrice(finalTotal);
    updateWhatsAppLink(totalRef, totalCash);
}

function updateWhatsAppLink(totalRef, totalCash) {
    const btn = document.getElementById('reserve-btn');
    let text = `¡Hola Dariana! 💖 Me encantaría agendar una cita. He usado tu calculadora y este es mi presupuesto estimado:\n\n`;

    for (const id in selectedServices) {
        const qty = selectedServices[id];
        for (const cat in services) {
            const item = services[cat].find(i => i.id === id);
            if (item) {
                const qtyText = qty > 1 ? ` (x${qty})` : '';
                const itemPriceRef = item.price * qty;
                const itemPriceCash = (item.priceUSD || item.price) * qty;

                if (currentCurrency === 'USD') {
                    text += `- *${item.name}*${qtyText} (${itemPriceCash}$)\n`;
                } else {
                    const priceVES = (itemPriceRef * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2 });
                    text += `- *${item.name}*${qtyText} (${priceVES} Bs.)\n`;
                }
            }
        }
    }

    const totalVES = (totalRef * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2 });

    text += `\n*TOTAL ESTIMADO:*\n`;
    text += `💰 Pago en Efectivo: *${totalCash}$*\n`;
    text += `🏦 Pago en Bolívares: *${totalVES} Bs.*\n\n`;
    text += `Quedo atenta a tu confirmación para coordinar el día y la hora. ¡Muchas gracias! 😊`;

    btn.href = `https://wa.me/584241803912?text=${encodeURIComponent(text)}`;
}

function setupEventListeners() {
    document.getElementById('btn-usd').onclick = () => switchCurrency('USD');
    document.getElementById('btn-ves').onclick = () => switchCurrency('VES');
}

function switchCurrency(currency) {
    currentCurrency = currency;
    document.getElementById('btn-usd').classList.toggle('active', currency === 'USD');
    document.getElementById('btn-ves').classList.toggle('active', currency === 'VES');
    renderServices();
    updateTotal();
}

function renderVerticalSlider() {
    const track = document.getElementById('slider-track');
    const allImages = [...images, ...images];
    allImages.forEach(src => {
        const slide = document.createElement('div');
        slide.className = 'vertical-slide';
        slide.innerHTML = `<img src="${src}" alt="Trabajo">`;
        track.appendChild(slide);
    });
}

function startHeroRotation() {
    const heroBg = document.getElementById('hero-bg');
    let index = 0;
    setInterval(() => {
        index = (index + 1) % images.length;
        heroBg.style.backgroundImage = `url('${images[index]}')`;
    }, 5000);
    heroBg.style.backgroundImage = `url('${images[0]}')`;
}

window.onload = init;

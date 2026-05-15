```javascript
// ===============================
// SheGuide Emergency Guides JS
// OFFLINE READY
// ===============================

// ==================== ALL EMERGENCY GUIDES ====================
const emergencyGuides = [
    {
        id: 'cpr',
        icon: '❤️',
        title: 'CPR - Cardiopulmonary Resuscitation',
        description: 'How to perform CPR on adults during emergencies.',
        warning: 'Call emergency services immediately before starting CPR.',
        steps: [
            'Check if the person is responsive.',
            'Call emergency services or ask someone nearby to call.',
            'Place the person on a flat surface.',
            'Put both hands in the center of the chest.',
            'Push hard and fast at 100-120 compressions per minute.',
            'Allow the chest to fully rise between compressions.',
            'Continue until help arrives.'
        ]
    },

    {
        id: 'fire-extinguisher',
        icon: '🧯',
        title: 'How to Use a Fire Extinguisher',
        description: 'Remember PASS - Pull, Aim, Squeeze, Sweep.',
        warning: 'Only fight small fires. Evacuate immediately if unsafe.',
        steps: [
            'Pull the safety pin.',
            'Aim at the base of the fire.',
            'Squeeze the handle slowly.',
            'Sweep side to side until fire is out.'
        ]
    },

    {
        id: 'change-tire',
        icon: '🛞',
        title: 'How to Change a Flat Tire',
        description: 'Step-by-step guide to safely changing a tire alone.',
        warning: 'Never change a tire close to moving traffic.',
        steps: [
            'Park on flat ground and turn on hazard lights.',
            'Apply the parking brake.',
            'Place wheel wedges behind the tires.',
            'Loosen the lug nuts slightly before lifting the car.',
            'Position the jack correctly under the car.',
            'Raise the car until the tire lifts off the ground.',
            'Remove the lug nuts completely.',
            'Take off the flat tire.',
            'Mount the spare tire.',
            'Hand-tighten the lug nuts.',
            'Lower the car slowly.',
            'Fully tighten the lug nuts in a star pattern.'
        ]
    },

    {
        id: 'dead-battery',
        icon: '🔋',
        title: 'How to Jump Start a Car',
        description: 'Safely restart a car with a dead battery.',
        warning: 'Never let the jumper cable clamps touch each other.',
        steps: [
            'Park both cars close together.',
            'Turn off both vehicles.',
            'Connect red clamp to dead battery positive terminal.',
            'Connect other red clamp to working battery positive terminal.',
            'Connect black clamp to working battery negative terminal.',
            'Attach final black clamp to unpainted metal surface.',
            'Start the working car.',
            'Start the dead car after a few minutes.',
            'Remove cables in reverse order.'
        ]
    },

    {
        id: 'pepper-spray',
        icon: '🛡️',
        title: 'Personal Safety Tips',
        description: 'Basic personal safety when alone.',
        warning: 'Your priority is escaping safely.',
        steps: [
            'Stay aware of your surroundings.',
            'Avoid isolated dark areas.',
            'Keep your phone charged.',
            'Trust your instincts.',
            'Make noise if threatened.',
            'Run toward populated areas.',
            'Call emergency services immediately.'
        ]
    },

    {
        id: 'gas-leak',
        icon: '🔥',
        title: 'Gas Leak Safety',
        description: 'What to do during a suspected gas leak.',
        warning: 'Do NOT switch electrical devices on or off.',
        steps: [
            'Open windows immediately.',
            'Do not light matches or flames.',
            'Turn off gas supply if safe.',
            'Leave the building immediately.',
            'Call emergency services outside.'
        ]
    },

    {
        id: 'power-outage',
        icon: '💡',
        title: 'Power Outage Survival',
        description: 'Stay safe during blackouts.',
        warning: 'Avoid candles near curtains or flammable items.',
        steps: [
            'Use flashlights instead of candles when possible.',
            'Unplug sensitive electronics.',
            'Keep refrigerator closed.',
            'Charge phones using power banks.',
            'Stay informed through radio or mobile updates.'
        ]
    },

    {
        id: 'home-intruder',
        icon: '🚪',
        title: 'Home Intruder Safety',
        description: 'What to do if someone breaks into your home.',
        warning: 'Do NOT confront the intruder unless absolutely necessary.',
        steps: [
            'Lock yourself inside a secure room.',
            'Call police immediately.',
            'Stay quiet and hidden.',
            'Turn lights off if safe.',
            'Use furniture to block doors if needed.',
            'Wait until police confirm safety.'
        ]
    },

    {
        id: 'burns',
        icon: '🔥',
        title: 'Burn Treatment',
        description: 'Basic first aid for burns.',
        warning: 'Seek emergency care for severe burns.',
        steps: [
            'Cool the burn under running water for 20 minutes.',
            'Remove tight items carefully.',
            'Do NOT apply butter or oil.',
            'Cover loosely with clean cloth or sterile dressing.',
            'Seek medical help if severe.'
        ]
    },

    {
        id: 'bleeding',
        icon: '🩹',
        title: 'Severe Bleeding First Aid',
        description: 'How to stop heavy bleeding.',
        warning: 'Heavy bleeding can become life-threatening quickly.',
        steps: [
            'Apply direct pressure immediately.',
            'Use clean cloth or bandage.',
            'Raise injured area if possible.',
            'Keep pressure constant.',
            'Call emergency services.'
        ]
    }
];

// ==================== RENDER GUIDES ====================
function renderGuides() {
    const grid = document.getElementById('guidesGrid');

    if (!grid) return;

    grid.innerHTML = '';

    emergencyGuides.forEach(guide => {
        const card = document.createElement('div');

        card.className = 'guide-card';

        card.innerHTML = `
            <span class="guide-icon">${guide.icon}</span>
            <div class="guide-title">${guide.title}</div>
            <div class="guide-desc">${guide.description}</div>
        `;

        card.addEventListener('click', () => openGuide(guide));

        grid.appendChild(card);
    });
}

// ==================== OPEN GUIDE ====================
function openGuide(guide) {

    const overlay = document.getElementById('modalOverlay');
    const inner = document.getElementById('modalInner');

    let stepsHTML = '';

    guide.steps.forEach((step, index) => {
        stepsHTML += `
            <li class="step-item">
                <span class="step-number">${index + 1}</span>
                <span class="step-text">${step}</span>
            </li>
        `;
    });

    inner.innerHTML = `
        <div class="modal-icon">${guide.icon}</div>

        <div class="modal-title">
            ${guide.title}
        </div>

        <div class="warning-box">
            <div class="warning-icon">⚠️</div>
            <div class="warning-text">
                ${guide.warning}
            </div>
        </div>

        <ol class="step-list">
            ${stepsHTML}
        </ol>
    `;

    overlay.classList.add('active');

    document.body.style.overflow = 'hidden';
}

// ==================== CLOSE MODAL ====================
function closeModal(event) {

    const overlay = document.getElementById('modalOverlay');

    if (event && event.target !== overlay) return;

    overlay.classList.remove('active');

    document.body.style.overflow = '';
}

// ==================== ESC KEY CLOSE ====================
document.addEventListener('keydown', function(e) {

    if (e.key === 'Escape') {

        document.getElementById('modalOverlay')
            .classList.remove('active');

        document.body.style.overflow = '';
    }
});

// ==================== SAVE CONTACTS ====================
function saveContactsToPhone() {

    const contacts = [
        { name: 'Zimbabwe Police', number: '999' },
        { name: 'Zimbabwe Ambulance', number: '994' },
        { name: 'Zimbabwe Fire Brigade', number: '993' },
        { name: 'Musasa Project GBV', number: '08080131' },
        { name: 'Childline Zimbabwe', number: '116' },
        { name: 'Women Lawyers Association', number: '+263242762208' },
        { name: 'Adult Rape Clinic', number: '+263242252658' },
        { name: 'Parirenyatwa Hospital', number: '+263242701621' },
        { name: 'Harare Central Hospital', number: '+263242702431' },
        { name: 'Friendship Bench', number: '+263782900100' },
        { name: 'Lifeline Zimbabwe', number: '+263242252658' }
    ];

    let vcard = '';

    contacts.forEach(contact => {

        vcard += 'BEGIN:VCARD\n';
        vcard += 'VERSION:3.0\n';
        vcard += `FN:SheGuide - ${contact.name}\n`;
        vcard += `TEL;TYPE=CELL:${contact.number}\n`;
        vcard += 'END:VCARD\n';
    });

    const blob = new Blob([vcard], { type: 'text/vcard' });

    const url = window.URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;
    a.download = 'SheGuide_Emergency_Contacts.vcf';

    document.body.appendChild(a);

    a.click();

    window.URL.revokeObjectURL(url);

    a.remove();

    alert('✅ Emergency contacts downloaded successfully!');
}

// ==================== OFFLINE CACHE ====================
function cacheForOffline() {

    try {

        localStorage.setItem(
            'sheguide_emergency_guides',
            JSON.stringify(emergencyGuides)
        );

        console.log('✅ Guides cached for offline use');

    } catch (e) {

        console.log('⚠️ Offline caching failed');
    }
}

// ==================== INIT ====================
window.onload = function() {

    renderGuides();

    cacheForOffline();

    console.log('🆘 SheGuide Emergency Guides Ready');
};
```


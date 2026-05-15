// SheGuide Legal Module - Dark Theme
let userCountry = null;
let userCity = null;
let lastAnalysis = null;

// ==================== LOCATION DETECTION ====================
async function detectLocation() {
    const badge = document.getElementById('locationBadge');
    try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        userCountry = data.country_name || 'Zimbabwe';
        userCity = data.city || 'Harare';
    } catch(e) {
        userCountry = 'Zimbabwe';
        userCity = 'Harare';
    }
    badge.innerHTML = `<div class="pulse"></div><span>📍 ${userCity}, ${userCountry}</span>`;
}

// ==================== QUICK EXIT ====================
function quickExit() {
    document.getElementById('userInput').value = '';
    document.getElementById('chatContainer').innerHTML = '';
    window.location.replace('https://weather.com');
}

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') quickExit();
});

// ==================== CATEGORY SELECTION ====================
function selectCategory(category) {
    document.querySelectorAll('.category-card').forEach(c => c.classList.remove('selected'));
    event.target.closest('.category-card').classList.add('selected');
    
    const prompts = {
        'Domestic Violence': 'I am experiencing violence at home. I need help.',
        'Workplace Rights': 'I was unfairly dismissed from my job.',
        'Harassment': 'Someone is harassing me and I feel unsafe.',
        'Family Law': 'I need information about divorce and child custody.',
        'Property Disputes': 'Someone is trying to take my property.',
        'Accidents & Insurance': 'Someone hit my car and is demanding money from me.'
    };
    document.getElementById('userInput').value = prompts[category] || '';
}

// ==================== GET LEGAL ADVICE ====================
async function getLegalAdvice() {
    const userInput = document.getElementById('userInput').value.trim();
    if (!userInput) { alert('Please describe your situation ⚖️'); return; }
    
    addMessage(userInput, 'user');
    const thinkingMsg = addMessage('⚖️ Analyzing your situation and checking local laws...', 'ai', 'thinking');
    
    try {
        const response = await fetch('http://localhost:5050/legal-advice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                situation: userInput,
                country: userCountry,
                city: userCity
            })
        });
        
        const data = await response.json();
        if (document.getElementById('thinking')) document.getElementById('thinking').remove();
        
        addMessage(formatResponse(data), 'ai');
        lastAnalysis = { ...data, userSituation: userInput, location: `${userCity}, ${userCountry}` };
        document.getElementById('downloadBtn').style.display = 'inline-block';
        document.getElementById('userInput').value = '';
        
    } catch(e) {
        if (document.getElementById('thinking')) document.getElementById('thinking').remove();
        addMessage('❌ Connection error. Is the Python server running?<br><br>Run: <code>python3 legal_module.py</code>', 'ai');
    }
}

function formatResponse(data) {
    let html = '<strong>⚖️ SheGuide Analysis:</strong><br><br>';
    
    // Emergency alert
    if (data.urgency_level === 'emergency') {
        html += '<div class="emergency-alert">';
        html += '🚨 <strong>URGENT - Take Immediate Action!</strong><br>';
        html += (data.immediate_action || 'Contact emergency services now.') + '</div><br>';
    }
    
    // Urgency badge
    const colors = {
        'low': 'color:#4CAF50;',
        'medium': 'color:#FFB74D;',
        'high': 'color:#FF5252;',
        'emergency': 'color:#FF0000;'
    };
    html += `<span style="font-weight:bold;${colors[data.urgency_level] || ''}">⚠️ Urgency: ${(data.urgency_level || 'medium').toUpperCase()}</span><br><br>`;
    
    // Applicable laws
    if (data.applicable_laws) {
        html += `<div class="law-reference"><strong>📜 Laws in ${userCountry}:</strong><br>${data.applicable_laws}</div><br>`;
    }
    
    // Rights explanation
    if (data.rights_explanation) {
        html += '<strong>✊ Your Rights:</strong><br>' + data.rights_explanation + '<br><br>';
    }
    
    // Steps to take - FIXED PARSING
    if (data.steps_to_take) {
        html += '<strong>✅ Recommended Steps:</strong><br>';
        let steps = data.steps_to_take;
        
        // Handle different formats from database
        if (typeof steps === 'string') {
            try { 
                steps = JSON.parse(steps); 
            } catch(e) { 
                steps = [steps]; 
            }
        }
        
        if (Array.isArray(steps) && steps.length > 0) {
            steps.forEach((step, i) => { 
                html += (i+1) + '. ' + step + '<br>'; 
            });
        } else {
            html += 'Consult with a legal professional for guidance.<br>';
        }
        html += '<br>';
    }
    
    // Hotlines
    if (data.hotlines) {
        html += '<div style="background:rgba(255,209,102,0.1);padding:12px;border-radius:10px;margin:10px 0;">';
        html += '📞 <strong>Helplines:</strong><br>';
        html += `<span class="hotline-number">${data.hotlines}</span></div><br>`;
    }
    
    // Reporting body
    if (data.reporting_body) {
        html += '<strong>🏛️ Where to Report:</strong><br>' + data.reporting_body + '<br><br>';
    }
    
    html += '<em style="color:#b8b8c7;">⚖️ This is legal information, not legal advice. Consult a lawyer.</em>';
    return html;
}

function addMessage(text, sender, id) {
    const container = document.getElementById('chatContainer');
    const div = document.createElement('div');
    div.className = 'message';
    if (id) div.id = id;
    const content = document.createElement('div');
    content.className = sender === 'user' ? 'user-message' : 'ai-message';
    content.innerHTML = text.replace(/\n/g, '<br>');
    div.appendChild(content);
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return div;
}

// ==================== DOWNLOAD PDF ====================
async function downloadLegalBrief() {
    if (!lastAnalysis) { alert('No analysis yet!'); return; }
    
    try {
        const response = await fetch('http://localhost:5050/download-legal-brief', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(lastAnalysis)
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'SheGuide_Legal_Brief.pdf';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
            addMessage('📄 Legal brief downloaded! Take it to your lawyer consultation.', 'ai');
        } else {
            addMessage('❌ Could not generate PDF. Please try again.', 'ai');
        }
    } catch(e) {
        addMessage('❌ Connection error. Is the Python server running?', 'ai');
        console.error('Download error:', e);
    }
}

// Enter key handler
document.getElementById('userInput').addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) { 
        e.preventDefault(); 
        getLegalAdvice(); 
    }
});

// Initialize
window.onload = detectLocation;

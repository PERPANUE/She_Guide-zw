// SheGuide Medical Module - Frontend Logic
let lastAnalysis = null;

// Quick Exit Function
function quickExit() {
    window.location.replace('https://weather.com');
    if (window.history && window.history.replaceState) {
        window.history.replaceState({}, '', 'https://weather.com');
    }
}

// ESC key for quick exit
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
        quickExit();
    }
});

// Quick question click
function askQuestion(question) {
    document.getElementById('userInput').value = question;
    analyzeSymptoms();
}

// Analyze symptoms
async function analyzeSymptoms() {
    const userInput = document.getElementById('userInput').value.trim();
    const chatContainer = document.getElementById('chatContainer');
    
    if (!userInput) {
        alert('Please describe your symptoms first 💕');
        return;
    }
    
    // Show user message
    addMessage(userInput, 'user');
    
    // Show thinking indicator
    const thinkingMsg = addMessage('🔍 Matching your symptoms...', 'bot', 'thinking');
    
    try {
        const response = await fetch('http://localhost:5000/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ symptoms: userInput })
        });
        
        const data = await response.json();
        
        // Remove thinking message
        if (document.getElementById('thinking')) {
            document.getElementById('thinking').remove();
        }
        
        // Format and show results
        const formattedResponse = formatResponse(data);
        addMessage(formattedResponse, 'bot');
        
        // Store for PDF download
        lastAnalysis = data;
        document.getElementById('downloadBtn').style.display = 'inline-block';
        
        // Clear input
        document.getElementById('userInput').value = '';
        
    } catch (error) {
        if (document.getElementById('thinking')) {
            document.getElementById('thinking').remove();
        }
        addMessage('❌ Connection error. Is the Python server running?<br><br>Run: <b>python3 medical_module.py</b>', 'bot');
        console.error('Error:', error);
    }
}

// Format the database response into nice HTML
function formatResponse(data) {
    let html = '<strong>🌸 SheGuide Analysis:</strong><br><br>';
    
    // Emergency alert
    if (data.urgency_level === 'emergency') {
        html += '<div style="background:#FF5252;color:white;padding:15px;border-radius:10px;margin:10px 0;">';
        html += '🚨 <strong>EMERGENCY - Seek Immediate Medical Attention!</strong><br>';
        if (data.red_flags && data.red_flags.length > 0) {
            html += '<strong>' + data.red_flags[0].immediate_action + '</strong>';
        }
        html += '</div><br>';
    }
    
    // Urgency badge
    const urgencyColors = {
        'low': 'background:#E0F5EB;color:#2E7D32;',
        'medium': 'background:#FFF3E0;color:#E65100;',
        'high': 'background:#FCE4EC;color:#C62828;',
        'emergency': 'background:#FF5252;color:white;'
    };
    html += '<span style="padding:8px 15px;border-radius:15px;font-weight:bold;' + 
            (urgencyColors[data.urgency_level] || '') + '">';
    html += '⚠️ Urgency: ' + data.urgency_level.toUpperCase() + '</span><br><br>';
    
    // Matched symptoms
    if (data.matched_symptoms && data.matched_symptoms.length > 0) {
        html += '<strong>📋 Symptoms Detected:</strong><br>';
        data.matched_symptoms.forEach(function(s) {
            html += '• ' + (typeof s === 'string' ? s : s.name) + '<br>';
        });
        html += '<br>';
    }
    
    // Possible conditions
    if (data.possible_conditions && data.possible_conditions.length > 0) {
        html += '<strong>🏥 Possible Conditions:</strong><br>';
        data.possible_conditions.forEach(function(c, i) {
            var cond = c.condition;
            html += '<strong>' + (i+1) + '. ' + cond.name + '</strong> ';
            html += '<span style="color:#6A0DAD;">(' + c.confidence + '% match)</span><br>';
            html += '<span style="font-size:0.9em;color:#666;">' + cond.description + '</span><br>';
            if (c.matched_symptoms) {
                html += '<span style="font-size:0.8em;">Matched symptoms: ' + c.matched_symptoms.join(', ') + '</span><br>';
            }
            html += '<br>';
        });
    }
    
    // Recommendations
    if (data.recommendations && data.recommendations.length > 0) {
        html += '<strong>💡 Recommendations:</strong><br>';
        data.recommendations.forEach(function(rec) {
            var icon = '✅';
            if (rec.recommendation_type === 'emergency') icon = '🚨';
            else if (rec.recommendation_type === 'when_to_see_doctor') icon = '👩‍⚕️';
            html += icon + ' ' + rec.recommendation_text;
            if (rec.for_condition) {
                html += ' <span style="font-size:0.8em;color:#999;">(' + rec.for_condition + ')</span>';
            }
            html += '<br>';
        });
        html += '<br>';
    }
    
    // Message
    if (data.message) {
        html += '<em>' + data.message + '</em><br>';
    }
    
    // Disclaimer
    html += '<br><em style="color:#999;">⚕️ Database match only - not a medical diagnosis. Always consult a healthcare professional.</em>';
    
    return html;
}

// Add message to chat
function addMessage(text, sender, id) {
    var chatContainer = document.getElementById('chatContainer');
    var messageDiv = document.createElement('div');
    messageDiv.className = 'message';
    
    if (id) {
        messageDiv.id = id;
    }
    
    var contentDiv = document.createElement('div');
    contentDiv.className = sender === 'user' ? 'user-message' : 'bot-message';
    contentDiv.innerHTML = text.replace(/\n/g, '<br>');
    
    messageDiv.appendChild(contentDiv);
    chatContainer.appendChild(messageDiv);
    
    // Scroll to bottom
    chatContainer.scrollTop = chatContainer.scrollHeight;
    
    return messageDiv;
}

// Download PDF Report
async function downloadReport() {
    if (!lastAnalysis) {
        alert('No analysis to download yet!');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:5000/download-report', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(lastAnalysis)
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'SheGuide_Medical_Report.pdf';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
            
            addMessage('📥 Medical report downloaded! Take it to your doctor.', 'bot');
        }
    } catch (error) {
        addMessage('❌ Could not generate PDF. Please try again.', 'bot');
    }
}

// Handle Enter key
document.getElementById('userInput').addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        analyzeSymptoms();
    }
});
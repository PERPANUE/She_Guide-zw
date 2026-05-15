

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from supabase import create_client
from fpdf import FPDF
from datetime import datetime
import json
import os

app = Flask(__name__)
CORS(app)

# ==================== CONFIGURATION ====================
SUPABASE_URL = "https://ivoyqmtcbicpzkkgkhfj.supabase.co"
SUPABASE_KEY = "sb_publishable_jJYz-9jG8nS21LQxt3cufQ_tjqFcro7"

print("🔌 Connecting to Supabase...")
try:
    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    # Simple test
    test = supabase.table('symptoms').select('*').limit(1).execute()
    print(f"✅ Connected! Database is ready!")
except Exception as e:
    print(f"❌ Connection failed: {e}")
    exit(1)

# ==================== SYMPTOM MATCHING ENGINE ====================
def find_symptoms_in_text(user_text):
    """Extract symptoms from user's description"""
    result = supabase.table('symptoms').select('*').execute()
    all_symptoms = result.data
    
    user_text_lower = user_text.lower()
    found_symptoms = []
    
    for symptom in all_symptoms:
        if symptom['name'].lower() in user_text_lower:
            found_symptoms.append(symptom)
    
    return found_symptoms

def find_conditions_for_symptoms(found_symptoms):
    """Match symptoms to conditions"""
    if not found_symptoms:
        return []
    
    condition_scores = {}
    
    for symptom in found_symptoms:
        result = supabase.table('symptom_condition_mapping') \
            .select('*, conditions(*)') \
            .eq('symptom_id', symptom['id']) \
            .execute()
        
        for mapping in result.data:
            if not mapping.get('conditions'):
                continue
            
            condition = mapping['conditions']
            condition_id = condition['id']
            probability = mapping['probability']
            is_key = mapping['is_key_symptom']
            
            if condition_id not in condition_scores:
                condition_scores[condition_id] = {
                    'condition': condition,
                    'total_score': 0,
                    'key_matches': 0,
                    'matched_symptoms': []
                }
            
            weight = 2.0 if is_key else 1.0
            condition_scores[condition_id]['total_score'] += probability * weight
            if is_key:
                condition_scores[condition_id]['key_matches'] += 1
            condition_scores[condition_id]['matched_symptoms'].append(symptom['name'])
    
    results = []
    for cid, data in condition_scores.items():
        confidence = min(95, data['total_score'] / len(data['matched_symptoms']))
        results.append({
            'condition': data['condition'],
            'confidence': round(confidence, 1),
            'key_matches': data['key_matches'],
            'matched_symptoms': data['matched_symptoms']
        })
    
    results.sort(key=lambda x: (x['key_matches'], x['confidence']), reverse=True)
    return results[:5]

def get_recommendations(conditions):
    """Get recommendations"""
    all_recs = []
    for c in conditions[:3]:
        result = supabase.table('recommendations') \
            .select('*') \
            .eq('condition_id', c['condition']['id']) \
            .execute()
        for rec in result.data:
            rec['for_condition'] = c['condition']['name']
            all_recs.append(rec)
    
    seen = set()
    unique = []
    for rec in all_recs:
        if rec['recommendation_text'] not in seen:
            seen.add(rec['recommendation_text'])
            unique.append(rec)
    return unique

def check_emergency(user_text):
    """Check for red flags"""
    result = supabase.table('red_flags').select('*').execute()
    user_text_lower = user_text.lower()
    found = []
    
    for flag in result.data:
        keywords = flag['symptom_name'].lower().split()
        if any(word in user_text_lower for word in keywords):
            found.append(flag)
    return found

def analyze_symptoms(user_text):
    """Complete analysis"""
    print(f"🔍 Analyzing: '{user_text[:80]}...'")
    
    # Check emergencies
    emergencies = check_emergency(user_text)
    if emergencies:
        print(f"🚨 EMERGENCY: {emergencies[0]['symptom_name']}")
        return {
            'urgency_level': 'emergency',
            'red_flags': emergencies,
            'possible_conditions': [],
            'recommendations': [{
                'recommendation_type': 'emergency',
                'recommendation_text': emergencies[0]['immediate_action']
            }],
            'matched_symptoms': [],
            'message': '⚠️ EMERGENCY! Seek immediate medical attention!'
        }
    
    # Find symptoms
    found = find_symptoms_in_text(user_text)
    print(f"📋 Found {len(found)} symptom(s)")
    
    if not found:
        return {
            'urgency_level': 'low',
            'possible_conditions': [],
            'recommendations': [
                {'recommendation_text': 'Describe symptoms in more detail'},
                {'recommendation_text': 'Include specific terms like "cramps", "headache", "fatigue"'}
            ],
            'matched_symptoms': [],
            'message': 'No specific symptoms identified. Please be more detailed.'
        }
    
    # Match conditions
    conditions = find_conditions_for_symptoms(found)
    print(f"🏥 Matched {len(conditions)} condition(s)")
    
    if not conditions:
        return {
            'urgency_level': 'low',
            'possible_conditions': [],
            'recommendations': [
                {'recommendation_text': 'Monitor symptoms and consult doctor if concerned'}
            ],
            'matched_symptoms': [s['name'] for s in found],
            'message': 'No strong matches found for your symptoms.'
        }
    
    # Get recommendations
    recs = get_recommendations(conditions)
    
    # Determine urgency
    urgency = conditions[0]['condition'].get('urgency_level', 'low')
    for c in conditions:
        if c['condition'].get('urgency_level') == 'emergency':
            urgency = 'emergency'
            break
        elif c['condition'].get('urgency_level') == 'high' and urgency != 'emergency':
            urgency = 'high'
    
    return {
        'urgency_level': urgency,
        'matched_symptoms': [s['name'] for s in found],
        'possible_conditions': conditions,
        'recommendations': recs,
        'message': f'Found {len(conditions)} possible condition(s)',
        'disclaimer': 'Database match only - not a medical diagnosis.'
    }

# ==================== PDF GENERATION ====================
class MedicalPDF(FPDF):
    def header(self):
        self.set_fill_color(255, 182, 193)
        self.set_text_color(106, 13, 173)
        self.set_font('Helvetica', 'B', 18)
        self.cell(0, 12, '🌸 SheGuide Medical Report', 0, 1, 'C', True)
        self.ln(5)
    
    def footer(self):
        self.set_y(-15)
        self.set_font('Helvetica', 'I', 7)
        self.set_text_color(128)
        self.cell(0, 10, f'Page {self.page_no()}/{{nb}} | {datetime.now().strftime("%B %d, %Y")}', 0, 0, 'C')

def generate_pdf(analysis):
    pdf = MedicalPDF()
    pdf.alias_nb_pages()
    pdf.add_page()
    
    urgency = analysis.get('urgency_level', 'low').upper()
    pdf.set_font('Helvetica', 'B', 14)
    if urgency == 'EMERGENCY':
        pdf.set_fill_color(255, 0, 0)
        pdf.set_text_color(255, 255, 255)
    elif urgency == 'HIGH':
        pdf.set_fill_color(255, 152, 0)
        pdf.set_text_color(255, 255, 255)
    else:
        pdf.set_fill_color(76, 175, 80)
        pdf.set_text_color(255, 255, 255)
    pdf.cell(0, 12, f'Urgency: {urgency}', 0, 1, 'C', True)
    pdf.ln(8)
    
    pdf.set_font('Helvetica', '', 11)
    pdf.set_text_color(80)
    pdf.cell(0, 8, f'Date: {datetime.now().strftime("%B %d, %Y")}', 0, 1)
    pdf.ln(5)
    
    if analysis.get('matched_symptoms'):
        pdf.set_font('Helvetica', 'B', 12)
        pdf.set_text_color(106, 13, 173)
        pdf.cell(0, 10, 'Symptoms:', 0, 1)
        pdf.set_font('Helvetica', '', 11)
        pdf.set_text_color(60)
        for s in analysis['matched_symptoms']:
            pdf.cell(10)
            pdf.cell(0, 7, f'• {s}', 0, 1)
        pdf.ln(5)
    
    if analysis.get('possible_conditions'):
        pdf.set_font('Helvetica', 'B', 12)
        pdf.set_text_color(106, 13, 173)
        pdf.cell(0, 10, 'Possible Conditions:', 0, 1)
        pdf.set_font('Helvetica', '', 11)
        pdf.set_text_color(60)
        for c in analysis['possible_conditions']:
            cond = c['condition']
            pdf.cell(10)
            pdf.cell(0, 7, f"• {cond['name']} ({c['confidence']}%)", 0, 1)
        pdf.ln(5)
    
    if analysis.get('recommendations'):
        pdf.set_font('Helvetica', 'B', 12)
        pdf.set_text_color(106, 13, 173)
        pdf.cell(0, 10, 'Recommendations:', 0, 1)
        pdf.set_font('Helvetica', '', 11)
        pdf.set_text_color(60)
        for rec in analysis['recommendations'][:10]:
            pdf.cell(10)
            pdf.cell(0, 7, f"• {rec['recommendation_text']}", 0, 1)
    
    pdf.ln(8)
    pdf.set_fill_color(255, 243, 224)
    pdf.set_font('Helvetica', 'I', 8)
    pdf.set_text_color(120)
    pdf.multi_cell(0, 5, 'DISCLAIMER: Database-assisted matching only. Not a medical diagnosis.', 0, 'C', True)
    
    filename = f"sheguide_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    pdf.output(filename)
    return filename

# ==================== ROUTES ====================
@app.route('/analyze', methods=['POST'])
def analyze():
    try:
        data = request.json
        symptoms = data.get('symptoms', '')
        if not symptoms:
            return jsonify({"error": "Please describe your symptoms"}), 400
        result = analyze_symptoms(symptoms)
        return jsonify(result)
    except Exception as e:
        print(f"❌ Error: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/download-report', methods=['POST'])
def download_report():
    try:
        data = request.json
        filename = generate_pdf(data)
        return send_file(filename, as_attachment=True, download_name='SheGuide_Medical_Report.pdf')
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if 'filename' in locals() and os.path.exists(filename):
            os.remove(filename)

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "database": "connected"})

# ==================== MAIN ====================
if __name__ == '__main__':
    print("\n" + "=" * 50)
    print("🌸  SheGuide Medical Module")
    print("=" * 50)
    print("💰 Cost: FREE (Database matching)")
    print("📱 Open medical.html in your browser")
    print("📍 http://127.0.0.1:5000")
    print("=" * 50 + "\n")
    app.run(debug=True, port=5000, host='127.0.0.1')
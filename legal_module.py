"""
SheGuide - Legal Guidance Module
FREE - Supabase-powered, NO API costs!
"""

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
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
print("✅ Connected!")

def find_matching_laws(country, situation_text):
    """Find relevant laws based on country and situation"""
    situation_lower = situation_text.lower()
    
    # Check emergency situations first
    try:
        emergencies = supabase.table('legal_emergencies').select('*').execute()
        for emergency in emergencies.data:
            keywords = emergency['situation'].lower().split()
            if any(word in situation_lower for word in keywords):
                return {
                    'emergency': True,
                    'immediate_action': emergency['immediate_action'],
                    'urgency_level': 'emergency'
                }
    except Exception as e:
        print(f"Emergency check error: {e}")
    
    # Match to legal scenarios
    matched_scenario = None
    try:
        scenarios = supabase.table('legal_scenarios').select('*').execute()
        for scenario in scenarios.data:
            if scenario.get('situation_keywords'):
                keywords = scenario['situation_keywords']
                if any(kw.lower() in situation_lower for kw in keywords):
                    matched_scenario = scenario
                    break
    except Exception as e:
        print(f"Scenario match error: {e}")
    
    # Get country-specific laws
    relevant_laws = []
    try:
        if country and country != 'Unknown':
            laws = supabase.table('country_laws').select('*').eq('country', country).execute()
        else:
            laws = supabase.table('country_laws').select('*').eq('country', 'Zimbabwe').execute()
        
        if matched_scenario and laws.data:
            category = matched_scenario['category']
            relevant_laws = [l for l in laws.data if l['category'] == category]
        
        if not relevant_laws and laws.data:
            relevant_laws = laws.data[:3]
    except Exception as e:
        print(f"Laws fetch error: {e}")
    
    # Parse steps properly
    steps = []
    if matched_scenario and matched_scenario.get('steps_to_take'):
        raw_steps = matched_scenario['steps_to_take']
        if isinstance(raw_steps, str):
            try:
                steps = json.loads(raw_steps)
            except:
                steps = [raw_steps]
        elif isinstance(raw_steps, list):
            steps = raw_steps
    
    result = {
        'emergency': False,
        'urgency_level': matched_scenario['urgency_level'] if matched_scenario else 'medium',
        'matched_category': matched_scenario['category'] if matched_scenario else 'General',
        'general_advice': matched_scenario['general_advice'] if matched_scenario else 'Consult with a legal professional.',
        'steps_to_take': steps,
        'applicable_laws': '',
        'rights_explanation': '',
        'reporting_body': '',
        'hotlines': ''
    }
    
    if relevant_laws:
        law = relevant_laws[0]
        result['applicable_laws'] = f"{law['law_name']}: {law['description']}"
        result['rights_explanation'] = law['rights_summary']
        result['reporting_body'] = law['reporting_body']
        result['hotlines'] = law['hotline']
    
    return result

# ==================== PDF GENERATION ====================
class LegalPDF(FPDF):
    def header(self):
        self.set_fill_color(15, 15, 26)
        self.set_text_color(168, 85, 247)
        self.set_font('Helvetica', 'B', 16)
        self.cell(0, 12, '⚖️ SheGuide Legal Brief', border=0, new_x="LMARGIN", new_y="NEXT", align='C', fill=True)
        self.ln(5)
    
    def footer(self):
        self.set_y(-15)
        self.set_font('Helvetica', 'I', 7)
        self.set_text_color(150)
        self.cell(0, 10, f'Page {self.page_no()}/{{nb}} | Confidential | {datetime.now().strftime("%B %d, %Y")}', align='C')

def generate_pdf(analysis):
    pdf = LegalPDF()
    pdf.alias_nb_pages()
    pdf.add_page()
    
    # Urgency banner
    urgency = analysis.get('urgency_level', 'medium').upper()
    pdf.set_font('Helvetica', 'B', 14)
    if urgency == 'EMERGENCY':
        pdf.set_fill_color(255, 0, 0)
        pdf.set_text_color(255, 255, 255)
    else:
        pdf.set_fill_color(255, 152, 0)
        pdf.set_text_color(255, 255, 255)
    pdf.cell(0, 12, f'Urgency: {urgency}', border=0, new_x="LMARGIN", new_y="NEXT", align='C', fill=True)
    pdf.ln(8)
    
    # Location & Date
    pdf.set_font('Helvetica', '', 11)
    pdf.set_text_color(80)
    pdf.cell(0, 8, f"Location: {analysis.get('location', 'N/A')}", new_x="LMARGIN", new_y="NEXT")
    pdf.cell(0, 8, f"Date: {datetime.now().strftime('%B %d, %Y at %I:%M %p')}", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(5)
    
    # Situation
    pdf.set_font('Helvetica', 'B', 12)
    pdf.set_text_color(168, 85, 247)
    pdf.cell(0, 10, 'Situation:', new_x="LMARGIN", new_y="NEXT")
    pdf.set_font('Helvetica', '', 11)
    pdf.set_text_color(60)
    pdf.multi_cell(0, 7, analysis.get('userSituation', 'N/A'))
    pdf.ln(5)
    
    # Applicable Laws
    if analysis.get('applicable_laws'):
        pdf.set_font('Helvetica', 'B', 12)
        pdf.set_text_color(168, 85, 247)
        pdf.cell(0, 10, 'Applicable Laws:', new_x="LMARGIN", new_y="NEXT")
        pdf.set_font('Helvetica', '', 11)
        pdf.set_text_color(60)
        pdf.multi_cell(0, 7, analysis['applicable_laws'])
        pdf.ln(5)
    
    # Rights
    if analysis.get('rights_explanation'):
        pdf.set_font('Helvetica', 'B', 12)
        pdf.set_text_color(168, 85, 247)
        pdf.cell(0, 10, 'Your Rights:', new_x="LMARGIN", new_y="NEXT")
        pdf.set_font('Helvetica', '', 11)
        pdf.set_text_color(60)
        pdf.multi_cell(0, 7, analysis['rights_explanation'])
        pdf.ln(5)
    
    # Steps
    steps = analysis.get('steps_to_take', [])
    if isinstance(steps, str):
        try: steps = json.loads(steps)
        except: steps = [steps]
    if steps and len(steps) > 0:
        pdf.set_font('Helvetica', 'B', 12)
        pdf.set_text_color(168, 85, 247)
        pdf.cell(0, 10, 'Recommended Steps:', new_x="LMARGIN", new_y="NEXT")
        pdf.set_font('Helvetica', '', 11)
        pdf.set_text_color(60)
        for i, step in enumerate(steps, 1):
            pdf.cell(8)
            pdf.cell(0, 8, f'{i}. {step}', new_x="LMARGIN", new_y="NEXT")
        pdf.ln(5)
    
    # Hotlines
    if analysis.get('hotlines'):
        pdf.set_font('Helvetica', 'B', 12)
        pdf.set_text_color(168, 85, 247)
        pdf.cell(0, 10, 'Contact Information:', new_x="LMARGIN", new_y="NEXT")
        pdf.set_font('Helvetica', '', 11)
        pdf.set_text_color(60)
        pdf.multi_cell(0, 7, f"Hotline: {analysis['hotlines']}")
        if analysis.get('reporting_body'):
            pdf.multi_cell(0, 7, f"Report to: {analysis['reporting_body']}")
    
    # Disclaimer
    pdf.ln(8)
    pdf.set_fill_color(255, 243, 224)
    pdf.set_font('Helvetica', 'I', 8)
    pdf.set_text_color(120)
    pdf.multi_cell(0, 5, 'LEGAL DISCLAIMER: General legal information only. Not legal advice. Consult a qualified lawyer.', align='C', fill=True)
    
    filename = os.path.join(os.path.dirname(os.path.abspath(__file__)), f"sheguide_legal_brief_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf")
    pdf.output(filename)
    print(f"📄 PDF saved: {filename}")
    return filename

# ==================== ROUTES ====================
@app.route('/legal-advice', methods=['POST'])
def legal_advice():
    try:
        data = request.json
        situation = data.get('situation', '')
        country = data.get('country', 'Zimbabwe')
        city = data.get('city', '')
        
        if not situation:
            return jsonify({"error": "Please describe your situation"}), 400
        
        print(f"⚖️ Legal query from {city}, {country}: {situation[:80]}...")
        result = find_matching_laws(country, situation)
        print(f"✅ Matched: {result.get('matched_category')}, Steps: {len(result.get('steps_to_take', []))}")
        return jsonify(result)
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/download-legal-brief', methods=['POST'])
def download_brief():
    filename = None
    try:
        data = request.json
        filename = generate_pdf(data)
        
        response = send_file(
            filename,
            as_attachment=True,
            download_name='SheGuide_Legal_Brief.pdf',
            mimetype='application/pdf'
        )
        response.headers['Access-Control-Allow-Origin'] = '*'
        return response
        
    except Exception as e:
        print(f"❌ PDF Error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
    finally:
        if filename and os.path.exists(filename):
            try:
                os.remove(filename)
                print(f"🗑️ Cleaned up: {filename}")
            except:
                pass

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "module": "Legal Guidance", "database": "connected"})

if __name__ == '__main__':
    print("\n" + "=" * 50)
    print("⚖️  SheGuide Legal Module")
    print("=" * 50)
    print("🌍 Location-aware legal guidance")
    print("💰 Cost: FREE (Supabase)")
    print("📱 Open legal.html in browser")
    print("📍 http://127.0.0.1:5050")
    print("=" * 50 + "\n")
    app.run(debug=True, port=5050, host='127.0.0.1')

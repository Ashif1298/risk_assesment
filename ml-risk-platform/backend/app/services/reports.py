import io
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer

def generate_risk_pdf(data: dict) -> bytes:
    """Generates a PDF report for a single risk evaluation result."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    styles = getSampleStyleSheet()
    elements = []

    # Title
    elements.append(Paragraph("Institutional Risk Assessment Report", styles['Title']))
    elements.append(Spacer(1, 12))

    # Entity Identity
    elements.append(Paragraph(f"Entity Name: {data.get('customer_name', 'Unknown')}", styles['Heading2']))
    elements.append(Paragraph(f"Evaluation Date: {data.get('date', 'N/A')}", styles['Normal']))
    elements.append(Spacer(1, 24))

    # Risk Metrics Table
    table_data = [
        ["Metric", "Value", "Threshold"],
        ["Prob. of Default (PD)", f"{data.get('pd', 0):.2%}", "5.00%"],
        ["Loss Given Default (LGD)", f"{data.get('lgd', 0):.2%}", "45.00%"],
        ["Exposure at Default (EAD)", f"INR {data.get('ead', 0):,.2f}", "-"],
        ["Expected Loss (EL)", f"INR {data.get('expected_loss', 0):,.2f}", "-"]
    ]
    
    t = Table(table_data, colWidths=[200, 150, 100])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#1a365d")),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    elements.append(t)
    elements.append(Spacer(1, 24))

    # System Recommendation
    pd = data.get('pd', 0)
    recommendation = "ESCALATE" if pd > 0.05 else "CLEARANCE"
    color = colors.red if pd > 0.05 else colors.green
    
    elements.append(Paragraph("System Target Recommendation:", styles['Heading3']))
    elements.append(Paragraph(f"<font color={color}><b>{recommendation}</b></font>", styles['Normal']))
    elements.append(Spacer(1, 12))
    
    elements.append(Paragraph("Note: This assessment is based on the Sovereign Ledger XGBoost-V1 model. Scores are calculated using current exposure and reported collateral values.", styles['Italic']))

    doc.build(elements)
    buffer.seek(0)
    return buffer.getvalue()

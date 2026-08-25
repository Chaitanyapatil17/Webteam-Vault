import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def create_overview_pdf(output_path):
    doc = SimpleDocTemplate(
        output_path,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()

    # Custom Palette
    c_primary = colors.HexColor("#1E40AF")      # Deep Blue
    c_dark = colors.HexColor("#0F172A")         # Slate 900
    c_text = colors.HexColor("#334155")         # Slate 700
    c_muted = colors.HexColor("#64748B")        # Slate 500
    c_card_bg = colors.HexColor("#F8FAFC")      # Slate 50
    c_border = colors.HexColor("#CBD5E1")       # Slate 300
    c_success = colors.HexColor("#059669")      # Emerald 600

    # Custom Typography Styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=c_dark,
        spaceAfter=2
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=c_primary,
        spaceAfter=8
    )

    h1_style = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=c_dark,
        spaceBefore=10,
        spaceAfter=5
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.2,
        leading=13.5,
        textColor=c_text,
        spaceAfter=6
    )

    bullet_style = ParagraphStyle(
        'Bullet_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13.2,
        textColor=c_text,
        leftIndent=12,
        spaceAfter=4
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=12,
        textColor=colors.white
    )

    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=12,
        textColor=c_text
    )

    table_cell_bold = ParagraphStyle(
        'TableCellBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=12,
        textColor=c_dark
    )

    story = []

    # =========================================================================
    # PAGE 1: PRODUCT DEFINITION, CRYPTO FLOW & ARCHITECTURE
    # =========================================================================
    header_table_data = [
        [
            Paragraph("<b>WEBTEAM VAULT</b>", title_style),
            Paragraph("<b>Client-Side Encrypted Password Manager</b><br/><font size=8 color='#64748B'>Product Overview & Architecture Guide</font>", ParagraphStyle('SubR', parent=subtitle_style, alignment=2, textColor=c_muted, fontSize=9.5))
        ]
    ]
    header_table = Table(header_table_data, colWidths=[310, 222])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 4))
    story.append(HRFlowable(width="100%", thickness=1.5, color=c_primary, spaceBefore=2, spaceAfter=10))

    # --- SECTION 1: WHAT IS WEBTEAM VAULT ---
    story.append(Paragraph("1. What is Webteam Vault?", h1_style))
    story.append(Paragraph(
        "<b>Webteam Vault</b> is an enterprise-grade password, secret, and digital identity manager built with a "
        "<b>Zero-Backend-Plaintext architecture</b>. Designed as a secure, streamlined alternative to legacy cloud managers, "
        "Webteam Vault gives users and engineering teams complete cryptographic custody of their sensitive assets. All sensitive "
        "credentials (passwords, notes, payment cards, identity profiles) are encrypted and decrypted exclusively in the browser "
        "using standard W3C Web Cryptography API primitives. The backend server and PostgreSQL database only ever handle versioned "
        "ciphertext strings (<code>v1:iv:ciphertext</code>), meaning neither database administrators nor network eavesdroppers can access "
        "your plaintext data.",
        body_style
    ))

    # Trust Metric Badges
    metric_data = [
        [
            Paragraph("<b>600,000</b><br/><font size=7 color='#64748B'>PBKDF2 SHA-256 Rounds</font>", ParagraphStyle('M1', parent=body_style, alignment=1, fontSize=11, fontName='Helvetica-Bold', textColor=c_primary)),
            Paragraph("<b>AES-256-GCM</b><br/><font size=7 color='#64748B'>Authenticated Cipher</font>", ParagraphStyle('M2', parent=body_style, alignment=1, fontSize=11, fontName='Helvetica-Bold', textColor=c_primary)),
            Paragraph("<b>RSA-OAEP 2048</b><br/><font size=7 color='#64748B'>E2E VIEW Sharing</font>", ParagraphStyle('M3', parent=body_style, alignment=1, fontSize=11, fontName='Helvetica-Bold', textColor=c_primary)),
            Paragraph("<b>100% Volatile</b><br/><font size=7 color='#64748B'>In-Memory RAM Keys</font>", ParagraphStyle('M4', parent=body_style, alignment=1, fontSize=11, fontName='Helvetica-Bold', textColor=c_primary)),
        ]
    ]
    metric_table = Table(metric_data, colWidths=[133, 133, 133, 133])
    metric_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_card_bg),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 7),
        ('BOTTOMPADDING', (0,0), (-1,-1), 7),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(metric_table)
    story.append(Spacer(1, 10))

    # --- SECTION 2: HOW IT WORKS ---
    story.append(Paragraph("2. How It Works (The 4-Step Client-Side Encryption Workflow)", h1_style))
    story.append(Paragraph(
        "Webteam Vault executes a strict zero-knowledge cryptographic lifecycle that separates application authentication from vault encryption:",
        body_style
    ))

    flow_data = [
        [
            Paragraph("<b>Step 1: Session Auth & Salt</b>", table_cell_bold),
            Paragraph("User signs in with email and password. The server verifies the bcrypt hash (cost 12), sets an HTTP-only JWT session cookie, and returns the user's random 128-bit <code>vaultSalt</code>.", table_cell_style)
        ],
        [
            Paragraph("<b>Step 2: Key Derivation (RAM)</b>", table_cell_bold),
            Paragraph("The browser executes <b>PBKDF2-HMAC-SHA-256 (600,000 rounds)</b> with the Master Password and salt to derive a 256-bit <b>VaultKey</b>. The VaultKey exists <i>strictly in browser volatile memory</i>.", table_cell_style)
        ],
        [
            Paragraph("<b>Step 3: AES-256-GCM Encryption</b>", table_cell_bold),
            Paragraph("When saving an item, the client generates a fresh 96-bit random IV, encrypts the payload via <b>AES-256-GCM</b> with a 128-bit integrity tag, and sends <code>v1:base64(iv):base64(ciphertext)</code>.", table_cell_style)
        ],
        [
            Paragraph("<b>Step 4: Zero Plaintext Storage</b>", table_cell_bold),
            Paragraph("The database stores ciphertext only. Plaintext secrets are decrypted lazily on demand when viewed. On vault lock, logout, or browser refresh, memory is immediately wiped.", table_cell_style)
        ]
    ]
    flow_table = Table(flow_data, colWidths=[145, 387])
    flow_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.white),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(flow_table)
    story.append(Spacer(1, 10))

    # --- SECTION 3: SECURITY GUARANTEES ---
    story.append(Paragraph("3. Security Guarantees & Threat Model", h1_style))
    guarantees = [
        ("Zero Master Password Leakage", "The master password is used locally to derive the VaultKey and is never transmitted to the backend API."),
        ("Non-Extractable Volatile Keys", "CryptoKeys are marked non-extractable in Web Crypto and never written to localStorage, sessionStorage, or cookies."),
        ("Tamper-Proof Integrity", "AES-GCM includes a 128-bit authentication tag; any ciphertext tampering causes instant decryption failure.")
    ]
    for g_title, g_desc in guarantees:
        story.append(Paragraph(f"• <b>{g_title}</b>: {g_desc}", bullet_style))

    story.append(Spacer(1, 14))
    story.append(HRFlowable(width="100%", thickness=0.5, color=c_border, spaceBefore=0, spaceAfter=6))
    story.append(Paragraph(
        "Page 1 of 2 • Webteam Vault Technical Overview • Confidential & Proprietary",
        ParagraphStyle('F1', parent=body_style, alignment=1, fontSize=7.5, textColor=c_muted)
    ))

    # =========================================================================
    # PAGE 2: FEATURES, ARCHITECTURAL COMPARISON & TECH SPECS
    # =========================================================================
    story.append(PageBreak())

    header_p2 = Table([
        [
            Paragraph("<b>WEBTEAM VAULT</b>", title_style),
            Paragraph("<b>Features & System Specifications</b><br/><font size=8 color='#64748B'>Technical Specification</font>", ParagraphStyle('SubR2', parent=subtitle_style, alignment=2, textColor=c_muted, fontSize=9.5))
        ]
    ], colWidths=[310, 222])
    header_p2.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(header_p2)
    story.append(Spacer(1, 4))
    story.append(HRFlowable(width="100%", thickness=1.5, color=c_primary, spaceBefore=2, spaceAfter=10))

    # --- SECTION 4: CORE FEATURES ---
    story.append(Paragraph("4. Core Functional Capabilities", h1_style))
    features = [
        ("Multi-Type Credential Vault", "Store and manage Logins, Encrypted Notes, Payment Cards, and Identities with fast server search and folder tags."),
        ("Cryptographic Password Generator", "Client-side generation with configurable length (8-64), character sets, and zero-modulo-bias rejection sampling."),
        ("In-Memory Password Health Engine", "Evaluates a 0-100% security score, clusters reused passwords across accounts, and flags aging passwords in RAM."),
        ("VIEW-Only E2E Encrypted Sharing", "Hybrid RSA-OAEP 2048-bit + AES-GCM sharing. Recipients view credentials in memory without modify or re-share privileges."),
        ("Tamper-Evident Security Audit Logs", "Records 16 security events (logins, vault access, shares) with automatic sanitization of sensitive metadata."),
        ("Folder Organization & Cascade Protection", "Customizable folders with live item counts and safe deletion (deleting a folder resets items to root, never deleted).")
    ]
    for f_title, f_desc in features:
        story.append(Paragraph(f"• <b>{f_title}</b>: {f_desc}", bullet_style))

    story.append(Spacer(1, 10))

    # --- SECTION 5: COMPARISON TABLE ---
    story.append(Paragraph("5. Architectural Comparison", h1_style))

    comp_data = [
        [
            Paragraph("<b>Security Dimension</b>", table_header_style),
            Paragraph("<b>Webteam Vault</b>", table_header_style),
            Paragraph("<b>Traditional Cloud Password Managers</b>", table_header_style)
        ],
        [
            Paragraph("Encryption Boundary", table_cell_bold),
            Paragraph("<b>Client-Side in Browser (Web Crypto)</b>", ParagraphStyle('G1', parent=table_cell_style, textColor=c_success)),
            Paragraph("Server-Side (Backend decrypts/inspects)", table_cell_style)
        ],
        [
            Paragraph("Master Password Transit", table_cell_bold),
            Paragraph("<b>Never Sent Across Network</b>", ParagraphStyle('G2', parent=table_cell_style, textColor=c_success)),
            Paragraph("Sent over HTTPS to backend API", table_cell_style)
        ],
        [
            Paragraph("VaultKey Database Storage", table_cell_bold),
            Paragraph("<b>0 Plaintext Keys Stored (RAM only)</b>", ParagraphStyle('G3', parent=table_cell_style, textColor=c_success)),
            Paragraph("Master keys / KMS stored on server", table_cell_style)
        ],
        [
            Paragraph("Key Derivation Complexity", table_cell_bold),
            Paragraph("<b>600,000 PBKDF2-SHA256 Iterations</b>", ParagraphStyle('G4', parent=table_cell_style, textColor=c_success)),
            Paragraph("Standard single-pass hash", table_cell_style)
        ],
        [
            Paragraph("Credential Sharing", table_cell_bold),
            Paragraph("<b>Hybrid RSA-OAEP 2048-bit + AES-GCM</b>", ParagraphStyle('G5', parent=table_cell_style, textColor=c_success)),
            Paragraph("Server database ACL re-assignment", table_cell_style)
        ]
    ]

    comp_table = Table(comp_data, colWidths=[140, 196, 196])
    comp_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), c_primary),
        ('BACKGROUND', (0,1), (-1,-1), colors.white),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 4.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4.5),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(comp_table)
    story.append(Spacer(1, 10))

    # --- SECTION 6: TECHNICAL SPECIFICATIONS ---
    story.append(Paragraph("6. Technical Architecture & Component Stack", h1_style))

    tech_data = [
        [
            Paragraph("<b>Frontend Stack</b>", table_cell_bold),
            Paragraph("React 18, TypeScript, Tailwind CSS, Vite, Zustand, Lucide Icons, W3C Web Cryptography API", table_cell_style)
        ],
        [
            Paragraph("<b>Backend Stack</b>", table_cell_bold),
            Paragraph("Node.js, Express, TypeScript, Prisma ORM, PostgreSQL 16 (Port 5433), Redis 7 (Port 6379)", table_cell_style)
        ],
        [
            Paragraph("<b>Cryptographic Suite</b>", table_cell_bold),
            Paragraph("AES-256-GCM (12-byte IV), PBKDF2-HMAC-SHA-256 (600,000 rounds), RSA-OAEP 2048-bit (SHA-256), Bcrypt (Cost 12)", table_cell_style)
        ],
        [
            Paragraph("<b>Security & Hardening</b>", table_cell_bold),
            Paragraph("HTTP-only JWT cookies, express-rate-limit, IDOR multi-tenant isolation, sanitized audit logging", table_cell_style)
        ]
    ]
    tech_table = Table(tech_data, colWidths=[135, 397])
    tech_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), c_card_bg),
        ('BOX', (0,0), (-1,-1), 1, c_border),
        ('INNERGRID', (0,0), (-1,-1), 0.5, c_border),
        ('TOPPADDING', (0,0), (-1,-1), 4.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4.5),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(tech_table)

    # Footer notice
    story.append(Spacer(1, 14))
    story.append(HRFlowable(width="100%", thickness=0.5, color=c_border, spaceBefore=0, spaceAfter=6))
    story.append(Paragraph(
        "(c) 2026 Webteam Vault • Page 2 of 2 • Engineered with Zero-Knowledge Client-Side Cryptography",
        ParagraphStyle('FooterNotice2', parent=body_style, alignment=1, fontSize=7.5, textColor=c_muted)
    ))

    doc.build(story)
    print(f"SUCCESS: 2-page PDF created at {output_path}")

if __name__ == '__main__':
    out_file = os.path.abspath("Webteam_Vault_Overview.pdf")
    create_overview_pdf(out_file)

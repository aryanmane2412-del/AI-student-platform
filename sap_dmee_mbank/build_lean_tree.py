"""Build a lean DMEE tree Z10_PL_MBANK_PAIN09 that has exactly the mBank pain.001.001.09 nodes
(spec v1.1.6, examples 7.1-7.4; tables 6.2, 6.6, 6.10).

It uses the customer's working CGI tree download (/Z00_CGI_XML_CT_V9) as source:
 - header, levels, sort keys and file format are taken from it,
 - nodes whose value comes from the CGI exit FI_CGI_DMEE_EXIT_W_BADI (MsgId, names, IBANs ...) are copied,
 - everything mBank does not use is left out.
usage: python3 build_lean_tree.py <downloaded CGI tree .xml> <output .xml>
"""
import sys, os, copy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rt
import xml.etree.ElementTree as ET

SRC, DST = sys.argv[1], sys.argv[2]
NEW_ID = "Z10_PL_MBANK_PAIN09"
EXIT_SPLIT = "Z_DMEE_EXIT_PL_MBANK_SPLIT"
NODE_TAGS = {"Element", "XMLAttribute", "Atom", "Technical", "Aggregation"}

src = ET.parse(SRC).getroot()
root = ET.Element("Document")
root.append(copy.deepcopy(src.find("Release")))
hdr = copy.deepcopy(src.find("Header"))
root.append(hdr)
a = hdr.find("Attribute")
a.find("Name").text = NEW_ID
a.find("Description").text = "mBank pain.001.001.09 PL - payment method S"
a.find("Documentation").text = "mBank CompanyNet pain.001.001.09, based on /Z00_CGI_XML_CT_V9"
cs = hdr.find("FileData/CharSet")            # let '!' through for /WL!/, drop '?' and '+'
cs.text = cs.text.replace("!", "") + "?+"
details = ET.SubElement(root, "Details")

# ---------- helpers ----------
def kids(n): return [c for c in n if c.tag in NODE_TAGS]
def child(n, name, tag="Element", nth=0):
    hits = [c for c in kids(n) if c.tag == tag and c.findtext("Name") == name]
    if len(hits) <= nth: raise KeyError(f"{name} under {n.findtext('Name')}")
    return hits[nth]
def src_path(*names):
    n = src.find("Details")
    for nm in names: n = child(n, *nm) if isinstance(nm, tuple) else child(n, nm)
    return n
def set_conds(n, conds):
    for c in n.findall("Condition"): n.remove(c)
    pos = list(n).index(n.find("Constant"))
    for i, c in enumerate(conds): n.insert(pos + i, c)
def take(n, children=(), conds=(), keep_children=False):
    """Copy a source node; drop its conditions and sub-nodes unless told otherwise."""
    m = copy.deepcopy(n)
    if not keep_children:
        for c in kids(m): m.remove(c)
    set_conds(m, list(conds))
    for c in children: m.append(c)
    return m
def cond(t1, a1, a1f2, op, a2, link=""):
    c = ET.Element("Condition")
    for tag, val in [("Type1", t1), ("Argument1Field1", a1), ("Argument1Field2", a1f2), ("Operator", op),
                     ("Type2", "1"), ("Argument2Field1", a2), ("Argument2Field2", ""), ("LinkOperator", link)]:
        ET.SubElement(c, tag).text = val
    return c
def F(tab, fld, op, val, link=""): return cond("2", tab, fld, op, val, link)
def R(ref, op, val, link=""): return cond("3", ref, "1", op, val, link)
def checks():
    ch = ET.Element("Checks", Edition="620")
    for t in ["CheckExitFunc", "ReactionExit", "MessageClassExit", "MessageNumberExit"]:
        ET.SubElement(ch, t, Edition="620")
    return ch
def node(tag, name, mp, level, length=0, const="", table="", field="", exitf="", ref="", conds=(), children=()):
    n = ET.Element(tag)
    def s(t, v): ET.SubElement(n, t).text = v
    s("Name", name); s("Description", ""); s("ReferenzID", ref); s("Length", f"{length:04d}"); s("Type", "C"); s("Status", "")
    if tag in ("Element", "Technical"): s("LevelNumber", level)
    s("Convert", ""); s("TargetOffset", "000"); s("Formular", ""); s("MappingProcedure", mp)
    for c in conds: n.append(c)
    s("Constant", const); s("SourceOffset", "000"); s("TableName", table); s("FieldName", field)
    s("Keyfield", ""); s("EntireTable", ""); s("ExitFunction", exitf)
    n.append(checks())
    for c in children: n.append(c)
    return n
def G(name, lvl, children, conds=()):   return node("Element", name, "8", lvl, conds=conds, children=children)
def K(name, lvl, value, conds=()):      return node("Element", name, "1", lvl, len(value), const=value, conds=conds)
def S(name, lvl, tab, fld, ln, conds=()): return node("Element", name, "2", lvl, ln, table=tab, field=fld, conds=conds)

# payment type flags (technical nodes, not written to the file)
DOM, NDOM = (lambda l="": R("PLDOM", "<>", "SPACE", l)), (lambda l="": R("PLDOM", "=", "SPACE", l))
SEPA, NSEP = (lambda l="": R("PLSEPA", "<>", "SPACE", l)), (lambda l="": R("PLSEPA", "=", "SPACE", l))
SPLT, NSPL = (lambda l="": R("PLSPLT", "<>", "SPACE", l)), (lambda l="": R("PLSPLT", "=", "SPACE", l))
FOREIGN = lambda: [NDOM("AND"), NSEP()]

# ---------- source nodes ----------
s_doc = src_path("Document")
s_cct = child(s_doc, "CstmrCdtTrfInitn")
s_grp = child(s_cct, "GrpHdr")
s_pmt = child(s_cct, "PmtInf")
s_tx = child(s_pmt, "CdtTrfTxInf")
s_cdtr = child(s_tx, "Cdtr")
s_cpa = child(s_cdtr, "PstlAdr")

# ---------- Document ----------
doc = take(s_doc)
doc.append(copy.deepcopy(child(s_doc, "xmlns", "XMLAttribute")))
doc.append(copy.deepcopy(child(s_doc, "xmlns:xsi", "XMLAttribute")))
details.append(doc)

cct = take(s_cct)
cct.append(copy.deepcopy(child(s_cct, "Version", "Technical")))   # tells the CGI exit: version 09
doc.append(cct)

# GrpHdr: MsgId, CreDtTm, NbOfTxs, InitgPty/Nm
cct.append(take(s_grp, [
    take(child(s_grp, "MsgId")),
    take(child(s_grp, "CreDtTm")),
    take(child(s_grp, "NbOfTxs"), keep_children=True),            # counter of CdtTrfTxInf (ref TX)
    take(child(s_grp, "InitgPty"), [take(child(child(s_grp, "InitgPty"), "Nm"))]),
]))

# PmtInf
s_dbtr = child(s_pmt, "Dbtr")
s_dacct = child(s_pmt, "DbtrAcct")
pmt = take(s_pmt, [
    take(child(s_pmt, "PmtInfId")),
    K("PmtMtd", "002", "TRF"),
    take(child(s_pmt, "ReqdExctnDt"), [take(child(child(s_pmt, "ReqdExctnDt"), "Dt"))]),
    G("Dbtr", "002", [
        take(child(s_dbtr, "Nm")),
        G("PstlAdr", "002", [K("Ctry", "002", "PL"),
                             K("AdrLine", "002", "Al. Prymasa Tysiaclecia 81A"),
                             K("AdrLine", "002", "01-242 Warszawa")])]),
    G("DbtrAcct", "002", [G("Id", "002", [take(child(child(s_dacct, "Id"), "IBAN"))])]),
    G("DbtrAgt", "002", [G("FinInstnId", "002", [G("ClrSysMmbId", "002", [
        G("ClrSysId", "002", [K("Cd", "002", "PLKNR")]),
        S("MmbId", "002", "FPAYH", "UBNKL", 8)])])]),
])
cct.append(pmt)

# CdtTrfTxInf
lv = "003"
wl = node("Element", "Prtry", "6", lv, 35, children=[
    node("Atom", "WL", "1", lv, 9, const="/WL!/IDC/"),
    node("Atom", "NIP", "2", lv, 16, table="FPAYH", field="ZSTC1"),
    node("Atom", "End", "1", lv, 1, const="/")])
s_amt = child(s_tx, "Amt")
s_cacct = child(s_tx, "CdtrAcct")
tx = take(s_tx, [
    node("Technical", "PL_Domestic", "1", lv, 1, const="D", ref="PLDOM",
         conds=[F("FPAYH", "ZBNKS", "=", "'PL'", "AND"), F("FPAYH", "WAERS", "=", "'PLN'")]),
    node("Technical", "PL_SEPA", "1", lv, 1, const="S", ref="PLSEPA",
         conds=[F("FPAYH", "WAERS", "=", "'EUR'", "AND"), F("FPAYH", "UZAWE", "=", "'SE'")]),
    node("Technical", "PL_Split", "1", lv, 1, const="X", ref="PLSPLT",
         conds=[F("FPAYH", "ZBNKS", "=", "'PL'", "AND"), F("FPAYH", "WAERS", "=", "'PLN'", "AND"),
                F("FPAYH", "UZAWE", "=", "'SP'")]),
    copy.deepcopy(child(s_tx, "PmtRef", "Technical")),             # per-transaction set-up of the CGI exit
    G("PmtId", lv, [take(child(child(s_tx, "PmtId"), "InstrId")),
                    S("EndToEndId", lv, "FPAYH", "VBLNR", 16)]),
    G("PmtTpInf", lv, [
        K("InstrPrty", lv, "NORM", conds=FOREIGN()),
        G("SvcLvl", lv, [K("Cd", lv, "SEPA")], conds=[SEPA()]),
        G("LclInstrm", lv, [wl], conds=[DOM("AND"), F("FPAYH", "ZSTC1", "<>", "SPACE")]),
        G("CtgyPurp", lv, [K("Cd", lv, "VATX")], conds=[SPLT()]),
    ], conds=[NDOM("OR"), F("FPAYH", "ZSTC1", "<>", "SPACE", "OR"), SPLT()]),
    take(s_amt, [take(child(s_amt, "InstdAmt"), keep_children=True)]),   # FPAYH-RWBTR + @Ccy, ref IA
    K("ChrgBr", lv, "SHAR", conds=FOREIGN()),
    K("ChrgBr", lv, "SLEV", conds=[SEPA()]),
    G("CdtrAgt", lv, [G("FinInstnId", lv, [
        S("BICFI", lv, "FPAYH", "ZSWIF", 11, conds=[NDOM()]),
        G("ClrSysMmbId", lv, [S("MmbId", lv, "FPAYH", "ZBNKL", 8)], conds=[DOM()])])],
      conds=[DOM("OR"), F("FPAYH", "ZSWIF", "<>", "SPACE")]),
    G("Cdtr", lv, [
        take(child(s_cdtr, "Nm")),
        G("PstlAdr", lv, [take(child(s_cpa, n)) for n in ("StrtNm", "BldgNb", "PstCd", "TwnNm", "Ctry")]),
    ]),
    G("CdtrAcct", lv, [G("Id", lv, [
        take(child(child(s_cacct, "Id"), "IBAN"), conds=[F("FPAYH", "ZIBAN", "<>", "SPACE")]),
        G("Othr", lv, [S("Id", lv, "FPAYH", "ZBNKN", 34)], conds=[F("FPAYH", "ZIBAN", "=", "SPACE")])])]),
    G("Purp", lv, [K("Prtry", lv, "PLKR")], conds=[DOM()]),
    G("RmtInf", lv, [
        take(child(child(s_tx, "RmtInf"), "Ustrd"), conds=[NSPL()]),
        node("Element", "Ustrd", "5", lv, 140, exitf=EXIT_SPLIT, conds=[SPLT()])]),
])
pmt.append(tx)

open(DST, "w", encoding="utf-8").write(rt.dump(root))
print("written", DST)

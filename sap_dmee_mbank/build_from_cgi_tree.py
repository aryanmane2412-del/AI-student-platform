"""Build Z10_PL_MBANK_PAIN09 from the customer's working CGI tree (/Z00_CGI_XML_CT_V9).
Only mBank-specific nodes are changed; everything else (layout, BAdI exits, levels) is kept."""
import sys, copy
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rt
import xml.etree.ElementTree as ET

# usage: python3 build_from_cgi_tree.py <downloaded CGI tree .xml> <output .xml>
SRC, DST = sys.argv[1], sys.argv[2]
NEW_ID = "Z10_PL_MBANK_PAIN09"
EXIT_SPLIT = "Z_DMEE_EXIT_PL_MBANK_SPLIT"
NODE_TAGS = {"Element", "XMLAttribute", "Atom", "Technical"}

root = ET.parse(SRC).getroot()
attr = root.find("Header/Attribute")
attr.find("Name").text = NEW_ID
attr.find("Description").text = "mBank pain.001.001.09 PL - payment method S"
attr.find("Documentation").text = "Copy of /Z00_CGI_XML_CT_V9 adapted to mBank CompanyNet"

# Character filter: '!' must pass (mBank White List code /WL!/IDC/...), and mBank also
# forbids '?' and '+' in domestic fields (spec 8.1), so those are added to the removed set.
cs = root.find("Header/FileData/CharSet")
cs.text = cs.text.replace("!", "") + "?+"

def kids(n): return [c for c in n if c.tag in NODE_TAGS]
def child(n, name, tag="Element", nth=0):
    hits = [c for c in kids(n) if c.tag == tag and c.findtext("Name") == name]
    if len(hits) <= nth: raise KeyError(f"{name} under {n.findtext('Name')}")
    return hits[nth]
def path(*names):
    n = root.find("Details")
    for nm in names:
        if isinstance(nm, tuple): n = child(n, *nm)
        else: n = child(n, nm)
    return n

def cond(a1, a1f2, op, a2, a2f2="", link="", t1=None, t2=None):
    """a1: 'REF' (ref id, type 3) or 'TAB-FLD' (type 2); a2: constant like 'PL' or SPACE (type 1)."""
    c = ET.Element("Condition")
    if t1 is None: t1 = "3" if a1f2 == "1" else "2"
    for tag, val in [("Type1", t1), ("Argument1Field1", a1), ("Argument1Field2", a1f2), ("Operator", op),
                     ("Type2", t2 or "1"), ("Argument2Field1", a2), ("Argument2Field2", a2f2), ("LinkOperator", link)]:
        ET.SubElement(c, tag).text = val
    return c
def F(tab, fld, op, val, link=""): return cond(tab, fld, op, val, link=link, t1="2")
def R(ref, op, val, link=""): return cond(ref, "1", op, val, link=link, t1="3")

def checks():
    ch = ET.Element("Checks", Edition="620")
    for t in ["CheckExitFunc", "ReactionExit", "MessageClassExit", "MessageNumberExit"]:
        ET.SubElement(ch, t, Edition="620")
    return ch

def node(tag, name, mp, level="003", length="0000", const="", table="", field="", exitf="",
         ref="", conds=(), children=(), typ="C", convert=""):
    n = ET.Element(tag)
    def s(t, v): ET.SubElement(n, t).text = v
    s("Name", name); s("Description", ""); s("ReferenzID", ref); s("Length", length); s("Type", typ); s("Status", "")
    if tag in ("Element", "Technical"): s("LevelNumber", level)
    s("Convert", convert); s("TargetOffset", "000"); s("Formular", ""); s("MappingProcedure", mp)
    for c in conds: n.append(c)
    s("Constant", const); s("SourceOffset", "000"); s("TableName", table); s("FieldName", field)
    s("Keyfield", ""); s("EntireTable", ""); s("ExitFunction", exitf)
    n.append(checks())
    for c in children: n.append(c)
    return n
def EL(name, *a, **k): return node("Element", name, *a, **k)
def CONST(name, value, length, conds=(), level="003"):
    return EL(name, "1", level=level, length=f"{length:04d}", const=value, conds=conds)
def FIELD(name, tab, fld, length, conds=(), level="003"):
    return EL(name, "2", level=level, length=f"{length:04d}", table=tab, field=fld, conds=conds)
def GROUP(name, children, conds=(), level="003"):
    return EL(name, "8", level=level, conds=conds, children=children)

def set_conds(n, conds):
    for c in n.findall("Condition"): n.remove(c)
    pos = list(n).index(n.find("Constant"))
    for i, c in enumerate(conds): n.insert(pos + i, c)
def replace_children(n, new):
    for c in kids(n): n.remove(c)
    for c in new: n.append(c)
def remove(parent, n): parent.remove(n)
def insert_after(parent, ref_node, new_nodes):
    i = list(parent).index(ref_node)
    for k, nn in enumerate(new_nodes): parent.insert(i + 1 + k, nn)

# Payment type references (filled per transaction, read by conditions):
#   PLDOM  = 'D' when payee bank country PL and currency PLN  (mBank 6.2, examples 7.1/7.2)
#   PLSEPA = 'S' when currency EUR and payment method supplement SE (6.10, example 7.4)
#   PLSPLT = 'X' when domestic and payment method supplement SP (split payment, 7.2)
#   foreign = PLDOM empty and PLSEPA empty (6.6, examples 7.1/7.3)
DOM  = lambda link="": R("PLDOM", "<>", "SPACE", link)
NDOM = lambda link="": R("PLDOM", "=", "SPACE", link)
SEPA = lambda link="": R("PLSEPA", "<>", "SPACE", link)
NSEP = lambda link="": R("PLSEPA", "=", "SPACE", link)
SPLT = lambda link="": R("PLSPLT", "<>", "SPACE", link)
NSPL = lambda link="": R("PLSPLT", "=", "SPACE", link)
FOREIGN = [NDOM("AND"), NSEP()]

doc = path("Document"); cct = child(doc, "CstmrCdtTrfInitn"); pmtinf = child(cct, "PmtInf")

# 1. PmtInf level: PmtTpInf and ChrgBr would apply to every order in the block -> delete
remove(pmtinf, child(pmtinf, "PmtTpInf"))
remove(pmtinf, child(pmtinf, "ChrgBr"))

# 2. Dbtr/PstlAdr: Ctry + 2 AdrLine (mBank: structured address only for Mass transfer Plus)
dbtr = child(pmtinf, "Dbtr"); pa = child(dbtr, "PstlAdr")
set_conds(pa, [])
replace_children(pa, [CONST("Ctry", "PL", 2, level="002"),
                      CONST("AdrLine", "Al. Prymasa Tysiaclecia 81A", 35, level="002"),
                      CONST("AdrLine", "01-242 Warszawa", 35, level="002")])

# 3. DbtrAcct/Ccy: delete
dacct = child(pmtinf, "DbtrAcct"); remove(dacct, child(dacct, "Ccy"))

# 4. DbtrAgt: ClrSysMmbId PLKNR + 8-digit sort code instead of BIC
fin = child(child(pmtinf, "DbtrAgt"), "FinInstnId")
remove(fin, child(fin, "BICFI"))
csm = child(fin, "ClrSysMmbId"); set_conds(csm, [])
replace_children(csm, [GROUP("ClrSysId", [CONST("Cd", "PLKNR", 5, level="002")], level="002"),
                       FIELD("MmbId", "FPAYH", "UBNKL", 8, level="002")])

# 5. CdtTrfTxInf
tx = child(pmtinf, "CdtTrfTxInf")
tech = [node("Technical", "PL_Domestic", "1", length="0001", const="D", ref="PLDOM",
             conds=[F("FPAYH", "ZBNKS", "=", "'PL'", "AND"), F("FPAYH", "WAERS", "=", "'PLN'")]),
        node("Technical", "PL_SEPA", "1", length="0001", const="S", ref="PLSEPA",
             conds=[F("FPAYH", "WAERS", "=", "'EUR'", "AND"), F("FPAYH", "UZAWE", "=", "'SE'")]),
        node("Technical", "PL_Split", "1", length="0001", const="X", ref="PLSPLT",
             conds=[F("FPAYH", "ZBNKS", "=", "'PL'", "AND"), F("FPAYH", "WAERS", "=", "'PLN'", "AND"),
                    F("FPAYH", "UZAWE", "=", "'SP'")])]
for i, t in enumerate(tech): tx.insert(list(tx).index(child(tx, "PmtRef", "Technical")) + 1 + i, t)

# 5a. PmtTpInf at transaction level
ptp = child(tx, "PmtTpInf")
set_conds(ptp, [NDOM("OR"), F("FPAYH", "ZSTC1", "<>", "SPACE", "OR"), SPLT()])
wl = EL("Prtry", "6", length="0035", children=[
        node("Atom", "WL", "1", length="0009", const="/WL!/IDC/"),
        node("Atom", "NIP", "2", length="0016", table="FPAYH", field="ZSTC1"),
        node("Atom", "End", "1", length="0001", const="/")])
replace_children(ptp, [
    CONST("InstrPrty", "NORM", 4, conds=FOREIGN),
    GROUP("SvcLvl", [CONST("Cd", "SEPA", 4)], conds=[SEPA()]),
    GROUP("LclInstrm", [wl], conds=[DOM("AND"), F("FPAYH", "ZSTC1", "<>", "SPACE")]),
    GROUP("CtgyPurp", [CONST("Cd", "VATX", 4)], conds=[SPLT()]),
])

# 5b. ChrgBr: SHAR for foreign, SLEV for SEPA, none for domestic
cb = child(tx, "ChrgBr")
insert_after(tx, cb, [CONST("ChrgBr", "SHAR", 4, conds=FOREIGN), CONST("ChrgBr", "SLEV", 4, conds=[SEPA()])])
remove(tx, cb)

# 5c. CdtrAgt: domestic = sort code, others = BIC
ca = child(tx, "CdtrAgt"); set_conds(ca, [DOM("OR"), F("FPAYH", "ZSWIF", "<>", "SPACE")])
replace_children(ca, [GROUP("FinInstnId", [
    FIELD("BICFI", "FPAYH", "ZSWIF", 11, conds=[NDOM()]),
    GROUP("ClrSysMmbId", [FIELD("MmbId", "FPAYH", "ZBNKL", 8)], conds=[DOM()])])])

# 5d. Purp: Prtry PLKR for domestic only
pu = child(tx, "Purp"); set_conds(pu, [DOM()])
replace_children(pu, [CONST("Prtry", "PLKR", 4)])

# 5e. RmtInf: existing Ustrd for non-split, exit for split payments
rmt = child(tx, "RmtInf"); us = child(rmt, "Ustrd")
old = us.findall("Condition")
if old: old[-1].find("LinkOperator").text = "AND"
set_conds(us, old + [NSPL()])
insert_after(rmt, us, [EL("Ustrd", "5", length="0140", exitf=EXIT_SPLIT, conds=[SPLT()])])

open(DST, "w", encoding="utf-8").write(rt.dump(root))
print("written", DST)

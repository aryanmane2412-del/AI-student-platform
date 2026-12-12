import xml.etree.ElementTree as ET
_orig = ET._escape_cdata
def _esc(text):
    return _orig(text).replace('"', '&quot;').replace("'", '&apos;')
ET._escape_cdata = _esc
def dump(root):
    return '<?xml version="1.0"?>' + ET.tostring(root, encoding='unicode', short_empty_elements=False)

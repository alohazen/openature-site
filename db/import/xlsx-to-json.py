"""Convert the Fieldbook research spreadsheets to one JSON file: {"<book>/<sheet>": [rows...]}."""
import json, sys, pathlib, openpyxl
src, dst = pathlib.Path(sys.argv[1]), sys.argv[2]
out = {}
for f in sorted(src.glob('Openature_*.xlsx')):
    wb = openpyxl.load_workbook(f, read_only=True, data_only=True)
    for ws in wb.worksheets:
        rows = [r for r in ws.iter_rows(values_only=True) if any(c is not None for c in r)]
        if not rows:
            continue
        hdr = [str(h).strip() if h else f'col{i}' for i, h in enumerate(rows[0])]
        out[f.name.split('_')[1] + '/' + ws.title] = [
            {hdr[i]: (str(c).strip() if c is not None else '') for i, c in enumerate(r) if i < len(hdr)} for r in rows[1:]]
json.dump(out, open(dst, 'w'), ensure_ascii=False, indent=1)
print({k: len(v) for k, v in out.items()})

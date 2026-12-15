"""Expand a surveyed half elevation once at build time, before rasterization."""
def mirror_rows(spec):
    """Rows run bottom to top. The right side reads from the axis outward.

    An optional single axis character per floor is never repeated. Wings
    are listed nearest first. Single-sided patches use zero-based indices
    in the finished left-to-right elevation and do not change the source.
    """
    rows = spec['right']
    axis = spec.get('axis', [''] * len(rows))
    wings = spec.get('wings', [])
    if not rows or len(axis) != len(rows) or any(len(a)>1 for a in axis):
        raise ValueError('Expected one optional axis opening per floor')
    if any(not wing for wing in wings):
        raise ValueError('Empty wing')
    middle = [row[::-1] + a + row for row,a in zip(rows,axis)]
    sections = [[r[::-1] for r in wing] for wing in reversed(wings)]
    sections += [middle] + [list(wing) for wing in wings]
    for section,floor,column,char in spec.get('exceptions', []):
        if min(section,floor,column)<0 or len(char)!=1:
            raise ValueError('Invalid facade override')
        row = sections[section][floor]
        if column>=len(row):
            raise ValueError('Override outside row')
        sections[section][floor] = row[:column]+char+row[column+1:]
    return sections

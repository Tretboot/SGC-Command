import io, re
# 1) ids into room-scenes lines
p = r'G:\AgentHome\SGC-Command\content\room-scenes.js'
s = io.open(p, encoding='utf-8', newline='').read()
nl = '\r\n' if '\r\n' in s else '\n'
lines = s.split(nl)
out = []
room = None
counters = {}
for ln in lines:
    m = re.match(r'^  ([a-z]+): \{', ln)
    if m:
        room = m.group(1)
        counters[room] = 0
    if room and re.search(r'\{ t: ', ln) and 'id:' not in ln:
        counters[room] += 1
        ln = ln.replace('{ t: ', "{ id: 'rs.%s.%d', t: " % (room, counters[room]), 1)
    out.append(ln)
s = nl.join(out)
io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('ids added:', counters)

# 2) wire renderRoomScene to ctext
p = r'G:\AgentHome\SGC-Command\game\ui.js'
s = io.open(p, encoding='utf-8', newline='').read()
old = "(en&&line.tEn?line.tEn:line.t)"
new = "(line.id&&typeof ctext==='function'?ctext(line.id,line.t,line.tEn):(en&&line.tEn?line.tEn:line.t))"
n = s.count(old)
s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('ui wired:', n)
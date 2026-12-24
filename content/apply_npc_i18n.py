import io, json, re
R = r'G:\AgentHome\SGC-Command'
p = R + r'\content\npcs.js'
s = io.open(p, encoding='utf-8', newline='').read()
nl = '\r\n' if '\r\n' in s else '\n'
lines = s.split(nl)
cur = None
cnt = {}
out = []
for ln in lines:
    m = re.search(r"id: '([a-z]+)'", ln)
    if m and m.group(1) in ('tannen', 'ramam', 'voss'):
        cur = m.group(1)
        cnt[cur] = 0
    if cur and re.search(r'\{ t: ', ln) and 'id:' not in ln:
        cnt[cur] += 1
        ln = ln.replace('{ t: ', "{ id: 'npc.%s.%d', t: " % (cur, cnt[cur]), 1)
    out.append(ln)
s = nl.join(out)
io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('npc ids:', cnt)

p = R + r'\game\ui.js'
s = io.open(p, encoding='utf-8', newline='').read()
old = "(en&&l.tEn?l.tEn:l.t)"
new = "(l.id&&typeof ctext==='function'?ctext(l.id,l.t,l.tEn):(en&&l.tEn?l.tEn:l.t))"
n = s.count(old)
s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('npc chat wired:', n)

T = {
 'npc.tannen.1': {
   'es': 'Cuento cajas, soldado — y ahora mismo a la base le faltan. Construya lo que falta, luego hablamos.',
   'fr': 'Je compte les caisses, soldat — et pour l\'instant la base en manque. Construisez ce qui manque, ensuite on parle.',
   'zh': '我数箱子，士兵——现在基地的箱子太少。缺什么就造什么，之后再谈。',
   'ja': '箱を数ている、兵士だ——今基地の箱は少なすぎる。足りないものを造れ、その後の話だ。',
   'ru': 'Считаю ящики, солдат — и сейчас их на базе слишком мало. Стройте, чего не хватает, потом поговорим.',
   'pt': 'Conto caixas, soldado — e a base está sem delas. Construa o que falta, depois conversamos.',
   'ar': 'أعدّ الصناديق أيها الجندي — والآن تنقص القاعدة منها. ابنِ ما ينقص ثم نتحدث.'},
 'npc.tannen.2': {
   'es': 'Una caja de equipo por misión estaría bien. Dos serían lujos. Cero sería consejo de guerra.',
   'fr': 'Une malle d\'équipement par mission serait bien. Deux ce serait du luxe. Zéro ce serait une cour martiale.',
   'zh': '每次任务一个装备箱就好。两个是奢侈。零个是军事法庭。',
   'ja': '任務ごとに装備箱が一つなら望ましい。二つは贅沢。ゼロは軍事法廷だ。',
   'ru': 'По ящику снаряжения на миссию было бы неплохо. Два — роскошь. Ноль — трибунал.',
   'pt': 'Uma caixa de equipamento por missão seria bom. Duas seria luxo. Zero seria conselho de guerra.',
   'ar': 'حقيبة معدات لكل مهمة سيكون جيدًا. اثنتان ترف. صفر محكمة عسكرية.'},
 'npc.ramam.1': {
   'es': 'McKay dice "dato conocido". Yo digo: lee la hoja de datos. Ambos terminan en el mismo generador.',
   'fr': 'McKay dit « fait connu ». Moi : lis la fiche technique. Les deux mènent au même générateur.',
   'zh': '麦凯说“已知事实”。我说：读数据表。两者最终指向同一台发电机。',
   'ja': 'McKayは「既知の事実」と言う。私は言う：データシートを読め。どちらも同じ発生装置にたどり着く。',
   'ru': 'МакКей говорит «известный факт». Я говорю: читай техлист. Оба приходят к одному генератору.',
   'pt': 'McKay diz "fato conhecido". Eu digo: leia a ficha técnica. Ambos chegam ao mesmo gerador.',
   'ar': 'ماكاي يقول "حقيقة معلومة". أنا أقول: اقرأ ورقة البيانات. كلاهما ينتهي عند المولد نفسه.'},
 'npc.ramam.2': {
   'es': 'Cuando el laboratorio termine cinco turnos, te mostraré mi esquema favorito. Es ilegal. Hermoso.',
   'fr': 'Quand le labo aura fini cinq services, je te montrerai mon schéma préféré. Il est illégal. Beau.',
   'zh': '等实验室完成五个班次，我就给你看我最爱的电路图。它非法。很美。',
   'ja': '研究所が五シフト終わったら、お気に入りの回路図を見せてあげる。違法だ。美しい。',
   'ru': 'Когда лаборатория закончит пять смен, покажу тебе свою любимую схему. Она незаконна. Красиво.',
   'pt': 'Quando o laboratório terminar cinco turnos, mostro meu esquema favorito. É ilegal. Bonito.',
   'ar': 'عندما ينهي المختبر خمسا ورديات، سأريك مخططي المفضل. إنه غير قانوني. جميل.'},
 'npc.voss.1': {
   'es': 'Vuelo cada misión dos veces en mi cabeza antes de que empiece. Después aburre. Bien así.',
   'fr': 'Je vole chaque mission deux fois dans ma tête avant qu\'elle ne commence. Après elle est ennuyeuse. Tant mieux.',
   'zh': '每次任务我都在脑子里飞两遍才开始。之后就无聊了。这样很好。',
   'ja': 'すべての任務は開始前に頭の中で二度飛ぶ。その後退屈だ。これでいい。',
   'ru': 'Я пролетаю каждую миссию дважды в голове до старта. Потом скучно. Так и надо.',
   'pt': 'Voo cada missão duas vezes na minha cabeça antes de começar. Depois é chato. Ótimo assim.',
   'ar': 'أطير كل مهمة مرتين في رأسي قبل أن تبدأ. بعدها تكون مملة. هكذا جيد.'},
 'npc.voss.2': {
   'es': 'Cinco victorias y te llevo al show de la cámara del cockpit. Luego saludas. Deberes.',
   'fr': 'Cinq victoires et je t\'emporte dans l\'émission caméra du cockpit. Tu fais signe. Devoirs.',
   'zh': '五胜之后我带你上驾驶舱镜头秀。到时候你挥手。职责所在。',
   'ja': '五勝ったらコックピットカメラショーに連れる。手振りはあなたの役目。',
   'ru': 'Пять побед — и я беру тебя в шоу камеры кокпита. Потом машешь. Обязанность.',
   'pt': 'Cinco vitórias e te levo ao show da câmera do cockpit. Depois acena. Deveres.',
   'ar': 'خمسة انتصارات وأخذك إلى عرض كاميرا قمرة القيادة. حينها تلوّح. واجبات.'},
}
p = R + r'\content\content-i18n.js'
s = io.open(p, encoding='utf-8', newline='').read()
for lang in ['es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']:
    body = ',\n'.join("    %s: %s" % (json.dumps(k), json.dumps(v[lang], ensure_ascii=False)) for k, v in T.items())
    tag = '  %s: {' % lang
    i = s.index(tag)
    j1 = s.find('},', i)
    j2 = s.find('\n  }', i)
    cands = [x for x in (j1, j2) if x != -1]
    j = min(cands)
    s = s[:j] + ',\n' + body + '\n  ' + s[j:]
io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('npc translations injected')
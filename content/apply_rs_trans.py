import io, json
T = {
 'rs.lab.1': {
   'en': 'The Ancient tool-chip simulation is running again — third attempt today.',
   'es': 'La simulación del chip de herramientas antiguas vuelve a correr — tercer intento de hoy.',
   'fr': 'La simulation de puce ancienne recommence — troisième tentative du jour.',
   'zh': '古代工具芯片模拟再次运行——今天第三次尝试。',
   'ja': '古代ツールチップのシミュレーション再実行——本日3回目。',
   'ru': 'Симуляция древнего чипа снова запущена — третья попытка сегодня.',
   'pt': 'A simulação do chip antigo roda de novo — terceira tentativa hoje.',
   'ar': 'محاكاة رقابة الأدوات القديمة تعمل مجددًا — المحاولة الثالثة اليوم.'},
 'rs.lab.2': {
   'en': 'You know, Daniel always says: the answer is always a question.',
   'es': '¿Sabes? Daniel siempre dice: la respuesta siempre es una pregunta.',
   'fr': 'Tu sais, Daniel dit toujours : la réponse est toujours une question.',
   'zh': '你知道吗，丹尼尔总说：答案永远是一个问题。',
   'ja': '知ってて？ダニエルはいつも言う：答えはいつも問いだ、と。',
   'ru': 'Знаешь, Дэниел всегда говорит: ответ — всегда вопрос.',
   'pt': 'Sabe? Daniel sempre diz: a resposta é sempre uma pergunta.',
   'ar': 'أتعرف؟ دانييل يقول دائمًا: الجواب دائمًا سؤال.'},
 'rs.lab.3': {
   'en': 'If we stabilize the gate, I need two quiet shifts…',
   'es': 'Si estabilizamos la puerta, necesito dos turnos tranquilos…',
   'fr': 'Si nous stabilisons la porte, il me faut deux services calmes…',
   'zh': '如果我们稳定星门，我需要两个安静班次……',
   'ja': '門を安定させたら、静かなシフトが二つ必要…',
   'ru': 'Если мы стабилизируем врата, мне нужны две тихие смены…',
   'pt': 'Se estabilizarmos o portão, preciso de dois turnos tranquilos…',
   'ar': 'إذا ثبتنا البوابة، أحتاج ورديتين هادئتين…'},
 'rs.medbay.1': {
   'en': 'Another injury with staff-weapon traces? Lie down before you fall over.',
   'es': '¿Otra herida con rastros de arma de bastón? Túmbate antes de caerte.',
   'fr': 'Encore une blessure aux traces de bâton ? Couchez-vous avant de tomber.',
   'zh': '又是一处法杖武器伤痕？倒下之前先躺下。',
   'ja': 'ステッキ武器の傷また一つ？倒れる前に横になりなさい。',
   'ru': 'Снова рана от посоха? Ложитесь, прежде чем упадёте.',
   'pt': 'Mais uma ferida com marcas de cajado? Deite-se antes de cair.',
   'ar': 'إصابة أخرى بآثار عصا؟ استلقِ قبل أن تسقط.'},
 'rs.medbay.2': {
   'en': 'And you, Major: mentally I am always available — physically I am not.',
   'es': 'Y usted, mayor: mentalmente estoy siempre disponible — físicamente, no.',
   'fr': 'Et vous, major : mentalement je suis toujours disponible — physiquement, non.',
   'zh': '还有你，少校：精神上我随时在线——肉体上不是。',
   'ja': 'そしてそちらも少佐：精神的には常に連絡可能——肉体的には無理。',
   'ru': 'А вы, майор: ментально я всегда доступна — физически нет.',
   'pt': 'E o senhor, major: mentalmente estou sempre disponível — fisicamente, não.',
   'ar': 'وأنت أيها الرائد: عقليًا أنا متاحة دائمًا — جسديًا لا.'},
 'rs.medbay.3': {
   'en': 'Tretonin study: promising, but not for the troops yet.',
   'es': 'Estudio del tretonina: prometedor, pero aún no para la tropa.',
   'fr': 'Étude du trétonine : prometteuse, mais pas encore pour les troupes.',
   'zh': '特雷托宁研究：有前景，但还没到部队层面。',
   'ja': 'トレトニニン研究：有望だが部隊にはまだ無理。',
   'ru': 'Исследование третонина: многообещающе, но войскам ещё рано.',
   'pt': 'Estudo da tretonina: promissor, mas ainda não para a tropa.',
   'ar': 'دراسة التريتونين: واعدة، لكن ليس للجيش بعد.'},
 'rs.gate.1': {
   'en': 'First the probe, then the team — and after that coffee. Always in that order.',
   'es': 'Primero la sonda, luego el equipo — y después café. Siempre en ese orden.',
   'fr': "D'abord la sonde, puis l'équipe — et après le café. Toujours dans cet ordre.",
   'zh': '先探针，再小队——然后咖啡。永远这个顺序。',
   'ja': 'まずプローブ、次にチーム——その後コーヒー。常にこの順序で。',
   'ru': 'Сначала зонд, потом отряд — и после кофе. Всегда в этом порядке.',
   'pt': 'Primeiro a sonda, depois a equipe — e depois café. Sempre nessa ordem.',
   'ar': 'أولًا المجسّ، ثم الفريق — ثم القهوة. دائمًا بهذا الترتيب.'},
 'rs.gate.2': {
   'en': 'Cheyenne Mountain holds as long as we stick together.',
   'es': 'Cheyenne Mountain aguanta mientras mantengamos el pulso juntos.',
   'fr': 'Cheyenne Mountain tient tant que nous restons soudés.',
   'zh': '只要我们团结，夏延山就守得住。',
   'ja': 'チェイエンマウンテンはチームが結束している限り守られる。',
   'ru': 'Чейенн-Маунтин держится, пока мы держимся вместе.',
   'pt': 'Cheyenne Mountain aguenta enquanto formos unidos.',
   'ar': 'تشيني ماونتن تصمد ما دام أنتم متماسكين.'},
 'rs.gate.3': {
   'en': 'Send me the reports before 0800 — I do not love surprises.',
   'es': 'Envíeme los informes antes de las 0800 — no amo las sorpresas.',
   'fr': "Envoyez-moi les rapports avant 0800 — je n'aime pas les surprises.",
   'zh': '请在 0800 前把报告送给我——我不喜欢意外。',
   'ja': '報告は0800までに提出すること——驚きは苦手だ。',
   'ru': 'Присылайте отчёты до 0800 — я не люблю сюрпризы.',
   'pt': 'Envie-me os relatórios antes das 0800 — não gosto de surpresas.',
   'ar': 'أرسل لي التقارير قبل 0800 — أنا لا أحب المفاجآت.'},
}
p = r'G:\AgentHome\SGC-Command\content\content-i18n.js'
s = io.open(p, encoding='utf-8', newline='').read()
for lang in ['es', 'fr', 'zh', 'ja', 'ru', 'pt', 'ar']:
    body = ',\n'.join("    %s: %s" % (json.dumps(k), json.dumps(v[lang], ensure_ascii=False)) for k, v in T.items())
    s = s.replace('  %s: {},' % lang, '  %s: {\n%s\n  },' % (lang, body), 1)
io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('translations injected')
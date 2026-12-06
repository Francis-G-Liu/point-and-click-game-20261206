// Dialogue: the typewriter box at the foot of the stage, topic menus for
// Bram and Sela, and the fast-forward that lets a re-reader hurry.
// A conversation is a queue of [speaker, text] lines; clicking completes
// the current line's typing, clicking again advances. The » button
// fast-forwards the rest of the current conversation. Topic menus are real
// buttons, so the keyboard can drive them too.

export class DialoguePlayer {
  constructor(els, onTopicsChanged) {
    this.els = els;
    this.queue = [];
    this.current = null;
    this.typed = 0;
    this.timer = null;
    this.resolveDone = null;
    this.skipRest = false;
    this.onTopicsChanged = onTopicsChanged;
    this.topicsOpenFor = null;
  }

  get active() { return this.current !== null || this.queue.length > 0; }

  say(lines) {
    return new Promise((resolve) => {
      this.queue.push(...lines);
      this.resolveDone = resolve;
      this.skipRest = false;
      if (!this.current) this.nextLine();
    });
  }

  nextLine() {
    const line = this.queue.shift();
    if (!line) {
      this.current = null;
      this.els.box.hidden = true;
      const resolve = this.resolveDone;
      this.resolveDone = null;
      if (resolve) resolve();
      return;
    }
    this.current = line;
    this.typed = 0;
    const [speaker, text] = line;
    this.els.box.hidden = false;
    this.els.speaker.textContent = speaker;
    this.els.speaker.className = `speaker-${speaker.toLowerCase()}`;
    this.els.text.textContent = '';
    if (this.skipRest) { this.finishLine(); return; }
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.typed += 2;
      this.els.text.textContent = text.slice(0, this.typed);
      if (this.typed >= text.length) clearInterval(this.timer);
    }, 14);
  }

  finishLine() {
    if (!this.current) return;
    clearInterval(this.timer);
    this.els.text.textContent = this.current[1];
    this.typed = this.current[1].length;
  }

  advance() {
    if (!this.current) return false;
    if (this.typed < this.current[1].length) { this.finishLine(); return true; }
    this.nextLine();
    return true;
  }

  fastForward() {
    if (!this.current) return;
    if (this.typed < this.current[1].length) { this.finishLine(); return; }
    this.skipRest = true;
    this.queue = [];
    this.nextLine();
  }

  openTopics(npcName, topics, onPick) {
    this.topicsOpenFor = npcName;
    this.els.topics.hidden = false;
    this.els.topicsList.innerHTML = '';
    for (const topic of topics) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = topic.label;
      btn.dataset.topic = topic.id;
      btn.addEventListener('click', async () => {
        this.closeTopics();
        await onPick(topic);
      });
      this.els.topicsList.appendChild(btn);
    }
    const first = this.els.topicsList.querySelector('button');
    if (first) first.focus();
    if (this.onTopicsChanged) this.onTopicsChanged(true);
  }

  // Arrow-key travel through the open topic menu; Enter is the button's own.
  moveTopicFocus(delta) {
    const buttons = [...this.els.topicsList.querySelectorAll('button')];
    if (buttons.length === 0) return;
    const at = buttons.indexOf(document.activeElement);
    const next = buttons[(at + delta + buttons.length) % buttons.length] ?? buttons[0];
    next.focus();
  }

  closeTopics() {
    this.els.topics.hidden = true;
    this.topicsOpenFor = null;
    if (this.onTopicsChanged) this.onTopicsChanged(false);
  }

  get topicsOpen() { return !this.els.topics.hidden; }
}

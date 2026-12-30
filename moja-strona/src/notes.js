import { DurableObject } from "cloudflare:workers";

// Prosta księga wiadomości: lista {t: czas ISO, m: tekst}, najnowsze na końcu
const MAX_NOTES = 500;

export class Notes extends DurableObject {
  async list() {
    return (await this.ctx.storage.get("notes")) || [];
  }
  async add(text) {
    const notes = await this.list();
    notes.push({ t: new Date().toISOString(), m: text });
    while (notes.length > MAX_NOTES) notes.shift();
    await this.ctx.storage.put("notes", notes);
    return notes;
  }
  async remove(t) {
    const notes = (await this.list()).filter((n) => n.t !== t);
    await this.ctx.storage.put("notes", notes);
    return notes;
  }
}

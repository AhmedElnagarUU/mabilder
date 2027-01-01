import { z } from "zod";
import { footerTones, noteNames, socialNames, socialUrl, type StoreEnding } from "../../stores/ending";
import { getOwnerStore, setStoreEnding } from "../../stores/service";
import { refuse, unwrap } from "./failures";
import { defineTool, ToolRefusal } from "./tool";

const noteChange = z
  .object({
    hidden: z.boolean(),
    title: z.string().max(40).describe("Empty shows the ready words"),
    text: z.string().max(120).describe("Empty shows the ready words"),
  })
  .partial()
  .strict();

const footerChange = z
  .object({
    tone: z.enum(footerTones).describe("The colour: dark, soft, or the store's own colour"),
    about: z.string().max(300).describe("Empty shows the ready words"),
    groups: z.boolean().describe("The list of categories"),
    help: z.boolean().describe("The help links: cart, WhatsApp"),
    address: z.string().max(160),
    hours: z.string().max(120),
    instagram: z.string().max(200).describe("A name or a link; empty removes it"),
    facebook: z.string().max(200).describe("A name or a link; empty removes it"),
    tiktok: z.string().max(200).describe("A name or a link; empty removes it"),
  })
  .partial()
  .strict();

const notesChange = z
  .object({ hidden: z.boolean().describe("true takes the whole ordering help away"), delivery: noteChange, payment: noteChange, questions: noteChange })
  .partial()
  .strict();

type Change = { notes?: z.infer<typeof notesChange>; footer?: z.infer<typeof footerChange> };

function applyChange(ending: StoreEnding, { notes = {}, footer = {} }: Change): StoreEnding {
  const changed = { ...ending.notes, hidden: notes.hidden ?? ending.notes.hidden };

  for (const name of noteNames) {
    changed[name] = { ...ending.notes[name], ...notes[name] };
  }

  return { notes: changed, footer: { ...ending.footer, ...footer } };
}

// A link customers would never see must not look saved.
function checkSocials(footer: Change["footer"] = {}): void {
  const wrong = socialNames.find((name) => footer[name]?.trim() && !socialUrl(name, footer[name]));

  if (wrong) {
    throw new ToolRefusal(`footer.${wrong}: this is not a name or a link of that site. Ask the seller for it again.`);
  }
}

export const updatePageEndTool = defineTool({
  name: "update_page_end",
  description:
    "Change the end of every store page: notes is the ordering help (delivery, payment, questions), footer is the bottom of " +
    "the page (colour, about, address, hours, social links). get_store shows both as page_end. Send only what changes. " +
    "It shows at once, so ask the seller first, and write only what the seller told you is true.",
  schema: z.object({ notes: notesChange.optional(), footer: footerChange.optional() }).strict(),
  hints: { idempotentHint: true },
  async run(userId, change) {
    checkSocials(change.footer);
    const store = (await getOwnerStore(userId)) ?? refuse("store_not_found");

    return { page_end: unwrap(await setStoreEnding(userId, applyChange(store.ending, change))).ending };
  },
});

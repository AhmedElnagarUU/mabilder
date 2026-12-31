import { useTranslations } from "next-intl";
import { CodeBlock } from "./code-block";
import { GuideList, GuideSection } from "./guide-section";

const OPENAI_HELP_URL = "https://help.openai.com/en/articles/12584461";

function ClaudeGuide() {
  const t = useTranslations("agents.guide.claude");
  const steps = ["open", "add", "paste", "connect", "allow"] as const;

  return (
    <GuideSection title={t("title")}>
      <GuideList ordered items={steps.map((key) => t(key))} />
      <p>{t("free")}</p>
    </GuideSection>
  );
}

function ChatGptGuide() {
  const t = useTranslations("agents.guide.chatgpt");
  const steps = ["mode", "add", "allow"] as const;

  return (
    <GuideSection title={t("title")}>
      <GuideList ordered items={steps.map((key) => t(key))} />
      <p>{t("changes")}</p>
      <a
        href={OPENAI_HELP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center text-accent underline"
      >
        {t("help")}
      </a>
    </GuideSection>
  );
}

function CodeGuide({ tool, code, after }: { tool: "claudeCode" | "cursor" | "vscode"; code: string; after?: boolean }) {
  const t = useTranslations(`agents.guide.${tool}`);

  return (
    <GuideSection title={t("title")}>
      <p>{t("intro")}</p>
      <CodeBlock code={code} />
      {after ? <p>{t("after")}</p> : null}
    </GuideSection>
  );
}

export function GuideConnect({ address }: { address: string }) {
  const t = useTranslations("agents.guide.other");
  const cursor = JSON.stringify({ mcpServers: { bochke: { url: address } } }, null, 2);
  const vscode = JSON.stringify({ servers: { bochke: { type: "http", url: address } } }, null, 2);

  return (
    <>
      <ClaudeGuide />
      <ChatGptGuide />
      <CodeGuide tool="claudeCode" code={`claude mcp add --transport http bochke ${address}`} after />
      <CodeGuide tool="cursor" code={cursor} after />
      <CodeGuide tool="vscode" code={vscode} after />
      <GuideSection title={t("title")}>
        <p>{t("body")}</p>
      </GuideSection>
    </>
  );
}

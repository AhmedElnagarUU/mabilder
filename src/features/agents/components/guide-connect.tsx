import { useTranslations } from "next-intl";
import { CodeBlock } from "./code-block";
import { ConnectSteps, type StepsName } from "./connect-steps";
import { GuideSection } from "./guide-section";

const OPENAI_HELP_URL = "https://help.openai.com/en/articles/12584461";

function AppGuide({ app, computer, phone }: { app: "claude" | "chatgpt"; computer: StepsName; phone: StepsName }) {
  const t = useTranslations("agents.guide");
  const start = useTranslations("agents.start");

  return (
    <GuideSection title={t(`${app}.title`)}>
      <h3 className="font-medium text-ink">{start("computer")}</h3>
      <ConnectSteps name={computer} />
      <h3 className="pt-2 font-medium text-ink">{start("phone")}</h3>
      <ConnectSteps name={phone} />
      {app === "chatgpt" ? (
        <a
          href={OPENAI_HELP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center text-accent underline"
        >
          {t("chatgpt.help")}
        </a>
      ) : null}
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
      <AppGuide app="claude" computer="claudeComputer" phone="claudePhone" />
      <AppGuide app="chatgpt" computer="chatgptComputer" phone="chatgptPhone" />
      <CodeGuide tool="claudeCode" code={`claude mcp add --transport http bochke ${address}`} after />
      <CodeGuide tool="cursor" code={cursor} after />
      <CodeGuide tool="vscode" code={vscode} after />
      <GuideSection title={t("title")}>
        <p>{t("body")}</p>
      </GuideSection>
    </>
  );
}

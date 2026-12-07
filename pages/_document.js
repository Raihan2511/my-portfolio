import { Html, Head, Main, NextScript } from 'next/document';

// <Html> is rendered with class="dark"; this runs before the page paints and drops it for a
// visitor who chose light, so neither theme flashes. Must match getSnapshot() in
// components/ThemeToggle.js: dark unless 'light' was saved.
const setInitialTheme = `
try {
  if (localStorage.getItem('theme') === 'light') document.documentElement.classList.remove('dark');
} catch (e) {}
`;

const DESCRIPTION =
  'Raihan Uddin — AI/ML Engineer at Rezolve AI building agentic AI, LLM applications, real-time voice AI and production AI systems.';

export default function Document() {
  return (
    <Html lang="en" className="dark">
      <Head>
        <meta name="description" content={DESCRIPTION} />
        <meta name="keywords" content="AI engineer, ML engineer, agentic AI, LLM, multi-agent, LangGraph, RAG, voice AI, Raihan Uddin" />
        <meta name="author" content="Raihan Uddin" />
        <meta name="theme-color" content="#09090b" />
        <meta property="og:title" content="Raihan Uddin — AI/ML Engineer" />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:type" content="website" />
        {/* 1200x630 share card. Relative for now: LinkedIn/X need an absolute URL once the domain is known. */}
        <meta property="og:image" content="/images/og.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: setInitialTheme }} />
        <noscript>
          <style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style>
        </noscript>
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

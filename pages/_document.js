import { Html, Head, Main, NextScript } from 'next/document';

// Runs before the page paints so a dark-mode visitor never sees a flash of the light theme.
// Must match getSnapshot() in components/ThemeToggle.js.
const setInitialTheme = `
try {
  var t = localStorage.getItem('theme');
  if (t !== 'light' && t !== 'dark') {
    t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  if (t === 'dark') document.documentElement.classList.add('dark');
} catch (e) {}
`;

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta name="description" content="Raihan Uddin — MSc Computer Science student working on machine learning, deep learning and LLMs." />
        <meta name="keywords" content="machine learning, deep learning, LLM, RAG, LangGraph, portfolio, Raihan Uddin" />
        <meta name="author" content="Raihan Uddin" />
        <meta property="og:title" content="Raihan Uddin — ML, Deep Learning & LLMs" />
        <meta property="og:description" content="MSc Computer Science student working on machine learning, deep learning and LLMs." />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="/images/raihan_profile.jpg" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{ __html: setInitialTheme }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

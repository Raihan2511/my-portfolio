import Head from 'next/head';
import Sidebar from '../components/Sidebar';
import Intro from '../components/Intro';
import About from '../components/About';
import Experience from '../components/Experience';
import Projects from '../components/Projects';
import Skills from '../components/Skills';
import Education from '../components/Education';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import CommandPalette from '../components/CommandPalette';
import { SITE } from '../lib/site';

// A fixed sidebar (lg and up, 240px — keep lg:pl-60 in step with its w-60) and one content
// column beside it. Below lg the sidebar is hidden and Intro carries the links.
export default function Home() {
  return (
    <>
      <Head>
        <title>{`${SITE.name} — ${SITE.role} · Agentic AI & LLMs`}</title>
      </Head>
      <a
        href="#content"
        className="absolute left-0 top-0 z-50 -translate-y-full rounded-br-md bg-teal-700 px-4 py-2 text-sm font-medium text-white focus:translate-y-0 dark:bg-teal-400 dark:text-zinc-950"
      >
        Skip to content
      </a>
      <Sidebar />
      <div id="top" className="lg:pl-60">
        <main id="content" className="mx-auto max-w-4xl px-6 py-14 sm:px-12 md:py-20 lg:py-24">
          <Intro />
          <About />
          <Experience />
          <Projects />
          <Skills />
          <Education />
          <Contact />
          <Footer />
        </main>
      </div>
      <CommandPalette />
    </>
  );
}

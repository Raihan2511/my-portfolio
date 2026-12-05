import Head from 'next/head';
import dynamic from 'next/dynamic';
import Nav from '../components/Nav';
import Sidebar from '../components/Sidebar';
import Hero from '../components/Hero';
import Experience from '../components/Experience';
import Projects from '../components/Projects';
import Skills from '../components/Skills';
import Education from '../components/Education';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import CursorGlow from '../components/CursorGlow';
import CommandPalette from '../components/CommandPalette';
import { SITE } from '../lib/site';

// three.js only runs in the browser and sits in its own chunk, so the page paints first and
// the scene fades in behind it.
const Scene = dynamic(() => import('../components/Scene'), { ssr: false });

export default function Home() {
  return (
    <>
      <Head>
        <title>{`${SITE.name} — ${SITE.role} · Agentic AI & LLMs`}</title>
      </Head>
      <Scene />
      <CursorGlow />
      <Nav />
      <Sidebar />
      <div className="lg:pl-60">
        <main>
          <Hero />
          <Experience />
          <Projects />
          <Skills />
          <Education />
          <Contact />
        </main>
        <Footer />
      </div>
      <CommandPalette />
    </>
  );
}

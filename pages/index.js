import Head from 'next/head';
import Nav from '../components/Nav';
import Hero from '../components/Hero';
import Experience from '../components/Experience';
import Projects from '../components/Projects';
import Skills from '../components/Skills';
import Education from '../components/Education';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import { SITE } from '../lib/site';

export default function Home() {
  return (
    <>
      <Head>
        <title>{`${SITE.name} — ${SITE.role} · Agentic AI & LLMs`}</title>
      </Head>
      <Nav />
      <main>
        <Hero />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
